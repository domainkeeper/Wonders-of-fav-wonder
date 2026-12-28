import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from './gsap.js';

/**
 * One smooth-scroll loop for the whole page: Lenis drives the wheel,
 * GSAP's ticker drives Lenis, and ScrollTrigger listens to Lenis.
 */
export function initSmoothScroll() {
  ScrollTrigger.config({ ignoreMobileResize: true });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return { destroy() {} };

  const lenis = new Lenis({
    duration: 1.05,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.35,
  });

  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time) => lenis.raf(time * 1000); // GSAP gives seconds, Lenis wants ms
  gsap.ticker.add(tick);
  gsap.ticker.lagSmoothing(0);

  // in-page anchor links glide instead of jumping
  const onClick = (event) => {
    const link = event.currentTarget;
    const target = document.querySelector(link.getAttribute('href'));
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(target, { duration: 1.5 });
  };
  const links = [...document.querySelectorAll('a[href^="#"]')];
  links.forEach((a) => a.addEventListener('click', onClick));

  return {
    lenis,
    destroy() {
      links.forEach((a) => a.removeEventListener('click', onClick));
      gsap.ticker.remove(tick);
      lenis.destroy();
    },
  };
}
