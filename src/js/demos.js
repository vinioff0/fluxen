/**
 * Seção "Demonstrações": abas acessíveis + demo de agenda + demo de painel de pedidos.
 * Todos os dados são fictícios.
 */

// ---------- Dados da agenda ----------
const DAYS = [
  ['Seg', '12'],
  ['Ter', '13'],
  ['Qua', '14'],
  ['Qui', '15'],
  ['Sex', '16'],
];
const SLOTS = ['09:00', '09:45', '10:30', '11:15', '13:30', '14:15', '15:00', '15:45', '16:30'];
const BUSY = {
  0: ['09:45', '14:15'],
  1: ['09:00', '10:30', '15:45'],
  2: ['11:15'],
  3: ['09:00', '09:45', '13:30', '16:30'],
  4: ['15:00'],
};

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
  const BADGES = { real: 'Projeto real · Fluxen', ficticio: 'Demonstração · projeto fictício' };

  const select = (tab, focus = false) => {
    tabs.forEach((t) => {
      const on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (hint) hint.textContent = tab.dataset.hint;
    // Selo honesto: o site é um projeto real; agenda e pedidos são fictícios
    const kind = tab.dataset.badge === 'real' ? 'real' : 'ficticio';
    badge?.classList.toggle('demo-badge--real', kind === 'real');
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

// ---------- Agenda ----------
function initBooking() {
  const daysEl = document.querySelector('[data-booking-days]');
  const slotsEl = document.querySelector('[data-booking-slots]');
  const confirm = document.querySelector('[data-booking-confirm]');
  if (!daysEl || !slotsEl || !confirm) return;

  const state = { day: 2, slot: '10:30', booked: false };

  const render = () => {
    const busy = BUSY[state.day] || [];
    const slotOk = state.slot && !busy.includes(state.slot);

    daysEl.replaceChildren(
      ...DAYS.map(([dow, num], i) => {
        const b = el('button', { type: 'button', className: 'day-btn' }, [
          el('small', { textContent: dow }),
          el('strong', { textContent: num }),
        ]);
        b.setAttribute('aria-pressed', String(state.day === i));
        b.setAttribute('aria-label', `${dow} ${num}`);
        b.addEventListener('click', () => {
          Object.assign(state, { day: i, booked: false });
          render();
          daysEl.children[i].focus();
        });
        return b;
      }),
    );

    slotsEl.replaceChildren(
      ...SLOTS.map((time, i) => {
        const disabled = busy.includes(time);
        const b = el('button', { type: 'button', className: 'slot-btn', textContent: time, disabled });
        b.setAttribute('aria-pressed', String(!disabled && state.slot === time));
        b.setAttribute('aria-label', disabled ? `${time} indisponível` : time);
        b.addEventListener('click', () => {
          Object.assign(state, { slot: time, booked: false });
          render();
          slotsEl.children[i].focus();
        });
        return b;
      }),
    );

    const dow = DAYS[state.day][0];
    confirm.textContent = state.booked
      ? `Solicitação enviada · ${dow} ${state.slot} ✓`
      : slotOk
        ? `Confirmar ${dow}, ${state.slot}`
        : 'Escolha um horário';
    confirm.onclick = () => {
      if (!slotOk) return;
      state.booked = true;
      render();
    };
  };

  render();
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
  initBooking();
  initOrders();
}
