/**
 * Cena do topo: fitas de luz desenhadas em WebGL puro (sem biblioteca).
 * order = 0 → fitas embaraçadas (improviso) · order = 1 → faixas paralelas (fluxo),
 * lembrando as duas ondas do "F" da logo. O ponteiro abre caminho entre as fitas.
 */
const RIBBONS = 54;
const SEGMENTS = 150;

const VERT = `
attribute vec3 a;
uniform float uT, uO, uN, uPS;
uniform vec2 uR, uB, uP;
varying float vF, vS, vK, vH, vX, vY;
float h(float n){ return fract(sin(n*127.1+3.7)*43758.5453); }
vec4 seed;
float k;
vec2 path(float t, float id){
  float x = mix(-.35, uR.x+.35, t);
  vec2 c;
  c.x = x + .30*sin(t*(7.+9.*seed.x)+seed.y*6.28+uT*.22*(.5+seed.z));
  c.y = uB.x + uB.y*(.62*sin(t*(4.+6.*seed.z)+seed.x*6.28+uT*.17)+.36*sin(t*(11.+8.*seed.y)+seed.w*6.28-uT*.26));
  float lane = (id+.5)/uN-.5;
  vec2 o;
  o.x = x;
  o.y = uB.x + lane*uB.y*1.75 + .07*sin(x*2.3-uT*.7+lane*2.2) + .10*sin(x*1.05-uT*.32+.8);
  vec2 p = mix(c,o,k);
  vec2 d = p-uP;
  p += normalize(d+vec2(.0001))*.13*uPS*exp(-dot(d,d)*16.);
  return p;
}
void main(){
  float t=a.x, id=a.z;
  seed = vec4(h(id+1.),h(id+51.),h(id+101.),h(id+151.));
  float q = clamp(uO*1.6-seed.w*.6,0.,1.);
  k = q*q*(3.-2.*q);
  vec2 p = path(t,id);
  vec2 n = normalize(path(t+.004,id)-path(t-.004,id));
  n = vec2(-n.y,n.x);
  float tw = t*(6.+8.*seed.y)+seed.x*6.28+uT*.35*(seed.z-.3);
  float f = mix(cos(tw), .62+.38*sin(t*5.-uT*.6+id*.16), k);
  float w = mix(.004+.034*seed.x*seed.x*seed.x, uB.y*1.75/uN*.40, k);
  p += n*a.y*w*max(abs(f),.10);
  vF=f; vS=a.y; vK=k; vH=seed.z; vX=p.x/uR.x; vY=p.y;
  gl_Position = vec4(p.x/uR.x*2.-1., 1.-p.y/uR.y*2., 0., 1.);
}`;

const FRAG = `
precision highp float;
uniform float uWide;
uniform vec2 uB;
varying float vF, vS, vK, vH, vX, vY;
void main(){
  float lit = .5+.5*vF;
  vec3 col = mix(vec3(.035,.09,.38), vec3(.10,.33,1.), lit);
  col = mix(col, vec3(.70,.83,1.), pow(max(vF,0.),7.)*(.35+.5*(1.-abs(vS))));
  // algumas fitas começam âmbar (recados soltos) e entram na cor da marca quando a ordem chega
  float warm = step(.86,vH)*(1.-vK);
  col = mix(col, vec3(1.,.72,.36)*(.45+.55*lit), warm);
  float a = .92;
  a *= mix(1., .04+.96*smoothstep(.45,.70,vX), uWide);
  a *= mix(smoothstep(uB.x-uB.y*1.15, uB.x-uB.y*.6, vY), 1., uWide);
  gl_FragColor = vec4(col*a, a);
}`;

function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || 'shader');
  return s;
}

/** Devolve null quando o navegador não tem WebGL (o topo continua completo sem as fitas). */
export function createFlowScene(canvas) {
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'low-power' });
  if (!gl) return null;

  const prog = gl.createProgram();
  try {
    gl.attachShader(prog, compile(gl, gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl, gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  } catch {
    return null;
  }
  gl.useProgram(prog);

  // Uma faixa de triângulos por fita
  const row = (SEGMENTS + 1) * 2;
  const data = new Float32Array(RIBBONS * row * 3);
  let i = 0;
  for (let r = 0; r < RIBBONS; r++)
    for (let s = 0; s <= SEGMENTS; s++)
      for (const side of [-1, 1]) {
        data[i++] = s / SEGMENTS;
        data[i++] = side;
        data[i++] = r;
      }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const u = {};
  ['uT', 'uO', 'uN', 'uPS', 'uR', 'uB', 'uP', 'uWide'].forEach((n) => (u[n] = gl.getUniformLocation(prog, n)));
  gl.uniform1f(u.uN, RIBBONS);

  let lost = false;
  canvas.addEventListener('webglcontextlost', () => {
    lost = true;
    canvas.style.display = 'none';
  });

  let unit = 600;
  let maxDpr = 1.5;
  return {
    /** Aparelho lento: desenha em resolução menor (chamar resize depois) */
    lighten() {
      maxDpr = 0.75;
    },
    /** stage: retângulo {cy, h} do palco em px dentro do hero; as fitas passam por trás dele */
    resize(width, height, stage, wide) {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      unit = Math.max(320, stage.h);
      gl.uniform2f(u.uR, width / unit, height / unit);
      gl.uniform2f(u.uB, stage.cy / unit, wide ? 0.56 : 0.5);
      gl.uniform1f(u.uWide, wide ? 1 : 0);
    },
    draw(time, order, px, py, strength) {
      if (lost) return;
      gl.uniform1f(u.uT, time);
      gl.uniform1f(u.uO, order);
      gl.uniform2f(u.uP, px / unit, py / unit);
      gl.uniform1f(u.uPS, strength);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (let r = 0; r < RIBBONS; r++) gl.drawArrays(gl.TRIANGLE_STRIP, r * row, row);
    },
  };
}
