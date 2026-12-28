/**
 * road.js — builds the moonlit road from maths, not a flat rectangle.
 *
 * Side view only: the road runs horizontally across the world and rolls up and
 * down with gentle elevation changes (no horizontal bends). One continuous
 * ribbon follows a smooth centre line across the full track; roadbed, asphalt
 * texture, edge lines, centre dashes, tyre wear, cracks and puddles are all
 * generated from the same equations so everything stays aligned at any size.
 */

import { MOTION } from '../config.js';

export function clamp(v, a, b) {
  return Math.min(b, Math.max(a, v));
}

export function createGeometry(W, H, { count = 7 } = {}) {
  const small = W < 900;
  const { leadVw, spacingVw, screenX } = MOTION.road;
  const drift = MOTION.journey.holdDriftVw ?? 0.035;
  const outroTravel = MOTION.journey.outroTravelVw ?? 0.72;

  // world anchor of wonder i (left edge of its frame is derived from this)
  const cameraHold = (i) => W * (leadVw + i * spacingVw);
  const holdEnd = (i) => cameraHold(i) + W * drift;
  const wonderX = (i) => cameraHold(i) + W * screenX;
  const cameraStart = 0;
  const cameraOutroEnd = holdEnd(count - 1) + W * outroTravel;

  const x = {
    W,
    H,
    small,
    count,
    drift,
    leadVw,
    spacingVw,
    screenX,
    cameraStart,
    cameraHold,
    holdEnd,
    wonderX,
    cameraOutroEnd,
    trackW: Math.ceil(cameraOutroEnd + W * 1.16),
    sx: W * (small ? 0.27 : 0.36), // scooter's fixed spot on screen
    roadY: H * (small ? 0.75 : 0.79),
    baseHalf: clamp(W * 0.05, 22, 66),
    scooterW: small ? clamp(W * 0.27, 98, 150) : clamp(W * 0.155, 150, 248),
  };
  x.trackVw = x.trackW / W;
  x.scooterH = x.scooterW * (533 / 556);

  // gentle vertical roll of the road's centre line (px)
  x.centerY = (px) =>
    x.roadY +
    H * 0.046 * Math.sin(px / (W * 0.62) + 0.55) +
    H * 0.027 * Math.sin(px / (W * 0.33) + 2.15) +
    H * 0.011 * Math.sin(px / (W * 0.18) + 0.9);

  // apparent half-width of the road (far = slimmer, near = a touch wider)
  x.halfAt = (px) =>
    x.baseHalf *
    (1 + 0.2 * Math.sin(px / (W * 0.47) + 1.15) + 0.08 * Math.sin(px / (W * 0.22) + 0.4));

  // where the scooter's wheels touch (the lower lane)
  x.groundAt = (px) => x.centerY(px) + x.halfAt(px) * 0.38;

  x.slopeAt = (px) => {
    const d = Math.max(8, W * 0.012);
    return Math.atan2(x.centerY(px + d) - x.centerY(px - d), 2 * d);
  };

  // top edge of the tarmac — landmarks stand on this line
  x.roadTopAt = (px) => x.centerY(px) - x.halfAt(px);

  return x;
}

function ribbon(x, top, bottom, step = 14) {
  const pts = [];
  const total = x.trackW;
  for (let px = 0; px < total; px += step) pts.push([px, top(px)]);
  pts.push([total, top(total)]);
  const back = [];
  for (let px = total; px > 0; px -= step) back.push([px, bottom(px)]);
  back.push([0, bottom(0)]);
  const all = pts.concat(back);
  return 'M' + all.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join('L') + 'Z';
}

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function centerDashes(x) {
  const w = x.trackW;
  const len = clamp(x.baseHalf * 0.95, 34, 58);
  const gap = len * 0.82;
  const th = Math.max(3.4, x.baseHalf * 0.115);
  let d = '';
  for (let px = 26; px < w - len; px += len + gap) {
    const steps = 4;
    const top = [];
    const bottom = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const sx = px + len * t;
      const cy = x.centerY(sx);
      const k = 0.8 + 0.25 * (x.halfAt(sx) / x.baseHalf);
      top.push([sx, cy - th * k * 0.5]);
      bottom.push([sx, cy + th * k * 0.5]);
    }
    d +=
      'M' +
      top.map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`).join('L') +
      'L' +
      bottom
        .reverse()
        .map(([a, b]) => `${a.toFixed(1)},${b.toFixed(1)}`)
        .join('L') +
      'Z';
  }
  return d;
}

/**
 * Complete <svg> markup for the road ribbon. `gid` keeps SVG ids unique if
 * more than one road is ever rendered on the page.
 */
export function buildRoadSVG(x, asphaltUrl, gid = 'rd') {
  const { W, H, trackW } = x;

  const under = ribbon(
    x,
    (px) => x.centerY(px) - x.halfAt(px) - 9,
    (px) => x.centerY(px) + x.halfAt(px) + 13
  );
  const outer = ribbon(
    x,
    (px) => x.centerY(px) - x.halfAt(px),
    (px) => x.centerY(px) + x.halfAt(px)
  );

  // tyre polish tracks, slightly darker than the asphalt
  const wear = [-0.24, 0.24]
    .map((lane) =>
      ribbon(
        x,
        (px) => x.centerY(px) + x.halfAt(px) * (lane - 0.085),
        (px) => x.centerY(px) + x.halfAt(px) * (lane + 0.085)
      )
    )
    .join('');

  // painted edge lines
  const edge = [-1, 1]
    .map((side) => {
      const edgeY = (px) => x.centerY(px) + side * (x.halfAt(px) - Math.max(3.5, x.halfAt(px) * 0.15));
      const th = (px) => Math.max(2.6, x.halfAt(px) * 0.075);
      return side < 0
        ? ribbon(x, (px) => edgeY(px) - th(px), edgeY)
        : ribbon(x, edgeY, (px) => edgeY(px) + th(px));
    })
    .join('');

  // inner shading along the top lip so the asphalt feels thick
  const topLip = ribbon(
    x,
    (px) => x.centerY(px) - x.halfAt(px),
    (px) => x.centerY(px) - x.halfAt(px) + Math.max(3, x.halfAt(px) * 0.07)
  );

  // shoulder glow + gravel line along the far edge
  const gravel = ribbon(
    x,
    (px) => x.centerY(px) - x.halfAt(px) - 7,
    (px) => x.centerY(px) - x.halfAt(px) - 1
  );

  // small tar patches + cracks, deterministic so the road never flickers on resize
  const rnd = seeded(20261227);
  let patches = '';
  let cracks = '';
  for (let i = 0; i < 30; i++) {
    const px = W * 0.12 + rnd() * (trackW - W * 0.24);
    const cy = x.centerY(px);
    const hw = x.halfAt(px);
    const off = (rnd() - 0.5) * 1.1 * hw;
    const rx = 22 + rnd() * 46;
    const ry = 3 + rnd() * 4;
    const ang = (x.slopeAt(px) * 180) / Math.PI;
    patches += `<ellipse cx="${(px + rx * 0.4).toFixed(1)}" cy="${(cy + off).toFixed(1)}" rx="${rx.toFixed(1)}" ry="${ry.toFixed(1)}" transform="rotate(${ang.toFixed(1)} ${px.toFixed(1)} ${(cy + off).toFixed(1)})" fill="${
      rnd() > 0.42 ? '#070a16' : '#4a5578'
    }" opacity="${(0.16 + rnd() * 0.2).toFixed(2)}"/>`;
  }
  for (let i = 0; i < 34; i++) {
    const px = W * 0.1 + rnd() * (trackW - W * 0.2);
    const cy = x.centerY(px);
    const hw = x.halfAt(px);
    let off = (rnd() - 0.5) * 1.2 * hw;
    let cx = px;
    let d = `M${cx.toFixed(1)},${(cy + off).toFixed(1)}`;
    const segs = 3 + Math.floor(rnd() * 3);
    for (let s = 0; s < segs; s++) {
      cx += (rnd() - 0.5) * 34;
      off += (rnd() - 0.5) * 12;
      off = clamp(off, -hw * 0.82, hw * 0.82);
      d += `L${cx.toFixed(1)},${(cy + off).toFixed(1)}`;
    }
    cracks += `<path d="${d}" fill="none" stroke="#05070f" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" opacity="${(0.3 + rnd() * 0.25).toFixed(2)}"/>`;
  }

  // cold rain puddles catching the moon, one every screen-width or so
  let puddles = '';
  for (let u = 0.55; u < x.trackVw - 0.15; u += 0.92) {
    const px = u * W;
    const cy = x.centerY(px) + x.halfAt(px) * (0.18 + 0.28 * Math.abs(Math.sin(u * 2.1)));
    const rx = clamp(x.baseHalf * (0.36 + 0.12 * Math.abs(Math.cos(u * 1.7))), 14, 36);
    puddles += `<ellipse cx="${px.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${rx.toFixed(1)}" ry="${(rx * 0.22).toFixed(1)}" fill="url(#${gid}-puddle)" opacity=".62"/>`;
    puddles += `<ellipse cx="${(px - rx * 0.12).toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(rx * 0.45).toFixed(1)}" ry="${(rx * 0.09).toFixed(1)}" fill="#e9f0ff" opacity=".3"/>`;
  }

  return `
<svg class="road-svg" viewBox="0 0 ${trackW} ${H}" width="${trackW}" height="${H}" role="presentation" focusable="false">
  <defs>
    <linearGradient id="${gid}-depth" gradientUnits="userSpaceOnUse" x1="0" y1="${(H * 0.56).toFixed(0)}" x2="0" y2="${(H * 0.96).toFixed(0)}">
      <stop offset="0" stop-color="#dfe8ff" stop-opacity=".18"/>
      <stop offset=".3" stop-color="#aebbe8" stop-opacity=".04"/>
      <stop offset=".62" stop-color="#03050c" stop-opacity=".18"/>
      <stop offset="1" stop-color="#02030a" stop-opacity=".72"/>
    </linearGradient>
    <linearGradient id="${gid}-line" gradientUnits="userSpaceOnUse" x1="0" y1="${(H * 0.6).toFixed(0)}" x2="0" y2="${(H * 0.95).toFixed(0)}">
      <stop offset="0" stop-color="#ffeec9"/>
      <stop offset="1" stop-color="#b8c6ec"/>
    </linearGradient>
    <radialGradient id="${gid}-puddle">
      <stop offset="0" stop-color="#dbe7ff" stop-opacity=".85"/>
      <stop offset=".58" stop-color="#9db5f2" stop-opacity=".35"/>
      <stop offset="1" stop-color="#6d84cf" stop-opacity="0"/>
    </radialGradient>
    <pattern id="${gid}-asphalt-a" width="190" height="190" patternUnits="userSpaceOnUse" patternTransform="rotate(8)">
      <image href="${asphaltUrl}" width="190" height="190" preserveAspectRatio="none"/>
    </pattern>
    <pattern id="${gid}-asphalt-b" width="300" height="300" patternUnits="userSpaceOnUse" patternTransform="rotate(-21)">
      <image href="${asphaltUrl}" width="300" height="300" preserveAspectRatio="none"/>
    </pattern>
    <pattern id="${gid}-asphalt-c" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform="rotate(34)">
      <image href="${asphaltUrl}" width="96" height="96" preserveAspectRatio="none"/>
    </pattern>
    <filter id="${gid}-drop" x="-2%" y="-30%" width="104%" height="180%">
      <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#01030b" flood-opacity=".7"/>
    </filter>
    <filter id="${gid}-blur" x="-10%" y="-100%" width="120%" height="300%">
      <feGaussianBlur stdDeviation="2.2"/>
    </filter>
    <filter id="${gid}-soft" x="-10%" y="-100%" width="120%" height="300%">
      <feGaussianBlur stdDeviation="2.8"/>
    </filter>
    <clipPath id="${gid}-clip"><path d="${outer}"/></clipPath>
  </defs>

  <!-- cold moon-glow shoulder + roadbed shadow -->
  <path d="${gravel}" fill="url(#${gid}-line)" opacity=".15"/>
  <g filter="url(#${gid}-drop)">
    <path d="${under}" fill="#070a16"/>
    <path d="${under}" fill="none" stroke="#9fb2e0" stroke-opacity=".16" stroke-width="1.4"/>
  </g>

  <!-- asphalt body -->
  <path d="${outer}" fill="#252d47"/>

  <g clip-path="url(#${gid}-clip)">
    <!-- layered aggregate textures: three scales give depth and kill visible tiling -->
    <rect x="0" y="0" width="${trackW}" height="${H}" fill="url(#${gid}-asphalt-a)" opacity=".9"/>
    <rect x="0" y="0" width="${trackW}" height="${H}" fill="url(#${gid}-asphalt-b)" opacity=".62"/>
    <rect x="0" y="0" width="${trackW}" height="${H}" fill="url(#${gid}-asphalt-c)" opacity=".35"/>
    <rect x="0" y="0" width="${trackW}" height="${H}" fill="#0a0f22" opacity=".42"/>

    <!-- far = moonlit, near = darker, plus a cool sheen along the top lip -->
    <rect x="0" y="0" width="${trackW}" height="${H}" fill="url(#${gid}-depth)"/>
    <path d="${topLip}" fill="#cfe0ff" opacity=".26"/>

    <!-- tyre wear and grain shadows -->
    <g filter="url(#${gid}-soft)" opacity=".6">
      <path d="${wear}" fill="#03050c" opacity=".5"/>
    </g>

    <!-- patched asphalt, cracks and puddles -->
    ${patches}
    ${cracks}
    ${puddles}

    <!-- painted markings -->
    <g filter="url(#${gid}-blur)" opacity=".4">
      <path d="${edge}" fill="#05070f"/>
    </g>
    <path d="${edge}" fill="url(#${gid}-line)" opacity=".9"/>
    <path d="${centerDashes(x)}" fill="url(#${gid}-line)" opacity=".9"/>

    <!-- age: a few faint scuffs over the paint -->
    <path d="${outer}" fill="none" stroke="#03050c" stroke-opacity=".45" stroke-width="6"/>
  </g>
</svg>`;
}

/* ------------------------------------------------------------------ */
/* Roadside props — drawn once, positioned along the road shoulder     */
/* ------------------------------------------------------------------ */

const PROP_ART = {
  sign: `
    <svg viewBox="0 0 180 220" aria-hidden="true">
      <ellipse cx="90" cy="208" rx="46" ry="7" fill="#02040c" opacity=".55"/>
      <rect x="84" y="56" width="10" height="152" rx="4" fill="#3a2c3f"/>
      <rect x="84" y="56" width="4" height="152" rx="2" fill="#7f6b7c" opacity=".6"/>
      <g transform="rotate(-2 90 46)">
        <path d="M14 22h132l22 24-22 24H14Z" fill="#d9d2c2" stroke="#171b32" stroke-width="3.5" stroke-linejoin="round"/>
        <text x="82" y="52" text-anchor="middle" font-family="'Caveat Variable', cursive" font-size="27" font-weight="700" fill="#252a47">wonder road</text>
        <path d="M132 46h20m0 0-7-6m7 6-7 6" fill="none" stroke="#f08a6a" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </svg>`,
  exit: `
    <svg viewBox="0 0 190 232" aria-hidden="true">
      <ellipse cx="95" cy="220" rx="50" ry="7" fill="#02040c" opacity=".55"/>
      <rect x="88" y="64" width="11" height="158" rx="4" fill="#3a2c3f"/>
      <rect x="88" y="64" width="4" height="158" rx="2" fill="#7f6b7c" opacity=".6"/>
      <g transform="rotate(2 95 52)">
        <rect x="10" y="16" width="164" height="72" rx="16" fill="#d9d2c2" stroke="#171b32" stroke-width="3.5"/>
        <text x="92" y="47" text-anchor="middle" font-family="'Caveat Variable', cursive" font-size="26" font-weight="700" fill="#252a47">next stop: home</text>
        <path d="M108 62c4-6 12-6 16 0 4-6 12-6 16 0 3 5-2 11-16 19-14-8-19-14-16-19Z" fill="#f08a6a"/>
      </g>
    </svg>`,
  milestone: `
    <svg viewBox="0 0 110 150" aria-hidden="true">
      <ellipse cx="55" cy="140" rx="30" ry="5" fill="#02040c" opacity=".55"/>
      <path d="M30 44c0-18 12-28 25-28s25 10 25 28v84H30Z" fill="#cfc9bb" stroke="#1b203a" stroke-width="3.5"/>
      <path d="M30 44c0-18 12-28 25-28s25 10 25 28" fill="#5b7fb4" opacity=".55"/>
      <circle cx="55" cy="46" r="19" fill="#1f6f86" opacity=".95"/>
      <text x="55" y="53" text-anchor="middle" font-family="'Fraunces Variable', serif" font-size="17" font-weight="800" fill="#eaf1ff">__LABEL__</text>
      <path d="M44 84h22M44 96h16" stroke="#1b203a" stroke-width="3" stroke-linecap="round" opacity=".5"/>
    </svg>`,
  lamp: `
    <svg viewBox="0 0 130 250" aria-hidden="true">
      <ellipse cx="60" cy="238" rx="34" ry="6" fill="#02040c" opacity=".55"/>
      <rect x="56" y="86" width="8" height="150" rx="3" fill="#151a30"/>
      <rect x="56" y="86" width="3" height="150" rx="1.5" fill="#8094c8" opacity=".4"/>
      <path d="M60 88C60 50 70 28 92 20" fill="none" stroke="#151a30" stroke-width="7" stroke-linecap="round"/>
      <path d="M60 88C60 50 70 28 92 20" fill="none" stroke="#8094c8" stroke-width="2" stroke-linecap="round" opacity=".35"/>
      <circle cx="94" cy="30" r="30" fill="#ffd28a" opacity=".04"/>
      <circle cx="94" cy="30" r="19" fill="#ffd28a" opacity=".07"/>
      <path d="M84 24h20l6 16H78Z" fill="#ffe2a8"/>
      <path d="M84 24h20l6 16H78Z" fill="none" stroke="#3a2c3f" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M80 40h28v5H80Z" fill="#151a30"/>
      <circle cx="94" cy="31" r="4" fill="#fff6dd"/>
    </svg>`,
  mushrooms: `
    <svg viewBox="0 0 140 130" aria-hidden="true">
      <ellipse cx="70" cy="122" rx="52" ry="6" fill="#02040c" opacity=".5"/>
      <path d="M30 122c-2-16 2-28 10-32 8 4 12 16 10 32Z" fill="#c9c4d8"/>
      <path d="M20 96c2-16 14-26 20-26s18 10 20 26c-10 6-30 6-40 0Z" fill="#b06a8d"/>
      <circle cx="32" cy="84" r="3" fill="#f1edf7"/><circle cx="44" cy="90" r="2.4" fill="#f1edf7"/>
      <path d="M76 122c-4-30 0-54 14-62 14 8 18 32 14 62Z" fill="#c9c4d8"/>
      <path d="M56 74c4-26 20-42 34-42s30 16 34 42c-16 10-52 10-68 0Z" fill="#8b5aa0"/>
      <path d="M70 52c6-10 32-10 40 0-10 8-30 8-40 0Z" fill="#d7a6dd" opacity=".45"/>
      <circle cx="80" cy="62" r="4" fill="#f1edf7"/><circle cx="98" cy="52" r="4.6" fill="#f1edf7"/><circle cx="112" cy="66" r="3.4" fill="#f1edf7"/>
    </svg>`,
  daisies: `
    <svg viewBox="0 0 130 140" aria-hidden="true">
      <ellipse cx="65" cy="132" rx="44" ry="5" fill="#02040c" opacity=".45"/>
      <g fill="none" stroke="#3f6b6a" stroke-width="4" stroke-linecap="round">
        <path d="M46 132c0-28 2-46 10-62"/><path d="M72 132c0-24-2-40-8-52"/><path d="M92 132c2-22 6-36 14-46"/>
      </g>
      <path d="M52 108c-14-2-20-10-22-20 12 2 20 8 22 20Z" fill="#4b7d78"/>
      <path d="M82 112c14-2 22-10 24-20-12 2-22 8-24 20Z" fill="#4b7d78"/>
      <g fill="#e6ecff">
        <g transform="translate(58 62)"><circle r="7" fill="#ffd27a"/><circle cx="0" cy="-11" r="6"/><circle cx="11" cy="-3" r="6"/><circle cx="7" cy="9" r="6"/><circle cx="-7" cy="9" r="6"/><circle cx="-11" cy="-3" r="6"/></g>
        <g transform="translate(64 78) scale(.72)"><circle r="7" fill="#ffd27a"/><circle cx="0" cy="-11" r="6"/><circle cx="11" cy="-3" r="6"/><circle cx="7" cy="9" r="6"/><circle cx="-7" cy="9" r="6"/><circle cx="-11" cy="-3" r="6"/></g>
        <g transform="translate(105 84) scale(.82)"><circle r="7" fill="#ffd27a"/><circle cx="0" cy="-11" r="6"/><circle cx="11" cy="-3" r="6"/><circle cx="7" cy="9" r="6"/><circle cx="-7" cy="9" r="6"/><circle cx="-11" cy="-3" r="6"/></g>
      </g>
      <g transform="translate(28 96) scale(.62)" fill="#e6ecff">
        <circle r="7" fill="#ffd27a"/><circle cx="0" cy="-11" r="6"/><circle cx="11" cy="-3" r="6"/><circle cx="7" cy="9" r="6"/><circle cx="-7" cy="9" r="6"/><circle cx="-11" cy="-3" r="6"/>
      </g>
    </svg>`,
  cypress: `
    <svg viewBox="0 0 100 200" aria-hidden="true">
      <ellipse cx="50" cy="190" rx="30" ry="6" fill="#02040c" opacity=".55"/>
      <rect x="45" y="150" width="10" height="40" rx="4" fill="#2a2236"/>
      <path d="M50 8c16 28 30 62 30 98 0 30-12 50-30 62-18-12-30-32-30-62 0-36 14-70 30-98Z" fill="#173e46"/>
      <path d="M50 8c10 28 18 62 18 98 0 30-8 50-18 62-10-12-18-32-18-62 0-36 8-70 18-98Z" fill="#23565b" opacity=".9"/>
      <path d="M50 30c5 24 9 52 9 80M50 70c-6 4-10 10-12 18M50 104c5 4 9 10 11 18" fill="none" stroke="#0f2c36" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      <path d="M39 22c-4 20-8 44-8 68" fill="none" stroke="#8fc7cf" stroke-width="2" stroke-linecap="round" opacity=".22"/>
    </svg>`,
};

export function buildProps(x) {
  const { W } = x;
  const totalVw = x.trackVw;
  const props = [];
  const occupied = [];

  // milestone before each wonder: one of seven
  for (let i = 0; i < x.count; i++) {
    const u = x.wonderX(i) / W - 0.27;
    if (u > 0.2 && u < totalVw - 0.3) {
      props.push({ u, type: 'milestone', size: 'sm', label: `${i + 1}/7` });
      occupied.push(u);
    }
  }
  props.push({ u: 0.17, type: 'sign', size: 'sign' });
  occupied.push(0.17);
  const exitU = x.cameraOutroEnd / W + 0.42;
  props.push({ u: exitU, type: 'exit', size: 'sign' });
  occupied.push(exitU);

  // life along the road
  const cycle = ['cypress', 'daisies', 'lamp', 'mushrooms', 'cypress', 'daisies', 'mushrooms', 'lamp'];
  let k = 0;
  for (let u = 0.38; u < totalVw - 0.22; u += 0.235) {
    if (occupied.some((o) => Math.abs(o - u) < 0.085)) continue;
    const type = cycle[k % cycle.length];
    k++;
    const size = type === 'cypress' ? (k % 3 === 0 ? 'lg' : k % 2 ? 'md' : 'sm') : type === 'mushrooms' ? (k % 2 ? 'md' : 'lg') : 'md';
    props.push({ u, type, size });
  }

  let html = '';
  for (const p of props) {
    const px = p.u * W;
    const py = x.centerY(px) + x.halfAt(px) * 1.08 + 6;
    const art = PROP_ART[p.type].replace('__LABEL__', p.label || '');
    html += `<div class="prop prop--${p.type} prop--${p.size}" style="left:${px.toFixed(1)}px;top:${py.toFixed(1)}px" data-u="${p.u}"><div class="prop__art">${art}</div></div>`;
  }
  return html;
}
