/**
 * stickers.js — the little crew scattered along the night road.
 *
 * Three packs live in src/assets/stickers:
 *   stars/  → sky and floating only (never on the ground)
 *   cutes/  → the penguins: here and there, on the shoulder, drifting in the
 *             sky, and one riding on the scooter (see index.html / film.css)
 *   funny/  → not used for now (kept in the repo for later)
 *
 * Placements are in world units of `u`:
 *   1 u = one viewport width of road world.
 * Wonder anchors sit at u = 0.95, 2.20, 3.45, 4.70, 5.95, 7.20, 8.45
 * (see config.road.leadVw / spacingVw). A held wonder shows world
 * [anchor, anchor + 1], and the travel between wonders sweeps 1.25 u.
 *
 * Two kinds of placement:
 *   ground — stands on the far edge of the road (feet on roadTopAt(u)).
 *   float  — hangs in the sky at y (fraction of viewport height).
 *
 * `cap` is an optional handwritten speech bubble; `capPos` is top | right | left
 * | bottom. Add, remove or rewrite placements freely — the film re-measures
 * on refresh and knows nothing else about them.
 */
import penguinClover from '../assets/stickers/cutes/01_penguin_clover_bird.png';
import penguinWaving from '../assets/stickers/cutes/02_penguin_waving.png';
import penguinSide from '../assets/stickers/cutes/03_penguin_side_profile.png';
import penguinFluffy from '../assets/stickers/cutes/04_penguin_standing_fluffy.png';
import penguinCloud from '../assets/stickers/cutes/05_penguin_on_cloud.png';
import penguinCape from '../assets/stickers/cutes/06_penguin_blue_cape.png';
import penguinSleeping from '../assets/stickers/cutes/07_penguin_sleeping_blanket.png';
import penguinSatchel from '../assets/stickers/cutes/08_penguin_blue_satchel.png';
import penguinRaincoat from '../assets/stickers/cutes/09_penguin_raincoat_leaf.png';
import penguinScarf from '../assets/stickers/cutes/10_penguin_scarf_backpack.png';
import penguinTeapot from '../assets/stickers/cutes/11_penguin_teapot_head.png';
import penguinPancakes from '../assets/stickers/cutes/12_penguin_pancakes.png';
import penguinBath from '../assets/stickers/cutes/13_penguin_bubble_bath.png';
import penguinWrapping from '../assets/stickers/cutes/14_penguin_wrapping_up.png';
import penguinHappy from '../assets/stickers/cutes/15_penguin_arms_up_happy.png';

import starEmbroidered from '../assets/stickers/stars/01_pink_embroidered_star.png';
import starFloral from '../assets/stickers/stars/02_pink_floral_star.png';
import starGingham from '../assets/stickers/stars/03_pink_gingham_star.png';
import starGinghamYellow from '../assets/stickers/stars/04_yellow_gingham_star.png';
import starWhitePolka from '../assets/stickers/stars/05_white_polka_dot_star.png';
import starPinkSequin from '../assets/stickers/stars/06_pink_sequin_star.png';
import starGold from '../assets/stickers/stars/07_gold_glitter_star.png';
import starBwPolka from '../assets/stickers/stars/08_black_white_polka_dot_star.png';
import starBluePolka from '../assets/stickers/stars/09_blue_polka_dot_star.png';
import starDenim from '../assets/stickers/stars/10_pink_denim_stitched_star.png';
import starBorderPolka from '../assets/stickers/stars/11_black_pink_border_polka_star.png';
import starSwirl from '../assets/stickers/stars/12_pink_swirl_star.png';
import starBrownPolka from '../assets/stickers/stars/13_brown_polka_dot_star.png';

const ART = {
  /* cutes — penguins */
  'penguin-clover': [penguinClover, 196, 210],
  'penguin-waving': [penguinWaving, 198, 178],
  'penguin-side': [penguinSide, 216, 194],
  'penguin-fluffy': [penguinFluffy, 218, 194],
  'penguin-cloud': [penguinCloud, 205, 209],
  'penguin-cape': [penguinCape, 202, 184],
  'penguin-sleeping': [penguinSleeping, 181, 299],
  'penguin-satchel': [penguinSatchel, 222, 198],
  'penguin-raincoat': [penguinRaincoat, 218, 228],
  'penguin-scarf': [penguinScarf, 269, 215],
  'penguin-teapot': [penguinTeapot, 250, 353],
  'penguin-pancakes': [penguinPancakes, 209, 231],
  'penguin-bath': [penguinBath, 207, 243],
  'penguin-wrapping': [penguinWrapping, 238, 185],
  'penguin-happy': [penguinHappy, 229, 196],

  /* stars — sky & floating only */
  'star-embroidered': [starEmbroidered, 240, 228],
  'star-floral': [starFloral, 201, 207],
  'star-gingham': [starGingham, 195, 189],
  'star-gingham-yellow': [starGinghamYellow, 188, 182],
  'star-white-polka': [starWhitePolka, 249, 247],
  'star-pink-sequin': [starPinkSequin, 240, 236],
  'star-gold': [starGold, 299, 310],
  'star-bw-polka': [starBwPolka, 223, 220],
  'star-blue-polka': [starBluePolka, 209, 215],
  'star-denim': [starDenim, 223, 226],
  'star-border-polka': [starBorderPolka, 238, 229],
  'star-swirl': [starSwirl, 236, 237],
  'star-brown-polka': [starBrownPolka, 232, 238],
};

/* --------------------------------------------------------------------------
   Placements. Wonder anchors: 0.95, 2.20, 3.45, 4.70, 5.95, 7.20, 8.45.
   `u` in [anchor, anchor + 1] is visible while that wonder is held;
   `u` in (anchor + 1, anchor + 1.25) is seen only while travelling.

   Stars only float (`kind: 'float'`). Penguins show up here and there — one
   on the shoulder or drifting by per stretch, plus the one riding the scooter
   (08_penguin_blue_satchel in index.html).
   -------------------------------------------------------------------------- */
const SCENE = [
  /* ---- rolling out: start line → first wonder ---- */
  { u: 0.16, kind: 'float', art: 'star-gold', size: 2.9, y: 0.3, rot: 12 },
  { u: 0.24, kind: 'ground', art: 'penguin-waving', size: 4.5, rot: -5, cap: 'off we go!', capPos: 'right' },
  { u: 0.34, kind: 'float', art: 'star-embroidered', size: 2.4, y: 0.14, rot: -10 },
  { u: 0.52, kind: 'float', art: 'star-blue-polka', size: 2.5, y: 0.33, rot: -10 },
  { u: 0.6, kind: 'float', art: 'star-brown-polka', size: 2.3, y: 0.22, rot: 6 },
  { u: 0.72, kind: 'float', art: 'star-gingham-yellow', size: 2.3, y: 0.12, rot: 10 },
  { u: 0.86, kind: 'float', art: 'star-pink-sequin', size: 2.4, y: 0.28, rot: -12 },

  /* ---- 01 · Great Wall (anchor 0.95) ---- */
  { u: 1.1, kind: 'float', art: 'star-floral', size: 3.0, y: 0.13, rot: -14 },
  { u: 1.42, kind: 'float', art: 'star-gold', size: 2.7, y: 0.33, rot: 8 },
  { u: 1.58, kind: 'float', art: 'star-white-polka', size: 2.4, y: 0.1, rot: -8 },
  { u: 1.8, kind: 'ground', art: 'penguin-pancakes', size: 4.7, rot: -3, cap: 'snack break?', capPos: 'top' },
  { u: 1.9, kind: 'float', art: 'star-border-polka', size: 2.5, y: 0.3, rot: 12 },
  /* travel 1→2 */
  { u: 2.03, kind: 'ground', art: 'penguin-scarf', size: 4.5, rot: 4, cap: 'left at the moon!', capPos: 'top' },
  { u: 2.08, kind: 'float', art: 'star-gingham', size: 2.7, y: 0.4, rot: -12 },
  { u: 2.17, kind: 'float', art: 'star-swirl', size: 2.4, y: 0.24, rot: 10 },

  /* ---- 02 · Petra (anchor 2.20) ---- */
  { u: 2.36, kind: 'float', art: 'star-swirl', size: 3.0, y: 0.12, rot: 8 },
  { u: 2.64, kind: 'float', art: 'star-gingham-yellow', size: 2.6, y: 0.31, rot: -10 },
  { u: 2.82, kind: 'float', art: 'star-pink-sequin', size: 2.4, y: 0.09, rot: 14 },
  { u: 3.0, kind: 'ground', art: 'penguin-clover', size: 4.5, rot: 3, cap: 'carved, not built.', capPos: 'right' },
  { u: 3.12, kind: 'float', art: 'star-denim', size: 2.5, y: 0.27, rot: -8 },
  /* travel 2→3 */
  { u: 3.28, kind: 'float', art: 'star-bw-polka', size: 2.5, y: 0.4, rot: -10 },
  { u: 3.33, kind: 'ground', art: 'penguin-raincoat', size: 4.6, rot: -3, cap: 'puddle break?', capPos: 'top' },
  { u: 3.38, kind: 'float', art: 'star-floral', size: 2.6, y: 0.22, rot: 10 },

  /* ---- 03 · Colosseum (anchor 3.45) ---- */
  { u: 3.6, kind: 'float', art: 'star-gingham', size: 3.0, y: 0.12, rot: -10 },
  { u: 3.88, kind: 'float', art: 'star-gold', size: 2.6, y: 0.32, rot: 12 },
  { u: 4.05, kind: 'float', art: 'penguin-cloud', size: 3.6, y: 0.14, rot: -5 },
  { u: 4.28, kind: 'ground', art: 'penguin-cape', size: 4.8, rot: -4, cap: 'we made it!', capPos: 'top' },
  { u: 4.38, kind: 'float', art: 'star-blue-polka', size: 2.5, y: 0.27, rot: 14 },
  /* travel 3→4 */
  { u: 4.52, kind: 'float', art: 'star-white-polka', size: 2.5, y: 0.4, rot: -8 },
  { u: 4.57, kind: 'ground', art: 'penguin-sleeping', size: 4.8, rot: 2, cap: '5 more minutes…', capPos: 'top' },
  { u: 4.64, kind: 'float', art: 'star-border-polka', size: 2.5, y: 0.22, rot: 8 },

  /* ---- 04 · Chichén Itzá (anchor 4.70) ---- */
  { u: 4.86, kind: 'float', art: 'star-gold', size: 2.9, y: 0.12, rot: 6 },
  { u: 5.12, kind: 'float', art: 'star-pink-sequin', size: 2.5, y: 0.31, rot: -12 },
  { u: 5.34, kind: 'float', art: 'star-floral', size: 2.4, y: 0.09, rot: 10 },
  { u: 5.55, kind: 'ground', art: 'penguin-teapot', size: 4.6, rot: 3, cap: 'tea time?', capPos: 'top' },
  { u: 5.63, kind: 'float', art: 'star-swirl', size: 2.5, y: 0.28, rot: -8 },
  /* travel 4→5 */
  { u: 5.78, kind: 'float', art: 'star-embroidered', size: 2.6, y: 0.4, rot: 10 },
  { u: 5.83, kind: 'ground', art: 'penguin-fluffy', size: 4.6, rot: -4, cap: 'picnic stop?', capPos: 'top' },
  { u: 5.9, kind: 'float', art: 'star-gingham-yellow', size: 2.4, y: 0.23, rot: -8 },

  /* ---- 05 · Machu Picchu (anchor 5.95) ---- */
  { u: 6.1, kind: 'float', art: 'star-gingham', size: 3.0, y: 0.12, rot: -8 },
  { u: 6.35, kind: 'float', art: 'star-white-polka', size: 2.6, y: 0.3, rot: 12 },
  { u: 6.55, kind: 'float', art: 'star-gold', size: 2.5, y: 0.09, rot: -6 },
  { u: 6.72, kind: 'float', art: 'star-pink-sequin', size: 2.4, y: 0.33, rot: 10 },
  { u: 6.8, kind: 'ground', art: 'penguin-wrapping', size: 4.8, rot: -3, cap: 'cozy up high!', capPos: 'top' },
  { u: 6.89, kind: 'float', art: 'star-denim', size: 2.5, y: 0.28, rot: 10 },
  /* travel 5→6 */
  { u: 7.02, kind: 'float', art: 'star-swirl', size: 2.6, y: 0.4, rot: 12 },
  { u: 7.08, kind: 'float', art: 'penguin-bath', size: 3.2, y: 0.24, rot: 8, cap: 'bubble break?', capPos: 'right' },
  { u: 7.14, kind: 'float', art: 'star-bw-polka', size: 2.4, y: 0.14, rot: -10 },

  /* ---- 06 · Taj Mahal (anchor 7.20) ---- */
  { u: 7.36, kind: 'float', art: 'star-floral', size: 3.0, y: 0.12, rot: -8 },
  { u: 7.64, kind: 'float', art: 'star-gingham-yellow', size: 2.5, y: 0.31, rot: 10 },
  { u: 7.86, kind: 'float', art: 'star-blue-polka', size: 2.4, y: 0.09, rot: -12 },
  { u: 8.05, kind: 'ground', art: 'penguin-side', size: 4.6, rot: 2, cap: 'aww.', capPos: 'top' },
  { u: 8.12, kind: 'float', art: 'star-pink-sequin', size: 2.5, y: 0.29, rot: 12 },
  /* travel 6→7 */
  { u: 8.27, kind: 'float', art: 'star-border-polka', size: 2.6, y: 0.4, rot: 12 },
  { u: 8.32, kind: 'float', art: 'star-swirl', size: 2.4, y: 0.22, rot: -10 },
  { u: 8.39, kind: 'float', art: 'star-gold', size: 2.4, y: 0.3, rot: 9 },

  /* ---- 07 · Christ the Redeemer (anchor 8.45) ---- */
  { u: 8.61, kind: 'float', art: 'star-pink-sequin', size: 3.0, y: 0.12, rot: -10 },
  { u: 8.78, kind: 'float', art: 'star-gingham', size: 2.6, y: 0.33, rot: 10 },
  { u: 9.0, kind: 'float', art: 'star-white-polka', size: 2.4, y: 0.09, rot: -8 },
  { u: 9.16, kind: 'float', art: 'star-embroidered', size: 2.5, y: 0.3, rot: 12 },
  { u: 9.3, kind: 'ground', art: 'penguin-happy', size: 4.8, rot: -4, cap: 'arms wide open!', capPos: 'top' },
  { u: 9.4, kind: 'float', art: 'star-blue-polka', size: 2.4, y: 0.27, rot: -12 },

  /* ---- outro: the road rolls home ---- */
  { u: 9.5, kind: 'float', art: 'star-embroidered', size: 2.8, y: 0.12, rot: 14 },
  { u: 9.62, kind: 'float', art: 'penguin-cloud', size: 3.4, y: 0.2, rot: 6 },
  { u: 9.72, kind: 'float', art: 'star-gingham-yellow', size: 2.5, y: 0.35, rot: -10 },
  { u: 9.86, kind: 'float', art: 'star-pink-sequin', size: 2.4, y: 0.09, rot: 8 },
  { u: 9.98, kind: 'ground', art: 'penguin-satchel', size: 4.5, rot: 4, cap: "home :')", capPos: 'top' },
  { u: 10.1, kind: 'float', art: 'star-gold', size: 2.5, y: 0.26, rot: -8 },
  { u: 10.14, kind: 'float', art: 'star-floral', size: 2.4, y: 0.13, rot: 10 },
];

export function buildStickers(geo) {
  const { W, H } = geo;
  const small = geo.small;
  let html = '';
  SCENE.forEach((s, i) => {
    const [src, w, h] = ART[s.art] || [];
    if (!src) return;
    const float = s.kind === 'float';
    const px = s.u * W;
    // sizes are a fraction of the viewport width, clamped for phones & big screens
    const size = float
      ? small
        ? Math.min(Math.max(W * s.size * 0.03, 36), 58)
        : Math.min(Math.max(W * s.size * 0.011, 40), 68)
      : small
        ? Math.min(Math.max(W * s.size * 0.011, 44), 68)
        : Math.min(Math.max(W * s.size * 0.0105, 52), 100);

    let style = `--size:${size.toFixed(1)}px;--rot:${s.rot || 0}deg;--d:${(-(i * 0.37) % 4).toFixed(2)}s;--aspect:${(w / h).toFixed(3)}`;
    let top;
    if (float) {
      top = `${(s.y * H).toFixed(1)}px`;
      style += `;left:${px.toFixed(1)}px;top:${top}`;
    } else {
      // little friends stand along the near shoulder, in front of the road
      const ground = geo.centerY(px) + geo.halfAt(px) * 1.08 + 4;
      style += `;left:${px.toFixed(1)}px;top:${ground.toFixed(1)}px`;
    }
    const cap = s.cap
      ? `<span class="sticker__cap sticker__cap--${s.capPos || 'top'}">${s.cap}</span>`
      : '';
    html += `
      <div class="sticker sticker--${s.kind} sticker--${s.art}" style="${style}" data-u="${s.u}">
        <span class="sticker__art"><img src="${src}" width="${w}" height="${h}" alt="" loading="lazy" decoding="async" draggable="false" /></span>
        ${cap}
      </div>`;
  });
  return html;
}
