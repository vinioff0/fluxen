// Fontes hospedadas localmente (sem depender do Google Fonts — mais rápido e sem rastreamento)
import '@fontsource-variable/geist';
import '@fontsource/geist-mono/400.css';
import '@fontsource/geist-mono/500.css';

import './styles/main.css';

import { initContact } from './js/contact.js';
import { initReveal } from './js/reveal.js';
import { initHero } from './js/hero.js';
import { initScrollEffects } from './js/scroll-effects.js';
import { initDemos } from './js/demos.js';
import { initPortfolio } from './js/portfolio.js';

initContact();
initPortfolio();
initReveal();
initHero();
initScrollEffects();
initDemos();
