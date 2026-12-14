/**
 * Seção "Demonstrações": abas acessíveis + sistema de agendamento real + demo de painel de pedidos.
 * Empresas e dados das demos são de exemplo.
 */

// ---------- Dados do painel de pedidos ----------
const COLUMNS = ['Novos', 'Em preparo', 'Prontos'];
const ACTIONS = ['Aceitar pedido', 'Marcar como pronto', 'Entregue'];
const INCOMING = [
  ['1× Brasa clássico · 1× Limonada', 'Site'],
  ['2× Cheddar bacon', 'WhatsApp'],
  ['1× Veggie · 1× Batata', 'Balcão'],
  ['3× Smash duplo', 'Site'],
];

function el(tag, props = {}, children = []) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

// ---------- Abas (padrão WAI-ARIA: setas, Home/End) ----------
function initTabs() {
  const list = document.querySelector('[data-tabs]');
  if (!list) return;
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const hint = document.querySelector('[data-demo-hint]');
  const badge = document.querySelector('[data-demo-badge]');
  const badgeText = document.querySelector('[data-demo-badge-text]');
  const BADGES = {
    real: 'Projeto real · Fluxen',
    sistema: 'Sistema Fluxen · empresas de exemplo',
    ficticio: 'Demonstração · projeto fictício',
  };

  const select = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (hint) hint.textContent = tab.dataset.hint;
    // Selo honesto: site real; agenda é o sistema real com empresas de exemplo; pedidos é fictício
    const kind = tab.dataset.badge in BADGES ? tab.dataset.badge : 'ficticio';
    badge?.classList.toggle('demo-badge--real', kind !== 'ficticio');
    if (badgeText) badgeText.textContent = BADGES[kind];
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

// ---------- Sistemas reais da Fluxen (agenda e cardápio), com empresas de exemplo ----------
// Cada bloco [data-agenda-demo] pode definir data-url, data-img e data-desc; sem eles, vale a agenda.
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
  const empresas = [...root.querySelectorAll('[data-empresa]')];

  const select = (empresa) => {
    const url = `${baseUrl}${empresa.dataset.empresa}`;
    empresas.forEach((b) => b.setAttribute('aria-pressed', String(b === empresa)));
    links.forEach((a) => (a.href = url));
    nome.textContent = empresa.dataset.nome;
    desc.textContent = `${empresa.dataset.seg} · ${descSuffix}`;
    // Imagem leve da tela inicial; o sistema de verdade abre ao clicar
    if (img) img.src = `${import.meta.env.BASE_URL}images/projetos/${imgPrefix}${empresa.dataset.empresa}.webp`;
  };

  empresas.forEach((b) => b.addEventListener('click', () => select(b)));
}

// ---------- Painel de pedidos ----------
function initOrders() {
  const root = document.querySelector('[data-orders]');
  if (!root) return;

  let nextId = 420;
  let orders = [
    { id: '#0418', items: '2× Smash duplo · 1× Batata', ch: 'WhatsApp', st: 0 },
    { id: '#0419', items: '1× Brasa clássico', ch: 'Balcão', st: 0 },
    { id: '#0416', items: '3× Cheddar bacon', ch: 'Site', st: 1 },
    { id: '#0415', items: '1× Veggie · 1× Suco', ch: 'Site', st: 2 },
  ];

  const advance = (order) => {
    const wasReady = order.st === 2;
    orders = orders.map((o) => (o.id === order.id ? { ...o, st: o.st + 1 } : o)).filter((o) => o.st < 3);
    // Ao entregar um pedido, chega um novo — o painel nunca fica vazio
    if (wasReady) {
      const [items, ch] = INCOMING[nextId % INCOMING.length];
      orders.push({ id: `#0${nextId}`, items, ch, st: 0 });
      nextId++;
    }
    render();
  };

  const render = () => {
    root.replaceChildren(
      ...COLUMNS.map((title, ci) => {
        const list = orders.filter((o) => o.st === ci);
        return el('div', { className: 'board-col' }, [
          el('div', { className: 'board-col__head' }, [
            el('h4', { textContent: title }),
            el('span', { textContent: String(list.length).padStart(2, '0') }),
          ]),
          el(
            'ul',
            { className: 'board-col__list' },
            list.map((o) => {
              const btn = el('button', {
                type: 'button',
                className: 'order-card__btn',
                textContent: ACTIONS[ci],
              });
              btn.setAttribute('aria-label', `${ACTIONS[ci]} ${o.id}`);
              btn.addEventListener('click', () => advance(o));
              return el('li', { className: 'order-card' }, [
                el('div', { className: 'order-card__meta' }, [
                  el('span', { textContent: o.id }),
                  el('span', { textContent: o.ch }),
                ]),
                el('div', { className: 'order-card__items', textContent: o.items }),
                btn,
              ]);
            }),
          ),
        ]);
      }),
    );
  };

  render();
}

export function initDemos() {
  initTabs();
  initLiveDemos();
  initOrders();
}
