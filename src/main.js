// Fontes hospedadas localmente (sem depender do Google Fonts: mais rápido e sem rastreamento)
import '@fontsource-variable/anybody/wdth.css';
import '@fontsource-variable/geist';
import '@fontsource/geist-mono/400.css';
import '@fontsource/geist-mono/500.css';

import './styles/main.css';

import { initContact } from './js/contact.js';
import { initNav } from './js/nav.js';
import { initReveal } from './js/reveal.js';
import { initHero } from './js/hero.js';
import { initScrollEffects } from './js/scroll-effects.js';
import { initCompare } from './js/compare.js';
import { initDeck } from './js/deck.js';
import { initProjectBuilder } from './js/project-builder.js';
import { initPointerTilt } from './js/pointer-tilt.js';
import { initDemos } from './js/demos.js';
import { initAmbientVideo } from './js/ambient-video.js';

initContact();
initNav();
initReveal();
initHero();
initScrollEffects();
initCompare();
initDeck();
initProjectBuilder();
initPointerTilt();
initDemos();
initAmbientVideo();
