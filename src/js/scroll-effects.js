import { prefersReducedMotion } from './config.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeInOutQuad = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);

/**
 * Efeitos ligados à posição do scroll:
 *  - Seção "Transformação": comparador antes/depois + passos A/B/C
 *  - Seção "Como funciona": linha do tempo que se preenche
 */
export function initScrollEffects() {
  const reduce = prefersReducedMotion();

  const tr = document.querySelector('[data-transform]');
  const before = tr?.querySelector('[data-before]');
  const divider = tr?.querySelector('[data-divider]');
  const steps = tr ? [...tr.querySelectorAll('[data-step]')] : [];

  const proc = document.querySelector('[data-process]');
  const procLine = proc?.querySelector('[data-procline]');
  const procDots = proc ? [...proc.querySelectorAll('[data-procdot]')] : [];

  const update = () => {
    const vh = window.innerHeight;

    if (tr && before && divider) {
      let p = 1;
      if (!reduce) {
        const r = tr.getBoundingClientRect();
        p = clamp01(-r.top / Math.max(1, r.height - vh));
        p = clamp01((p - 0.12) / 0.76); // pequena folga no início e no fim
      }
      const e = easeInOutQuad(p);
      const clip = `inset(0 0 0 ${(e * 100).toFixed(2)}%)`;
      before.style.clipPath = clip;
      before.style.webkitClipPath = clip;
      divider.style.left = `${e * 100}%`;
      divider.style.opacity = e > 0.995 ? 0 : 1;
      steps.forEach((s) => {
        const i = Number(s.dataset.step);
        s.classList.toggle('is-active', i === 0 || p >= i * 0.33 + 0.05);
      });
    }

    if (procLine) {
      const r = procLine.parentElement.getBoundingClientRect();
      const p = reduce ? 1 : clamp01((vh * 0.85 - r.top) / (vh * 0.5));
      procLine.style.transform = `scaleX(${p})`;
      procDots.forEach((d) => d.classList.toggle('is-on', p >= Number(d.dataset.procdot) * 0.45 + 0.02));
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
}
