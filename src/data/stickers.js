/**
 * stickers.js — the cute little crew scattered along the night road.
 *
 * Every sticker is a PNG cut-out from the project's sticker packs
 * (src/assets/stickers). Placements are in world units of `u`:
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
import catBlep from '../assets/stickers/cat-blep.png';
import catCool from '../assets/stickers/cat-cool.png';
import catCroc from '../assets/stickers/cat-croc.png';
import catCryThumbs from '../assets/stickers/cat-cry-thumbs.png';
import catFlex from '../assets/stickers/cat-flex.png';
import catGrumpy from '../assets/stickers/cat-grumpy.png';
import catInterview from '../assets/stickers/cat-interview.png';
import catLounge from '../assets/stickers/cat-lounge.png';
import catSideEye from '../assets/stickers/cat-side-eye.png';
import dogeSmirk from '../assets/stickers/doge-smirk.png';
import hamsterPeace from '../assets/stickers/hamster-peace.png';
import hamsterSad from '../assets/stickers/hamster-sad.png';
import hamsterShocked from '../assets/stickers/hamster-shocked.png';
import hamsterThumbs from '../assets/stickers/hamster-thumbs.png';
import kermitHearts from '../assets/stickers/kermit-hearts.png';
import penguinBath from '../assets/stickers/penguin-bath.png';
import penguinCape from '../assets/stickers/penguin-cape.png';
import penguinCheer from '../assets/stickers/penguin-cheer.png';
import penguinCloud from '../assets/stickers/penguin-cloud.png';
import penguinClover from '../assets/stickers/penguin-clover.png';
import penguinFluffy from '../assets/stickers/penguin-fluffy.png';
import penguinHappy from '../assets/stickers/penguin-happy.png';
import penguinPancakes from '../assets/stickers/penguin-pancakes.png';
import penguinRaincoat from '../assets/stickers/penguin-raincoat.png';
import penguinSatchel from '../assets/stickers/penguin-satchel.png';
import penguinScarf from '../assets/stickers/penguin-scarf.png';
import penguinSide from '../assets/stickers/penguin-side.png';
import penguinSleeping from '../assets/stickers/penguin-sleeping.png';
import penguinTeapot from '../assets/stickers/penguin-teapot.png';
import penguinWaving from '../assets/stickers/penguin-waving.png';
import shrekSideEye from '../assets/stickers/shrek-side-eye.png';
import starBluePolka from '../assets/stickers/star-blue-polka.png';
import starBwPolka from '../assets/stickers/star-bw-polka.png';
import starDenim from '../assets/stickers/star-denim.png';
import starFloral from '../assets/stickers/star-floral.png';
import starGingham from '../assets/stickers/star-gingham.png';
import starGold from '../assets/stickers/star-gold.png';
import starPink from '../assets/stickers/star-pink.png';
import starSequin from '../assets/stickers/star-sequin.png';
import starSwirl from '../assets/stickers/star-swirl.png';
import starWhitePolka from '../assets/stickers/star-white-polka.png';

const ART = {
  'cat-blep': [catBlep, 176, 153],
  'cat-cool': [catCool, 195, 196],
  'cat-croc': [catCroc, 110, 187],
  'cat-cry-thumbs': [catCryThumbs, 160, 151],
  'cat-flex': [catFlex, 199, 153],
  'cat-grumpy': [catGrumpy, 182, 214],
  'cat-interview': [catInterview, 200, 188],
  'cat-lounge': [catLounge, 233, 201],
  'cat-side-eye': [catSideEye, 141, 157],
  'doge-smirk': [dogeSmirk, 124, 186],
  'hamster-peace': [hamsterPeace, 131, 194],
  'hamster-sad': [hamsterSad, 141, 172],
  'hamster-shocked': [hamsterShocked, 148, 178],
  'hamster-thumbs': [hamsterThumbs, 137, 156],
  'kermit-hearts': [kermitHearts, 165, 174],
  'penguin-bath': [penguinBath, 207, 243],
  'penguin-cape': [penguinCape, 202, 184],
  'penguin-cheer': [penguinCheer, 229, 196],
  'penguin-cloud': [penguinCloud, 205, 209],
  'penguin-clover': [penguinClover, 196, 210],
  'penguin-fluffy': [penguinFluffy, 218, 194],
  'penguin-happy': [penguinHappy, 229, 196],
  'penguin-pancakes': [penguinPancakes, 209, 231],
  'penguin-raincoat': [penguinRaincoat, 218, 228],
  'penguin-satchel': [penguinSatchel, 222, 198],
  'penguin-scarf': [penguinScarf, 269, 215],
  'penguin-side': [penguinSide, 216, 194],
  'penguin-sleeping': [penguinSleeping, 181, 299],
  'penguin-teapot': [penguinTeapot, 250, 353],
  'penguin-waving': [penguinWaving, 198, 178],
  'shrek-side-eye': [shrekSideEye, 164, 162],
  'star-blue-polka': [starBluePolka, 209, 215],
  'star-bw-polka': [starBwPolka, 223, 220],
  'star-denim': [starDenim, 223, 226],
  'star-floral': [starFloral, 201, 207],
  'star-gingham': [starGingham, 188, 182],
  'star-gold': [starGold, 299, 310],
  'star-pink': [starPink, 240, 228],
  'star-sequin': [starSequin, 240, 236],
  'star-swirl': [starSwirl, 236, 237],
  'star-white-polka': [starWhitePolka, 249, 247],
};

/* --------------------------------------------------------------------------
   Placements. Wonder anchors: 0.95, 2.20, 3.45, 4.70, 5.95, 7.20, 8.45.
   `u` in [anchor, anchor + 1] is visible while that wonder is held;
   `u` in (anchor + 1, anchor + 1.25) is seen only while travelling.
   -------------------------------------------------------------------------- */
const SCENE = [
  /* ---- rolling out: start line → first wonder ---- */
  { u: 0.24, kind: 'ground', art: 'penguin-waving', size: 4.5, rot: -5, cap: 'off we go!', capPos: 'right' },
  { u: 0.42, kind: 'float', art: 'star-gold', size: 3.1, y: 0.15, rot: 12 },
  { u: 0.62, kind: 'ground', art: 'cat-cool', size: 4.3, rot: 4, cap: 'vroom vroom', capPos: 'top' },
  { u: 0.78, kind: 'float', art: 'star-blue-polka', size: 2.5, y: 0.26, rot: -10 },

  /* ---- 01 · Great Wall (anchor 0.95) ---- */
  { u: 1.15, kind: 'float', art: 'star-floral', size: 3.0, y: 0.085, rot: -14 },
  { u: 1.80, kind: 'ground', art: 'penguin-pancakes', size: 4.7, rot: -3, cap: 'snack break?', capPos: 'top' },
  { u: 1.90, kind: 'float', art: 'star-sequin', size: 2.6, y: 0.095, rot: 12 },
  /* travel 1→2 */
  { u: 2.07, kind: 'ground', art: 'penguin-scarf', size: 4.5, rot: 4, cap: 'left at the moon!', capPos: 'top' },
  { u: 2.13, kind: 'float', art: 'star-gingham', size: 2.8, y: 0.3, rot: -12 },

  /* ---- 02 · Petra (anchor 2.20) ---- */
  { u: 2.40, kind: 'float', art: 'star-swirl', size: 3.0, y: 0.085, rot: 8 },
  { u: 3.05, kind: 'ground', art: 'cat-side-eye', size: 4.5, rot: 3, cap: 'carved. not built.', capPos: 'right' },
  { u: 3.13, kind: 'float', art: 'star-white-polka', size: 2.5, y: 0.09, rot: -8 },
  /* travel 2→3 */
  { u: 3.33, kind: 'ground', art: 'cat-flex', size: 4.6, rot: -3, cap: 'flex break', capPos: 'top' },
  { u: 3.39, kind: 'float', art: 'star-denim', size: 2.6, y: 0.29, rot: 14 },

  /* ---- 03 · Colosseum (anchor 3.45) ---- */
  { u: 3.65, kind: 'float', art: 'star-gingham', size: 3.0, y: 0.085, rot: -10 },
  { u: 4.30, kind: 'ground', art: 'penguin-cheer', size: 4.8, rot: -4, cap: 'we made it!', capPos: 'top' },
  { u: 4.37, kind: 'float', art: 'star-pink', size: 2.6, y: 0.095, rot: 14 },
  /* travel 3→4 */
  { u: 4.57, kind: 'ground', art: 'penguin-sleeping', size: 4.8, rot: 2, cap: '5 more minutes…', capPos: 'top' },
  { u: 4.63, kind: 'float', art: 'hamster-shocked', size: 3.6, y: 0.27, rot: -8 },

  /* ---- 04 · Chichén Itzá (anchor 4.70) ---- */
  { u: 4.90, kind: 'float', art: 'star-gold', size: 2.9, y: 0.085, rot: 6 },
  { u: 5.55, kind: 'ground', art: 'shrek-side-eye', size: 4.7, rot: 3, cap: 'so… aliens?', capPos: 'right' },
  { u: 5.62, kind: 'float', art: 'star-sequin', size: 2.5, y: 0.10, rot: -12 },
  /* travel 4→5 */
  { u: 5.82, kind: 'ground', art: 'hamster-peace', size: 4.7, rot: -4, cap: 'peace, man', capPos: 'top' },
  { u: 5.88, kind: 'float', art: 'star-bw-polka', size: 2.7, y: 0.3, rot: 10 },

  /* ---- 05 · Machu Picchu (anchor 5.95) ---- */
  { u: 6.15, kind: 'float', art: 'penguin-cloud', size: 4.0, y: 0.13, rot: -6 },
  { u: 6.80, kind: 'ground', art: 'penguin-satchel', size: 4.8, rot: -3, cap: 'i packed snacks!', capPos: 'top' },
  { u: 6.88, kind: 'float', art: 'star-white-polka', size: 2.5, y: 0.09, rot: 10 },
  /* travel 5→6 */
  { u: 7.08, kind: 'ground', art: 'doge-smirk', size: 4.6, rot: 4, cap: 'much road. wow.', capPos: 'top' },
  { u: 7.12, kind: 'float', art: 'penguin-bath', size: 4.2, y: 0.24, rot: 8, cap: 'bubble break?', capPos: 'right' },

  /* ---- 06 · Taj Mahal (anchor 7.20) ---- */
  { u: 7.40, kind: 'float', art: 'star-floral', size: 3.0, y: 0.085, rot: -8 },
  { u: 8.05, kind: 'ground', art: 'kermit-hearts', size: 4.6, rot: 2, cap: 'aww.', capPos: 'top' },
  { u: 8.12, kind: 'float', art: 'star-blue-polka', size: 2.6, y: 0.095, rot: 12 },
  /* travel 6→7 */
  { u: 8.33, kind: 'ground', art: 'cat-blep', size: 4.5, rot: -3, cap: 'almost there!', capPos: 'top' },
  { u: 8.38, kind: 'float', art: 'hamster-thumbs', size: 3.6, y: 0.29, rot: 8 },

  /* ---- 07 · Christ the Redeemer (anchor 8.45) ---- */
  { u: 8.66, kind: 'float', art: 'star-sequin', size: 3.0, y: 0.085, rot: -10 },
  { u: 9.30, kind: 'ground', art: 'penguin-happy', size: 4.8, rot: -4, cap: 'arms wide open!', capPos: 'top' },
  { u: 9.38, kind: 'float', art: 'star-gold', size: 2.6, y: 0.10, rot: 10 },

  /* ---- outro: the road rolls home ---- */
  { u: 9.56, kind: 'float', art: 'star-pink', size: 2.8, y: 0.12, rot: 14 },
  { u: 9.74, kind: 'ground', art: 'penguin-raincoat', size: 4.7, rot: -3, cap: 'home stretch!', capPos: 'top' },
  { u: 9.98, kind: 'float', art: 'penguin-cloud', size: 3.9, y: 0.15, rot: 6 },
  { u: 10.08, kind: 'ground', art: 'cat-cry-thumbs', size: 4.4, rot: 4, cap: "home :')", capPos: 'top' },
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
