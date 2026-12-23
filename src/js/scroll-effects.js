import { prefersReducedMotion } from './config.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));

/** Efeitos ligados à rolagem: progresso da página no cabeçalho e linha do "Como funciona". */
export function initScrollEffects() {
  const reduce = prefersReducedMotion();
  const header = document.querySelector('.site-header');
  const proc = document.querySelector('[data-process]');
  const line = proc?.querySelector('[data-procline]');
  const steps = proc ? [...proc.querySelectorAll('[data-procstep]')] : [];

  const update = () => {
    const vh = window.innerHeight;
    const max = document.documentElement.scrollHeight - vh;
    header?.style.setProperty('--progress', clamp01(window.scrollY / Math.max(1, max)).toFixed(4));
    if (line) {
      const r = line.parentElement.getBoundingClientRect();
      const p = reduce ? 1 : clamp01((vh * 0.82 - r.top) / (vh * 0.5));
      line.style.setProperty('--p', p);
      steps.forEach((s, i) => s.classList.toggle('is-on', p >= i * 0.45 + 0.02));
    }
  };

  let raf = 0;
  const onScroll = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      update();
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  update();

  // Marca no menu a seção que está na tela
  const links = [...document.querySelectorAll('.site-nav a')];
  const byId = new Map(links.map((a) => [a.hash.slice(1), a]));
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        const a = byId.get(e.target.id);
        if (e.isIntersecting) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }),
    { rootMargin: '-45% 0px -54% 0px' },
  );
  byId.forEach((_, id) => {
    const s = document.getElementById(id);
    if (s) io.observe(s);
  });
}
