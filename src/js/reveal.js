import { prefersReducedMotion } from './config.js';

/** Revela elementos [data-reveal] quando entram na tela. Atraso opcional via data-delay (ms). */
export function initReveal() {
  const els = document.querySelectorAll('[data-reveal]');
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  els.forEach((el) => {
    if (el.dataset.delay) el.style.setProperty('--reveal-delay', `${el.dataset.delay}ms`);
  });

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-visible');
        io.unobserve(el);
        // Depois da entrada, devolve o controle de transform/transition ao CSS do componente (hover etc.)
        const done = 1000 + (Number(el.dataset.delay) || 0);
        setTimeout(() => {
          el.removeAttribute('data-reveal');
          el.style.removeProperty('--reveal-delay');
        }, done);
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
  );

  els.forEach((el) => io.observe(el));
}
