import { prefersReducedMotion } from './config.js';

/**
 * Posição de cada fragmento no palco de 560×600:
 *  c = [x, y, rotação, largura, altura] na fase "improviso"
 *  y = posição vertical na fase "processo" (lista organizada)
 *  i = ordem de chegada na lista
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
const CENTER = { x: 280, y: 290 };
const SEQUENCE = [
  ['chaos', 2200],
  ['connect', 1700],
  ['order', 4600],
];

// BASE_URL respeita o "base" do vite.config.js (caminho relativo → funciona em subpastas)
// v2: vídeo próprio da Fluxen (fios de luz embaraçados que viram um fluxo), gerado no Higgsfield.
// Nome novo para o cache de 7 dias da Vercel não servir o vídeo antigo.
const HERO_VIDEO = `${import.meta.env.BASE_URL}videos/fluxen-hero-v2.mp4`;

/**
 * Vídeo de fundo do hero. Só baixa o arquivo quando faz sentido:
 * nada de vídeo com movimento reduzido ou economia de dados (fica o poster estático).
 * Se o autoplay for bloqueado ou o arquivo falhar, o poster continua visível.
 */
function initHeroVideo(hero) {
  const video = hero.querySelector('[data-hero-video]');
  if (!video) return;
  const saveData = navigator.connection?.saveData === true;
  if (prefersReducedMotion() || saveData) return;

  const source = document.createElement('source');
  source.src = HERO_VIDEO;
  source.type = 'video/mp4';
  source.addEventListener('error', () => video.removeAttribute('autoplay'));
  video.append(source);
  video.muted = true; // necessário para autoplay em iOS/Chrome
  video.autoplay = true;
  video.preload = 'auto';

  const play = () => video.play().catch(() => {}); // bloqueado → poster permanece
  // Pausa fora da tela ou com a aba oculta, para poupar bateria e processamento
  let visible = true;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    visible && !document.hidden ? play() : video.pause();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => (document.hidden || !visible ? video.pause() : play()));

  video.load();
  play();
}

export function initHero() {
  const hero = document.getElementById('topo');
  if (hero) initHeroVideo(hero);
  const outer = hero?.querySelector('[data-hero-stage-outer]');
  const stage = hero?.querySelector('[data-hero-stage]');
  if (!hero || !outer || !stage) return;

  const frags = [...stage.querySelectorAll('[data-frag]')];
  const paths = [...stage.querySelectorAll('[data-lines] path')];
  const lines = stage.querySelector('[data-lines]');
  const panel = stage.querySelector('[data-panel]');
  const labels = [...hero.querySelectorAll('[data-ph]')];

  // Escala o palco de tamanho fixo para caber na coluna
  const fit = () => {
    const scale = Math.min(1, outer.clientWidth / STAGE_W);
    stage.style.transform = `scale(${scale})`;
    outer.style.height = `${STAGE_H * scale}px`;
  };
  fit();
  window.addEventListener('resize', fit, { passive: true });

  const applyPhase = (phase) => {
    const ordered = phase === 'order';
    const connected = phase === 'connect';

    frags.forEach((el) => {
      const f = FRAGMENTS[Number(el.dataset.frag)];
      const [x, y, r, w, h] = f.c;
      let t;
      if (ordered) t = `translate(64px, ${f.y}px) rotate(0deg)`;
      else if (connected) {
        const k = 0.14; // puxa levemente em direção ao centro
        t = `translate(${x + (CENTER.x - x - w / 2) * k}px, ${y + (CENTER.y - y - h / 2) * k}px) rotate(${r * 0.4}deg)`;
      } else t = `translate(${x}px, ${y}px) rotate(${r}deg)`;

      el.style.transitionDelay = `${ordered ? f.i * 70 : (5 - f.i) * 40}ms`;
      el.style.transform = t;
      el.style.width = `${ordered ? 432 : w}px`;
      el.style.height = `${ordered ? 50 : h}px`;
      el.querySelector('.frag__raw').style.opacity = ordered ? 0 : 1;
      el.querySelector('.frag__clean').style.opacity = ordered ? 1 : 0;
    });

    paths.forEach((p) => (p.style.strokeDashoffset = connected ? 0 : 1));
    lines.style.opacity = ordered ? 0 : 1;
    panel.style.opacity = ordered ? 1 : 0;
    panel.style.transform = ordered ? 'scale(1)' : 'scale(.96)';
    labels.forEach((l) => l.classList.toggle('is-active', l.dataset.ph === phase));
  };

  if (prefersReducedMotion()) {
    applyPhase('order');
    return;
  }

  // Ciclo de fases — pausa quando o hero sai da tela para economizar bateria
  let step = 0;
  let timer = 0;
  let running = false;
  const tick = () => {
    const [phase, duration] = SEQUENCE[step % SEQUENCE.length];
    applyPhase(phase);
    step++;
    timer = setTimeout(tick, duration);
  };
  const start = () => {
    if (running) return;
    running = true;
    timer = setTimeout(tick, step === 0 ? 900 : 0);
  };
  const stop = () => {
    running = false;
    clearTimeout(timer);
  };
  new IntersectionObserver(([e]) => (e.isIntersecting ? start() : stop())).observe(hero);
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));

  // Leve inclinação 3D acompanhando o mouse (apenas em dispositivos com ponteiro preciso)
  const tilt = hero.querySelector('[data-hero-tilt]');
  if (tilt && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      tilt.style.transform = `rotateY(${x * 6}deg) rotateX(${-y * 5}deg)`;
    });
    hero.addEventListener('pointerleave', () => (tilt.style.transform = ''));
  }
}
