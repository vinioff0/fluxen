/**
 * Seção "Demonstrações": abas acessíveis + três exemplos reais da Fluxen
 * (site de cliente, sistema de agendamento e cardápio com pedidos).
 * Agenda e cardápio usam empresas de exemplo; os sites são de clientes reais.
 */

// ---------- Abas (padrão WAI-ARIA: setas, Home/End) ----------
function initTabs() {
  const list = document.querySelector('[data-tabs]');
  if (!list) return;
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const hint = document.querySelector('[data-demo-hint]');
  const badgeText = document.querySelector('[data-demo-badge-text]');
  const BADGES = {
    real: 'Projeto real · Fluxen',
    sistema: 'Sistema Fluxen · empresas de exemplo',
  };

  const select = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (hint) hint.textContent = tab.dataset.hint;
    // Selo honesto: site de cliente real ou sistema Fluxen com empresas de exemplo
    if (badgeText) badgeText.textContent = BADGES[tab.dataset.badge] ?? BADGES.sistema;
    if (focus) tab.focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(tab));
    tab.addEventListener('keydown', (e) => {
      const keys = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(e.key in keys)) return;
      e.preventDefault();
      select(tabs[(keys[e.key] + tabs.length) % tabs.length], true);
    });
  });
}

// ---------- Prévia com troca de empresa (mesmo componente nas três abas) ----------
// No bloco [data-agenda-demo]: data-url (início do endereço), data-img (prefixo da imagem) e
// data-desc (texto depois do segmento). Um botão pode trazer data-href e data-src próprios,
// usados nos sites de clientes, que têm cada um o seu endereço.
const AGENDA_URL = 'https://fluxen-agendamento.vercel.app/?empresa=';

function initLiveDemos() {
  document.querySelectorAll('[data-agenda-demo]').forEach(initLiveDemo);
}

function initLiveDemo(root) {
  const baseUrl = root.dataset.url || AGENDA_URL;
  const imgPrefix = root.dataset.img || 'agenda-';
  const descSuffix = root.dataset.desc || 'página de agendamento do cliente';
  const img = root.querySelector('[data-agenda-frame]');
  const links = root.querySelectorAll('[data-agenda-link]');
  const nome = root.querySelector('[data-agenda-nome]');
  const desc = root.querySelector('[data-agenda-desc]');
  const barUrl = root.querySelector('[data-agenda-bar]');
  const empresas = [...root.querySelectorAll('[data-empresa]')];

  const select = (empresa) => {
    const d = empresa.dataset;
    const url = d.href || `${baseUrl}${d.empresa}`;
    empresas.forEach((b) => b.setAttribute('aria-pressed', String(b === empresa)));
    links.forEach((a) => (a.href = url));
    nome.textContent = d.nome;
    desc.textContent = `${d.seg} · ${descSuffix}`;
    if (barUrl) barUrl.textContent = new URL(url).host;
    // Imagem leve da tela inicial; o site ou sistema de verdade abre ao clicar
    if (img) {
      img.src = `${import.meta.env.BASE_URL}images/projetos/${d.src || imgPrefix + d.empresa}.webp`;
      img.alt = `Tela inicial: ${d.nome}`;
    }
  };

  empresas.forEach((b) => b.addEventListener('click', () => select(b)));
}

export function initDemos() {
  initTabs();
  initLiveDemos();
}
