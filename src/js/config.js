/**
 * Configuração do site lida do arquivo .env (variáveis VITE_*).
 * Mensagens pré-preenchidas do WhatsApp ficam aqui para edição fácil.
 */
const env = import.meta.env;

export const site = {
  whatsapp: String(env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, ''),
  email: (env.VITE_CONTACT_EMAIL || '').trim(),
  instagram: (env.VITE_INSTAGRAM || '').trim().replace(/^@/, ''),
  city: (env.VITE_CITY || '').trim(),
};

/** Mensagem inicial de cada botão — a chave é o valor de data-wa no HTML. */
export const whatsappMessages = {
  geral: 'Olá, Fluxen! Gostaria de conversar sobre um projeto para a minha empresa.',
  sites: 'Olá, Fluxen! Quero conversar sobre um site profissional.',
  agenda: 'Olá, Fluxen! Quero conversar sobre agendamentos online.',
  pedidos: 'Olá, Fluxen! Quero conversar sobre cardápio digital e sistema de pedidos.',
  sistemas: 'Olá, Fluxen! Quero conversar sobre um sistema personalizado.',
  final: 'Olá, Fluxen! Quero simplificar um processo da minha empresa.',
};

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
