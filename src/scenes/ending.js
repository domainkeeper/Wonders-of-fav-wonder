import { gsap, ScrollTrigger } from '../lib/gsap.js';

export function initEnding() {
  const section = document.querySelector('.ending');
  if (!section) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const items = gsap.utils.toArray('[data-reveal-end]', section);

  items.forEach((el) => {
    gsap.from(el, {
      y: 56,
      autoAlpha: 0,
      rotate: '+=3',
      duration: 1.05,
      ease: 'power3.out',
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        once: true,
      },
    });
  });

  // the sticker characters keep gently bobbing on the board
  gsap.to('.board__sticker--penguins', {
    y: -8,
    rotate: -5,
    duration: 3.4,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });
  gsap.to('.board__sticker--cat', {
    y: 7,
    rotate: 11,
    duration: 4.1,
    yoyo: true,
    repeat: -1,
    ease: 'sine.inOut',
  });

  ScrollTrigger.refresh();
}
