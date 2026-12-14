/**
 * Menu do celular: o botão abre e fecha a navegação (abaixo de 1100px).
 * Fecha ao escolher um link, ao apertar Esc ou ao tocar fora do cabeçalho.
 */
export function initNav() {
  const header = document.querySelector('.site-header');
  const toggle = header?.querySelector('[data-nav-toggle]');
  const nav = header?.querySelector('.site-nav');
  if (!header || !toggle || !nav) return;
  const label = toggle.querySelector('[data-nav-label]');

  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (label) label.textContent = open ? 'Fechar menu' : 'Abrir menu';
  };

  toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target)) setOpen(false);
  });
  // Ao voltar para a largura de desktop, o menu fica sempre visível: limpa o estado aberto
  window.matchMedia('(min-width: 1100px)').addEventListener('change', (e) => e.matches && setOpen(false));
}
