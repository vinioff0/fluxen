import { prefersReducedMotion } from './config.js';

/**
 * Vitrine de projetos em profundidade. A base é uma lista com rolagem lateral nativa
 * (funciona com dedo, teclado e sem JS); aqui entram a perspectiva, o arrastar com mouse e as setas.
 */
export function initDeck() {
  document.querySelectorAll('[data-deck]').forEach((deck) => {
    const track = deck.querySelector('[data-deck-track]');
    const items = [...track.children];
    const count = deck.querySelector('[data-deck-count]');
    const [prev, next] = ['prev', 'next'].map((n) => deck.querySelector(`[data-deck-${n}]`));
    const flat = prefersReducedMotion();
    let index = 0;

    const update = () => {
      const mid = track.scrollLeft + track.clientWidth / 2;
      let best = Infinity;
      items.forEach((li, i) => {
        const d = (li.offsetLeft + li.offsetWidth / 2 - mid) / li.offsetWidth;
        if (Math.abs(d) < best) {
          best = Math.abs(d);
          index = i;
        }
        if (flat) return;
        const c = Math.max(-1.4, Math.min(1.4, d));
        li.style.transform = `perspective(1400px) translateX(${-c * 7}%) translateZ(${-Math.abs(c) * 190}px) rotateY(${-c * 24}deg)`;
        li.style.zIndex = String(10 - Math.round(Math.abs(c) * 4));
      });
      items.forEach((li, i) => li.classList.toggle('is-front', i === index));
      if (count) count.textContent = `${index + 1} de ${items.length}`;
      prev.disabled = index === 0;
      next.disabled = index === items.length - 1;
    };

    const go = (i) => {
      const li = items[Math.max(0, Math.min(items.length - 1, i))];
      track.scrollTo({
        left: li.offsetLeft + li.offsetWidth / 2 - track.clientWidth / 2,
        behavior: flat ? 'auto' : 'smooth',
      });
    };
    prev.addEventListener('click', () => go(index - 1));
    next.addEventListener('click', () => go(index + 1));

    let raf = 0;
    const queue = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          update();
        });
    };
    track.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });

    // Arrastar com o mouse (no toque a rolagem nativa já resolve)
    let start = null;
    let moved = false;
    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button) return;
      start = { x: e.clientX, left: track.scrollLeft };
      moved = false;
    });
    window.addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      if (!moved && Math.abs(dx) < 6) return;
      moved = true;
      track.classList.add('is-dragging');
      track.scrollLeft = start.left - dx;
    });
    window.addEventListener('pointerup', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x;
      const from = items.findIndex((li) => li.offsetLeft + li.offsetWidth > start.left + track.clientWidth / 2);
      start = null;
      if (!moved) return;
      update();
      const to = index === from && Math.abs(dx) > 60 ? from - Math.sign(dx) : index;
      track.classList.remove('is-dragging');
      go(to);
    });
    track.addEventListener('dragstart', (e) => e.preventDefault());
    track.addEventListener(
      'click',
      (e) => {
        if (moved) {
          e.preventDefault();
          e.stopPropagation();
          moved = false;
          return;
        }
        // Clique num projeto do lado traz ele para a frente antes de abrir
        const i = items.indexOf(e.target.closest('li'));
        if (i > -1 && i !== index && e.target.closest('.project__cover')) {
          e.preventDefault();
          go(i);
        }
      },
      true,
    );
    update();
  });
}
