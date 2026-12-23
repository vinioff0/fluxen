import { whatsappUrl } from './contact.js';

/** Preços iniciais publicados no site. Mudou um preço? Altere aqui e nos textos do index.html. */
const ITEMS = {
  site: { nome: 'Site profissional', unico: 590 },
  agenda: { nome: 'Agendamento online', mes: 119 },
  cardapio: { nome: 'Cardápio digital', mes: 89 },
  pedidos: { nome: 'Pedidos com painel', mes: 150 },
  sistema: { nome: 'Sistema personalizado' },
};

const lista = (nomes) =>
  nomes.length < 2 ? nomes.join('') : `${nomes.slice(0, -1).join(', ')} e ${nomes[nomes.length - 1]}`;

/**
 * "Acontece aqui" (seção Rotina) + "Monte o seu projeto" (Soluções) dividem o mesmo estado:
 * marcar um problema já deixa a solução escolhida, e a conversa abre no WhatsApp com tudo escrito.
 */
export function initProjectBuilder() {
  const root = document.querySelector('[data-builder]');
  if (!root) return;
  const boxes = [...root.querySelectorAll('input[data-item]')];
  const box = (id) => boxes.find((b) => b.dataset.item === id);
  const el = (n) => root.querySelector(`[data-b-${n}]`);
  const pains = [...document.querySelectorAll('[data-pain]')];
  const painOut = document.querySelector('[data-pain-out]');
  const painLink = document.querySelector('[data-pain-link]');

  const update = () => {
    const ids = boxes.filter((b) => b.checked).map((b) => b.dataset.item);
    const unico = ids.reduce((s, id) => s + (ITEMS[id].unico || 0), 0);
    const mes = ids.reduce((s, id) => s + (ITEMS[id].mes || 0), 0);
    const custom = ids.includes('sistema');

    el('empty').hidden = ids.length > 0;
    el('once').hidden = !unico;
    el('month').hidden = !mes;
    el('custom').hidden = !custom;
    el('once-value').textContent = `R$ ${unico}`;
    el('month-value').textContent = `R$ ${mes}`;

    const ramo = el('segment').value.trim();
    const linhas = ['Olá, Fluxen! Montei meu projeto pelo site.'];
    if (ramo) linhas.push(`Meu negócio: ${ramo}`);
    if (ids.length) {
      linhas.push('Quero conversar sobre:');
      ids.forEach((id) => {
        const { nome, unico: u, mes: m } = ITEMS[id];
        linhas.push(`• ${nome}${u ? ` (a partir de R$ ${u})` : m ? ` (a partir de R$ ${m}/mês)` : ''}`);
      });
    }
    const dores = pains.filter((p) => p.getAttribute('aria-pressed') === 'true').map((p) => p.dataset.nome);
    if (dores.length) linhas.push(`O que acontece aqui hoje: ${lista(dores)}.`);
    el('send').href = whatsappUrl(linhas.join('\n'));
    el('send-label').textContent = ids.length ? 'Enviar pelo WhatsApp' : 'Conversar pelo WhatsApp';

    if (painOut) {
      const nomes = [...new Set(dores.length ? pains.filter((p) => p.getAttribute('aria-pressed') === 'true').map((p) => ITEMS[p.dataset.pain].nome.toLowerCase()) : [])];
      painOut.textContent = dores.length
        ? `${dores.length === 1 ? 'Um ponto marcado' : `${dores.length} pontos marcados`}. Dá para começar por ${lista(nomes)}.`
        : 'Marque nos cartões o que acontece na sua empresa e veja por onde começar.';
      painLink.hidden = !dores.length;
    }
  };

  // O sistema de pedidos já inclui o cardápio: escolher um desmarca o outro
  boxes.forEach((b) =>
    b.addEventListener('change', () => {
      if (b.checked && b.dataset.item === 'pedidos') box('cardapio').checked = false;
      if (b.checked && b.dataset.item === 'cardapio') box('pedidos').checked = false;
      update();
    }),
  );
  el('segment').addEventListener('input', update);

  pains.forEach((p) =>
    p.addEventListener('click', () => {
      const on = p.getAttribute('aria-pressed') !== 'true';
      p.setAttribute('aria-pressed', String(on));
      p.closest('.card').classList.toggle('is-marked', on);
      const id = p.dataset.pain;
      const still = pains.some((q) => q.dataset.pain === id && q.getAttribute('aria-pressed') === 'true');
      const b = box(id);
      b.checked = still;
      if (still && id === 'pedidos') box('cardapio').checked = false;
      update();
    }),
  );
  update();
}
