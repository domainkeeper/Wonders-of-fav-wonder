/**
 * moon.js — ONE fixed moon for the whole film.
 *
 * The opening sequence, the road journey and the ending all move the same
 * `.site-moon` element (plus its soft `.moon-aura` glow). The scene controller
 * computes an absolute screen-space state each frame:
 *
 *   { cx, cy, d, glow, detail, alpha }
 *
 *   cx/cy  centre in px, d disc diameter in px, glow aura strength,
 *          detail 0..1 strength of the screen-space surface close-up texture,
 *          alpha 0..1 opacity (the ending fades the moon out).
 *
 * Geometry comes from the WEBP itself: moon.webp is 2500 × 2500, the opaque
 * disc is centred at (1250, 1250) with radius 1235. The element is transformed
 * from origin 0 0 with translate(tx, ty) scale(k), so the disc lands exactly
 * where asked and stays as sharp as the source allows at any zoom.
 */
const IMG_W = 2500;
const IMG_H = 2500;
const DISC_CX = 1250;
const DISC_CY = 1250;
const DISC_R = 1235;
// the aura box is 1000 × 1000 px; cap its scale so the extreme opening
// close-up never asks the GPU for an enormous blurred layer
const AURA_MAX_SCALE = 5;

export function initMoon() {
  const el = document.querySelector('.site-moon');
  const aura = document.querySelector('.moon-aura');
  if (!el) return { apply() {}, el: null, aura: null };

  let last = '';

  function apply(state) {
    const { cx = 0, cy = 0, d = 100 } = state || {};
    const glow = Math.max(0, Math.min(1, state.glow ?? 1));
    const detail = Math.max(0, Math.min(1, state.detail ?? 0));
    const alpha = Math.max(0, Math.min(1, state.alpha ?? 1));
    const k = Math.max(0.001, d) / (DISC_R * 2);
    const tx = cx - DISC_CX * k;
    const ty = cy - DISC_CY * k;
    const key = `${tx.toFixed(1)}|${ty.toFixed(1)}|${k.toFixed(4)}|${glow.toFixed(2)}|${detail.toFixed(2)}|${alpha.toFixed(3)}`;
    if (key === last) return;
    last = key;

    el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${k.toFixed(5)})`;
    el.style.opacity = alpha.toFixed(3);
    el.style.setProperty('--moon-detail', detail.toFixed(3));

    if (aura) {
      const s = Math.min((d * 3.2) / 1000, AURA_MAX_SCALE);
      aura.style.transform = `translate3d(${(cx - 500 * s).toFixed(2)}px, ${(cy - 500 * s).toFixed(2)}px, 0) scale(${s.toFixed(4)})`;
      aura.style.opacity = (glow * alpha).toFixed(3);
    }
  }

  el.classList.add('is-ready');
  return { apply, el, aura };
}
