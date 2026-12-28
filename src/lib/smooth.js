import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { gsap, ScrollTrigger } from './gsap.js';

/**
 * One slow, smooth-scroll loop for the whole page: Lenis drives the wheel,
 * touch and keyboard, GSAP's ticker drives Lenis, and ScrollTrigger listens
 * to Lenis.
 *
 * Scrolling is deliberately rate-limited so a single flick can't skip a
 * subtitle: every wheel / touch / arrow gesture spends from a small "scroll
 * budget" that refills at MAX_SPEED_VH viewport-heights per second (with a
 * small burst allowance). Holding the wheel down or flinging on a phone still
 * glides at the same calm pace instead of jumping ahead. Page/space keys move
 * one gentle step at a time, End is ignored, and in-page anchors are allowed
 * to glide freely.
 */

const MAX_SPEED_VH = 0.62; // viewport heights per second — the hard speed limit
const MAX_BURST_VH = 0.26; // how much scroll can be queued up at once

export function initSmoothScroll() {
  ScrollTrigger.config({ ignoreMobileResize: true });

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return { destroy() {} };

  let budget = window.innerHeight * MAX_BURST_VH;

  const lenis = new Lenis({
    // exponential damping (lerp) feels softer than a fixed duration and keeps
    // the stop at the end of every gesture gentle
    lerp: 0.055,
    smoothWheel: true,
    wheelMultiplier: 0.9,
    touchMultiplier: 0.85,
    syncTouch: true,
    syncTouchLerp: 0.06,
    smoothKeyboard: true,
    virtualScroll(data) {
      const event = data.event;
      const isKey = event && event.type === 'keydown';

      if (isKey) {
        const key = event.key;
        // never let End teleport to the bottom of the film (and stop the
        // browser's native jump, since Lenis bails out when we return false)
        if (key === 'End') {
          event.preventDefault();
          return false;
        }
        // Home goes back to the top — that skips nothing ahead, so allow it
        if (key === 'Home') return;
        // one screen-ish step per press, no key-repeat runaway
        if (key === ' ' || key === 'PageDown' || key === 'PageUp') {
          if (event.repeat) {
            event.preventDefault();
            return false;
          }
          const step = Math.min(Math.abs(data.deltaY), window.innerHeight * 0.55);
          data.deltaY = Math.sign(data.deltaY) * step;
          return;
        }
        // arrow keys fall through to the budget below
      }

      const want = Math.abs(data.deltaY);
      if (!want) return;
      const allow = Math.min(want, budget);
      if (allow <= 0) {
        // budget is spent for this instant: swallow the gesture entirely so
        // the browser's native wheel/key scroll can't sneak past the limit
        if (event && event.cancelable) event.preventDefault();
        data.deltaY = 0;
        return false;
      }
      budget -= allow;
      data.deltaY = Math.sign(data.deltaY) * allow;
    },
  });

  const refill = (deltaMs) => {
    const dt = Math.min(Math.max(deltaMs || 16.7, 0), 50) / 1000; // clamp tab-switch gaps
    budget = Math.min(budget + window.innerHeight * MAX_SPEED_VH * dt, window.innerHeight * MAX_BURST_VH);
  };

  lenis.on('scroll', ScrollTrigger.update);
  const tick = (time, deltaTime) => {
    refill(deltaTime);
    lenis.raf(time * 1000); // GSAP gives seconds, Lenis wants ms
  };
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
