import { prefersReducedMotion } from './config.js';

/** Antes/depois: o visitante arrasta (mouse, dedo ou setas). Os passos A/B/C acompanham e são clicáveis. */
export function initCompare() {
  const root = document.querySelector('[data-transform]');
  const range = root?.querySelector('[data-compare-range]');
  const box = root?.querySelector('.compare');
  if (!range || !box) return;
  const steps = [...root.querySelectorAll('[data-step]')];
  let raf = 0;

  const set = (v) => {
    box.style.setProperty('--cut', `${v}%`);
    range.value = String(Math.round(v));
    range.setAttribute('aria-valuetext', `${Math.round(v)}% organizado`);
    steps.forEach((s, i) => s.classList.toggle('is-active', v >= [4, 38, 72][i]));
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const glide = (to, ms) => {
    stop();
    if (prefersReducedMotion()) return set(to);
    const from = Number(range.value);
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / ms);
      set(from + (to - from) * (1 - Math.pow(1 - p, 4)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };

  range.addEventListener('pointerdown', stop);
  range.addEventListener('input', () => {
    stop();
    set(Number(range.value));
  });
  steps.forEach((s, i) => s.querySelector('button').addEventListener('click', () => glide([30, 64, 100][i], 900)));

  set(6);
  const io = new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      glide(54, 1800);
    },
    { threshold: 0.55 },
  );
  io.observe(box);
}
