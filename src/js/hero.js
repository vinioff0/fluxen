import { prefersReducedMotion } from './config.js';
import { createFlowScene } from './flow-scene.js';

/**
 * Posição de cada fragmento no palco de 560×600:
 *  c = [x, y, rotação, largura, altura] no improviso
 *  y = posição vertical no painel organizado · i = ordem de chegada
 */
const FRAGMENTS = [
  { c: [20, 40, -6, 236, 76], y: 152, i: 0 },
  { c: [300, 10, 5, 240, 76], y: 294, i: 2 },
  { c: [330, 200, -4, 170, 64], y: 208, i: 1 },
  { c: [40, 250, 7, 190, 96], y: 436, i: 4 },
  { c: [250, 400, -3, 250, 80], y: 492, i: 5 },
  { c: [30, 430, 4, 200, 96], y: 350, i: 3 },
];
const STAGE_W = 560;
const STAGE_H = 600;

// Bagunça de cada letra de "improviso": [x em, y em, rotação, largura da letra (eixo wdth)]
const LETTERS = [
  [0.02, -0.1, -14, 70],
  [-0.03, 0.09, 8, 132],
  [0.02, -0.05, -9, 64],
  [0.0, 0.12, 17, 120],
  [-0.02, -0.12, -6, 78],
  [0.03, 0.07, 12, 60],
  [0.0, -0.08, -18, 140],
  [-0.02, 0.1, 10, 72],
  [0.02, -0.06, -11, 118],
];

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const smooth = (v) => v * v * (3 - 2 * v);
const mix = (a, b, k) => a + (b - a) * k;

/** Divide a palavra em letras animáveis, mantendo a palavra inteira para leitores de tela. */
function splitWord(el) {
  if (!el) return [];
  const word = el.textContent;
  const sr = document.createElement('span');
  sr.className = 'visually-hidden';
  sr.textContent = word;
  const vis = document.createElement('span');
  vis.setAttribute('aria-hidden', 'true');
  const letters = [...word].map((ch) => {
    const s = document.createElement('span');
    s.className = 'jumble__l';
    s.textContent = ch;
    vis.append(s);
    return s;
  });
  el.replaceChildren(sr, vis);
  return letters;
}

/**
 * Topo interativo: um único valor (0 = improviso, 1 = fluxo) comanda as fitas,
 * os recados que viram painel e as letras do título. O visitante controla pelo seletor.
 */
export function initHero() {
  const hero = document.getElementById('topo');
  const outer = hero?.querySelector('[data-hero-stage-outer]');
  const stage = hero?.querySelector('[data-hero-stage]');
  const range = hero?.querySelector('[data-flow-range]');
  if (!hero || !outer || !stage || !range) return;

  const reduce = prefersReducedMotion();
  const canvas = hero.querySelector('[data-flow-canvas]');
  const scene = canvas ? createFlowScene(canvas) : null;
  const letters = splitWord(hero.querySelector('[data-jumble]'));
  const frags = [...stage.querySelectorAll('[data-frag]')].map((el) => ({
    el,
    raw: el.querySelector('.frag__raw'),
    clean: el.querySelector('.frag__clean'),
    ...FRAGMENTS[Number(el.dataset.frag)],
  }));
  const panel = stage.querySelector('[data-panel]');

  let order = reduce ? 1 : 0;
  let goal = order;
  let touched = false; // vira true quando o visitante assume o controle
  const ptr = { x: -9999, y: -9999, tx: 0, ty: 0, s: 0, ts: 0, nx: 0, ny: 0 };

  const render = (time) => {
    const o = order;
    frags.forEach((f) => {
      const k = smooth(clamp01(o * 1.75 - f.i * 0.14));
      const [x, y, r, w, h] = f.c;
      const loose = 1 - k;
      const depth = 8 + f.i * 5;
      const fx = Math.sin(time * 0.7 + f.i * 1.9) * 7 * loose + ptr.nx * depth * loose;
      const fy = Math.cos(time * 0.6 + f.i * 1.3) * 8 * loose + ptr.ny * depth * loose;
      f.el.style.transform = `translate(${mix(x, 64, k) + fx}px, ${mix(y, f.y, k) + fy}px) rotate(${r * loose}deg)`;
      f.el.style.width = `${mix(w, 432, k)}px`;
      f.el.style.height = `${mix(h, 50, k)}px`;
      f.raw.style.opacity = clamp01(1 - (k - 0.35) * 4);
      f.clean.style.opacity = clamp01((k - 0.55) * 3);
    });
    const p = smooth(clamp01((o - 0.35) / 0.5));
    panel.style.opacity = p;
    panel.style.transform = `scale(${0.94 + 0.06 * p})`;
    letters.forEach((el, i) => {
      const [lx, ly, r, wd] = LETTERS[i % LETTERS.length];
      const k = 1 - smooth(clamp01(o * 1.5 - i * 0.055));
      el.style.transform = `translate(${lx * k}em, ${ly * k}em) rotate(${r * k}deg)`;
      el.style.fontVariationSettings = `'wdth' ${mix(100, wd, k)}`;
    });
    hero.style.setProperty('--order', o.toFixed(3));
    scene?.draw(time, o, ptr.x, ptr.y, ptr.s);
  };

  // O palco tem tamanho fixo e é reduzido para caber na coluna
  const fit = () => {
    const scale = Math.min(1, outer.clientWidth / STAGE_W);
    stage.style.transform = `scale(${scale})`;
    outer.style.height = `${STAGE_H * scale}px`;
    const hr = hero.getBoundingClientRect();
    const sr = outer.getBoundingClientRect();
    scene?.resize(hr.width, hr.height, { cy: sr.top - hr.top + sr.height / 2, h: sr.height }, hr.width >= 1000);
    render(performance.now() / 1000);
  };
  fit();
  window.addEventListener('resize', fit, { passive: true });
  document.fonts?.ready.then(fit);

  const syncRange = () => {
    range.value = String(Math.round(order * 100));
    range.style.setProperty('--v', order);
    range.setAttribute('aria-valuetext', order < 0.34 ? 'Improviso' : order < 0.8 ? 'Conectando' : 'Fluxo');
  };
  syncRange();
  const take = () => {
    touched = true;
    hero.classList.add('is-touched');
  };
  range.addEventListener('pointerdown', take);
  range.addEventListener('input', () => {
    take();
    goal = Number(range.value) / 100;
    range.style.setProperty('--v', goal);
    if (reduce) {
      order = goal;
      syncRange();
      render(performance.now() / 1000);
    }
  });
  if (reduce) return;

  // Até o visitante mexer, o topo conta a história sozinho: bagunça → organiza → segura → recomeça
  const auto = (s) => {
    const t = s % 11;
    if (t < 1.6) return 0;
    if (t < 4.6) return smooth((t - 1.6) / 3);
    if (t < 9.6) return 1;
    return 1 - smooth((t - 9.6) / 1.4);
  };

  let raf = 0;
  let last = 0;
  let clock = 0;
  let frames = 0;
  let slow = 0;
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    clock += dt;
    // Mede os primeiros quadros; se o aparelho não acompanha, alivia as fitas uma única vez
    if (frames < 90 && ++frames > 20 && dt > 0.028) slow++;
    if (frames === 90 && slow > 35) {
      frames++;
      scene?.lighten();
      fit();
    }
    if (!touched) goal = auto(clock);
    order += (goal - order) * (1 - Math.exp(-dt * (touched ? 9 : 14)));
    if (Math.abs(goal - order) < 0.0005) order = goal;
    if (!touched) syncRange();
    const e = 1 - Math.exp(-dt * 8);
    ptr.x += (ptr.tx - ptr.x) * e;
    ptr.y += (ptr.ty - ptr.y) * e;
    ptr.s += (ptr.ts - ptr.s) * e;
    render(clock);
    raf = requestAnimationFrame(loop);
  };
  let visible = false;
  const sync = () => {
    const run = visible && !document.hidden;
    if (run && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    } else if (!run && raf) {
      cancelAnimationFrame(raf);
      raf = 0;
    }
  };
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    sync();
  }).observe(hero);
  document.addEventListener('visibilitychange', sync);

  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    ptr.tx = e.clientX - r.left;
    ptr.ty = e.clientY - r.top;
    if (ptr.ts === 0) {
      ptr.x = ptr.tx;
      ptr.y = ptr.ty;
    }
    ptr.ts = 1;
    ptr.nx = ptr.tx / r.width - 0.5;
    ptr.ny = ptr.ty / r.height - 0.5;
  });
  hero.addEventListener('pointerleave', () => (ptr.ts = 0));
}
