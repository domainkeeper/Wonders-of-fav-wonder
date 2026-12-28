import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/caveat/index.css';
import '@fontsource-variable/dm-sans/index.css';

import './styles/base.css';
import './styles/film.css';
import './styles/ending.css';

import { ScrollTrigger } from './lib/gsap.js';
import { initSmoothScroll } from './lib/smooth.js';
import { initMoon } from './scenes/moon.js';
import { initSky } from './scenes/sky.js';
import { initFilm } from './scenes/film.js';
import { initEnding } from './scenes/ending.js';

/**
 * Scene order matters: the film's ScrollTrigger is created before the ending's
 * reveal triggers so their refresh order matches the page. Lenis is set up
 * first so every scene scrubs against the same smoothed scroll.
 *
 * All pacing numbers live in src/config.js (MOTION); all title lines live in
 * src/data/subtitles.js; the seven wonders live in src/data/wonders.js.
 */
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (reduced) document.documentElement.classList.add('is-reduced');

const smooth = initSmoothScroll();
const moon = initMoon();
initSky();
const film = initFilm(moon);
initEnding();

// fonts and late images can change layout heights — remeasure once they land
const refresh = () => ScrollTrigger.refresh();
if (document.fonts && document.fonts.ready) {
  document.fonts.ready.then(refresh);
}
window.addEventListener('load', refresh, { once: true });

// tiny API for debugging in the console
window.__wonders = { moon, film, smooth };
