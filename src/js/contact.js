import { site, whatsappMessages } from './config.js';

/** Monta o link do WhatsApp com mensagem pré-preenchida. */
export function whatsappUrl(message) {
  let n = site.whatsapp;
  if (!n) return '#contato';
  if (n.length <= 11) n = '55' + n; // sem DDI → assume Brasil
  return `https://wa.me/${n}?text=${encodeURIComponent(message)}`;
}

function link(href, text, external = true) {
  const a = document.createElement('a');
  a.href = href;
  a.textContent = text;
  if (external) {
    a.target = '_blank';
    a.rel = 'noopener';
  }
  return a;
}

export function initContact() {
  // Botões de WhatsApp: o HTML já tem um link básico; aqui adicionamos a mensagem certa
  document.querySelectorAll('[data-wa]').forEach((el) => {
    const msg = whatsappMessages[el.dataset.wa] || whatsappMessages.geral;
    el.href = whatsappUrl(msg);
  });

  // Rodapé: e-mail, Instagram e cidade aparecem só se configurados no .env
  const footer = document.querySelector('[data-footer-links]');
  if (footer) {
    if (site.email) footer.append(link(`mailto:${site.email}`, site.email, false));
    if (site.instagram) footer.append(link(`https://instagram.com/${site.instagram}`, `@${site.instagram}`));
    if (site.city) {
      const span = document.createElement('span');
      span.textContent = site.city;
      footer.append(span);
    }
  }

  const year = document.querySelector('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());
}
