const FRAME_WIDTH = 1440; // largura em que cada site é renderizado (visão desktop)

/**
 * Portfólio: prévias ao vivo dos projetos em iframes isolados.
 * - Ajusta a escala para o site de 1440px caber na largura do card.
 * - Mostra "Carregando prévia…" até o iframe terminar de carregar.
 */
export function initPortfolio() {
  const frames = document.querySelectorAll('[data-project-frame]');
  if (!frames.length) return;

  const fit = (shot) => shot.style.setProperty('--scale', String(shot.clientWidth / FRAME_WIDTH));
  const ro =
    'ResizeObserver' in window
      ? new ResizeObserver((entries) => entries.forEach((e) => fit(e.target)))
      : null;

  frames.forEach((frame) => {
    const shot = frame.closest('.project__shot');
    if (!shot) return;
    fit(shot);
    ro?.observe(shot);
    frame.addEventListener('load', () => shot.classList.add('is-loaded'), { once: true });
  });

  if (!ro) window.addEventListener('resize', () => frames.forEach((f) => fit(f.closest('.project__shot'))));
}
