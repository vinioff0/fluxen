import { prefersReducedMotion } from './config.js';

/**
 * Vídeo de ambiente da chamada final. Só baixa o arquivo quando a seção está chegando,
 * e nunca com movimento reduzido ou economia de dados (fica a imagem estática).
 */
export function initAmbientVideo() {
  const video = document.querySelector('[data-ambient-video]');
  if (!video || prefersReducedMotion() || navigator.connection?.saveData === true) return;
  video.muted = true;
  new IntersectionObserver(
    ([e]) => {
      if (!e.isIntersecting) return video.pause();
      if (!video.src) video.src = `${import.meta.env.BASE_URL}videos/fluxen-hero-v2.mp4`;
      video.play().catch(() => {}); // bloqueado → a imagem permanece
    },
    { rootMargin: '300px 0px' },
  ).observe(video.parentElement);
}
