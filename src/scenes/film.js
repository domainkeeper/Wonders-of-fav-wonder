import { ScrollTrigger } from '../lib/gsap.js';
import { MOTION } from '../config.js';
import { roadSubtitles, subtitles } from '../data/subtitles.js';
import { buildStickers } from '../data/stickers.js';
import { wonders } from '../data/wonders.js';
import { buildProps, buildRoadSVG, clamp, createGeometry } from './road.js';
import asphaltUrl from '../assets/textures/asphalt-speckle.webp';

/**
 * film.js — the whole continuous opening film.
 *
 * One pinned scene, one scroll progress `p` (0 → 1):
 *
 *   1. opening titles   — each subtitle owns an equal slice of scroll; the moon
 *                         zooms out and drifts right, the titles travel to the
 *                         upper-left and grow, then fade one by one.
 *   2. road entrance    — after the last line, the night road rises gently into
 *                         the frame and settles. The moon holds still.
 *   3. the wonder road  — only now does the moon begin rising; the camera rolls
 *                         along one continuous road past all seven wonders.
 *   4. outro            — the road rolls on toward home; the ending section
 *                         then slides in and the moon settles above it.
 *
 * Everything is a pure function of scroll progress, so scrolling backwards
 * plays the entire film in reverse. Pacing lives in src/config.js.
 */

const smooth = (t) => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};
const easeOutCubic = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const easeInOutCubic = (t) => {
  t = clamp(t, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};
const lerp = (a, b, t) => a + (b - a) * t;

export function initFilm(moon) {
  const section = document.querySelector('#film');
  if (!section) return null;

  const pin = section.querySelector('.film__pin');
  const world = section.querySelector('.film__world');
  const track = section.querySelector('.film__track');
  const roadEl = section.querySelector('.film__road');
  const propsEl = section.querySelector('.film__props');
  const stickersEl = section.querySelector('.film__stickers');
  const wondersEl = section.querySelector('.film__wonders');
  const scooter = section.querySelector('.film__scooter');
  const shadow = section.querySelector('.scooter__shadow');
  const titlesEl = section.querySelector('.film__titles');
  const roadTitlesEl = section.querySelector('.film__road-titles');
  const hud = section.querySelector('.film__hud');
  const hudNum = section.querySelector('[data-hud-num]');
  const hudTotal = section.querySelector('[data-hud-total]');
  const cue = section.querySelector('.film__cue');
  const hillFar = section.querySelector('[data-hill="far"]');
  const hillMid = section.querySelector('[data-hill="mid"]');
  const outro = section.querySelector('.film__outro');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------ */
  /* pacing — derived from config + data (never hard-coded timings)      */
  /* ------------------------------------------------------------------ */
  const S = MOTION.subtitles;
  const J = MOTION.journey;
  const N = subtitles.length;
  const titleSpanVh = N * S.lineVh;
  const tailVh = Math.max(0, S.tailVh);
  const openingVh = titleSpanVh + tailVh;
  const entranceVh = Math.min(Math.max(0, S.roadEntranceVh), tailVh);
  const entranceStartVh = openingVh - entranceVh;

  const stopIds = wonders.map((w) => w.id);
  // on-road subtitle lines per wonder; each line adds its own scroll time
  const stopLines = stopIds.map((id) => {
    const entry = roadSubtitles ? roadSubtitles[id] ?? roadSubtitles.default : null;
    return Array.isArray(entry) ? entry : [];
  });
  const travelVh = Math.max(0, J.travelVh ?? 32);
  const roadLineVh = Math.max(1, J.roadLineVh ?? 40);
  const emptyHoldVh = Math.max(0, J.emptyHoldVh ?? 56);
  // stop length = travel in + hold; the hold is divided equally among the lines
  const stopVh = stopIds.map((id, i) => {
    const lines = stopLines[i];
    const holdVh = lines.length ? lines.length * roadLineVh : emptyHoldVh;
    return travelVh + holdVh;
  });
  const stopTravel = stopVh.map((len) => (len > 0 ? clamp(travelVh / len, 0.02, 0.6) : 0));
  const stopStarts = [];
  let accVh = 0;
  for (const len of stopVh) {
    stopStarts.push(accVh);
    accVh += len;
  }
  const outroStartVh = accVh;
  const journeyVh = accVh + J.outroVh;
  const totalVh = openingVh + journeyVh;
  const fmtLine = (line) => String(line).replace(/\n/g, '<br />');

  // split a subtitle into individual words (<span class="w">) while keeping
  // inline tags like <em> and "\n" line breaks intact; each word then gets
  // its own little slice of the line's scroll time
  const fmtWords = (line) => {
    const tokens = String(line).split(/(<[^>]+>|\n)/g);
    let out = '';
    for (const tok of tokens) {
      if (!tok) continue;
      if (tok === '\n') {
        out += '<br />';
        continue;
      }
      if (tok.startsWith('<')) {
        out += tok;
        continue;
      }
      for (const part of tok.split(/(\s+)/)) {
        if (!part) continue;
        if (/^\s+$/.test(part)) out += ' ';
        else out += `<span class="w">${part}</span>`;
      }
    }
    return out;
  };

  // word-by-word reveal inside one subtitle line:
  //   words start scrolling in one after another over the first WORD_SPREAD
  //   of the line's slice, each taking WORD_FADE to arrive; the line is fully
  //   written for a beat before the container fades it out (from 84%).
  const WORD_SPREAD = 0.46;
  const WORD_FADE = 0.2;
  const makeWord = (el) => ({ el, oc: -1, yc: null });
  function setWord(w, op, y) {
    const oc = Math.round(clamp(op, 0, 1) * 100);
    if (oc !== w.oc) {
      w.el.style.opacity = (oc / 100).toFixed(2);
      w.oc = oc;
    }
    const yc = Math.round(y * 10) / 10;
    if (yc !== w.yc) {
      w.el.style.transform = yc === 0 ? 'none' : `translate3d(0, ${yc.toFixed(1)}px, 0)`;
      w.yc = yc;
    }
  }
  function paintWords(words, local, lineOp) {
    const n = words.length;
    if (!n) return;
    if (local <= 0 || lineOp <= 0) {
      for (let j = 0; j < n; j++) setWord(words[j], 0, 8);
      return;
    }
    for (let j = 0; j < n; j++) {
      const start = n > 1 ? (j / (n - 1)) * WORD_SPREAD : 0;
      const e = smooth(clamp((local - start) / WORD_FADE, 0, 1));
      setWord(words[j], e * lineOp, 9 * (1 - e));
    }
  }

  /* ------------------------------------------------------------------ */
  /* titles — one <p> per line, all timings derived from N               */
  /* ------------------------------------------------------------------ */
  titlesEl.innerHTML = subtitles
    .map((line, i) => `<p class="subtitle" data-line="${i}">${fmtWords(line)}</p>`)
    .join('');
  const titleEls = [...titlesEl.querySelectorAll('.subtitle')];
  const titleWords = titleEls.map((el) => [...el.querySelectorAll('.w')].map(makeWord));

  // on-road subtitles: all lines live in one stacked grid, only the active
  // line is visible; changing the data changes the markup and the pacing
  if (roadTitlesEl) {
    roadTitlesEl.innerHTML = stopLines
      .map((lines, i) =>
        lines
          .map((line, k) => `<p class="road-subtitle" data-stop="${i}" data-line="${k}">${fmtWords(line)}</p>`)
          .join('')
      )
      .join('');
  }
  const roadByStop = stopLines.map((lines, i) => {
    const nodes = roadTitlesEl
      ? [...roadTitlesEl.querySelectorAll(`.road-subtitle[data-stop="${i}"]`)]
      : [];
    return lines.map((_, k) => {
      const el = nodes[k] || null;
      return {
        el,
        words: el ? [...el.querySelectorAll('.w')].map(makeWord) : [],
        oc: -1,
        yc: null,
        vc: null,
      };
    });
  });

  // only write to the DOM when a road subtitle's state actually changes
  function setRoadLine(entry, op, y) {
    if (!entry.el) return;
    const o = op < 0.002 ? 0 : op;
    const oc = Math.round(o * 500);
    if (oc !== entry.oc) {
      entry.el.style.opacity = (oc / 500).toFixed(3);
      entry.oc = oc;
    }
    const yc = Math.round(y);
    if (yc !== entry.yc) {
      entry.el.style.transform = `translate3d(0, ${yc}px, 0)`;
      entry.yc = yc;
    }
    const vc = o > 0 ? 'visible' : 'hidden';
    if (vc !== entry.vc) {
      entry.el.style.visibility = vc;
      entry.vc = vc;
    }
  }
  // alignment flips at a gap between two lines, while both are transparent
  const alignAtU = N > 2 ? 2 / N : 0.5;

  let geo = null;
  let stops = [];
  let sizeKey = '';
  let scooterW = 0;
  let scooterH = 0;
  let hudCurrent = -1;
  let filmP = 0;
  let endP = 0;
  let filmMoon = { cx: 0, cy: 0, d: 300, glow: 1 };
  let outroLeft = 0;

  /* ------------------------------------------------------------------ */
  /* measure: build the road world for the current viewport              */
  /* ------------------------------------------------------------------ */
  function measure() {
    const W = pin.clientWidth;
    const H = pin.clientHeight;
    const key = `${W}x${H}`;
    if (key === sizeKey && geo) return;

    sizeKey = key;
    geo = createGeometry(W, H, { count: wonders.length });

    // 1 · the road ribbon, drawn in midnight asphalt
    roadEl.innerHTML = buildRoadSVG(geo, asphaltUrl, 'rd');

    // 2 · roadside props anchored to the near shoulder
    propsEl.innerHTML = buildProps(geo);

    // 2b · the cute sticker crew scattered between the wonders
    if (stickersEl) stickersEl.innerHTML = buildStickers(geo);

    // 3 · seven wonders, each a photographic plate standing on the far edge
    const plateScale = geo.small ? 0.56 : 1;
    wondersEl.innerHTML = wonders
      .map((w, i) => {
        const plateH = (w.bh / 100) * H * plateScale;
        const plateW = plateH * (w.w / w.h);
        const worldX = geo.wonderX(i);
        // the stop itself sits at cameraHold(i), so x is stop-local
        const plateLeft = W * geo.screenX - plateW / 2;
        const plateTop = geo.roadTopAt(worldX) - plateH + 8;
        return `
        <article class="stop stop--${w.id}" data-index="${i}"
          style="left:${geo.cameraHold(i).toFixed(1)}px;width:${W}px;height:${H}px;--accent:${w.accent}"
          aria-label="${w.name} — ${w.place}">
          <div class="stop__copy">
            <p class="stop__eyebrow" data-reveal data-delay="0.02" style="--rise:22">
              <span class="stop__no">${String(i + 1).padStart(2, '0')}</span>
              <span class="stop__of">/ ${String(wonders.length).padStart(2, '0')}</span>
              <span class="stop__place">${w.place}</span>
            </p>
            <h2 class="stop__name" data-reveal data-delay="0.12" style="--rise:30">${w.name}</h2>
            <p class="stop__line" data-reveal data-delay="0.3" style="--rise:24"><em>${w.line}</em></p>
            ${
              stopLines[i].length
                ? `<div class="stop__subs">${stopLines[i].map((l) => `<p>${fmtLine(l)}</p>`).join('')}</div>`
                : ''
            }
          </div>
          <figure class="wonder flip-card" data-reveal data-delay="0.05" style="--rise:46;left:${plateLeft.toFixed(1)}px;top:${plateTop.toFixed(1)}px;width:${plateW.toFixed(1)}px;height:${plateH.toFixed(1)}px">
            <span class="wonder__glow" aria-hidden="true"></span>
            <div class="flip-card-inner" onclick="this.classList.toggle('flipped')" tabindex="0" role="button" aria-label="Flip ${w.name}" onkeydown="if(event.key==='Enter'||event.key===' '){event.preventDefault();this.click()}">
              <span class="wonder__frame wonder__frame--front">
                <img src="${w.src}" alt="${w.alt}" loading="eager" decoding="async" draggable="false" style="object-position:${w.pos}" />
              </span>
              <span class="wonder__frame wonder__frame--back">
                <img src="${w.flipImg || w.src}" alt="${w.alt}" loading="eager" decoding="async" draggable="false" style="object-position:${w.pos}" />
              </span>
            </div>
          </figure>
        </article>`;
      })
      .join('');

    // cache every animated layer so render() never touches the DOM tree
    stops = [...wondersEl.querySelectorAll('.stop')].map((el) => {
      const layers = [...el.querySelectorAll('[data-reveal]')].map((node) => ({
        el: node,
        delay: clamp(parseFloat(node.dataset.delay || '0'), 0, 1),
        rise: parseFloat(node.style.getPropertyValue('--rise')) || 34,
        plate: node.classList.contains('wonder'),
      }));
      return { el, layers, accent: el.style.getPropertyValue('--accent') };
    });

    // 4 · closing lines at the far end of the road
    outro.style.left = `${(geo.cameraOutroEnd + W * 0.12).toFixed(1)}px`;
    outro.style.width = `${Math.min(W * 0.52, 760).toFixed(1)}px`;

    // road subtitles: if the viewport shrank into the mobile layout mid-session,
    // the grid stack still lives in the stage layer, nothing to reposition

    // 5 · scooter sizing (CSS keeps it responsive; JS reads the result)
    scooterW = geo.scooterW;
    scooterH = geo.scooterH;
    scooter.style.width = `${scooterW}px`;
    scooter.style.height = `${scooterH}px`;
    shadow.style.width = `${scooterW * 0.66}px`;

    track.style.width = `${geo.trackW}px`;
    track.style.height = `${H}px`;

    section._geo = geo;
    section._config = {
      totalVh,
      openingVh,
      titleSpanVh,
      entranceStartVh,
      entranceVh,
      journeyVh,
      outroStartVh,
      stopVh,
      stopStarts,
      stopLines: stopLines.map((l) => l.length),
      roadLineVh,
      subtitleCount: N,
    };
  }

  /* ------------------------------------------------------------------ */
  /* scooter: planted on the tarmac under the camera's world position    */
  /* ------------------------------------------------------------------ */
  function placeScooter(camera) {
    if (!geo) return;
    const worldX = geo.sx + camera;
    const contactX = worldX + (0.82 - 0.5) * scooterW;
    const ground = geo.groundAt(contactX);
    const slope = (geo.slopeAt(contactX) * 180) / Math.PI;

    // long, slow wavelengths only: wheel-tick-sized steps in camera position
    // must never turn into a visible vibration (the old short wavelengths
    // made the scooter buzz on fast scrolls)
    const bounce = Math.sin(camera / 150) * 0.9 + Math.sin(camera / 64 + 1.3) * 0.3;
    const lean = clamp(slope * 0.85, -7.5, 7.5) + Math.sin(camera / 190) * 0.35;

    scooter.style.transform = `translate3d(${(worldX - scooterW / 2).toFixed(2)}px, ${(
      ground -
      scooterH +
      bounce -
      Math.max(2, geo.baseHalf * 0.06)
    ).toFixed(2)}px,0) rotate(${lean.toFixed(2)}deg)`;

    const shadowX = worldX + 0.16 * scooterW;
    shadow.style.transform = `translate3d(${shadowX.toFixed(2)}px, ${(ground + 1).toFixed(
      2
    )}px,0) translate(-50%,-50%) scaleX(${(1 - bounce * 0.022).toFixed(3)}) scaleY(${(1 + bounce * 0.03).toFixed(3)})`;
  }

  /* ------------------------------------------------------------------ */
  /* moon state as a pure function of film progress                      */
  /* ------------------------------------------------------------------ */
  function moonStateFor(p) {
    const { W, H } = geo;
    const M = MOTION.moon;
    const scrollVh = p * totalVh;

    // on phones keep the moon within the viewport instead of letting the
    // clamped desktop sizes overflow the narrow frame
    const openEndD = Math.min(
      clamp(H * M.openEndDiameterVh, M.openEndDiameterMin, M.openEndDiameterMax),
      W * (geo.small ? 0.9 : 1.4)
    );
    const journeyD = geo.small
      ? clamp(W * 0.34, 112, 150)
      : clamp(W * M.journeyDiameterFactor, M.journeyDiameterMin, M.journeyDiameterMax);

    // opening: extreme close-up → recognisable moon drifting right.
    // Interpolate the diameter geometrically (equal zoom ratio per unit of
    // scroll) so the enormous start still resolves smoothly into the disc
    // instead of staying huge for 90% of the opening.
    const zoomU = smooth(clamp(scrollVh / openingVh / M.openMoonProgress, 0, 1));
    const openD0 = M.openDiameterFactor * Math.max(W, H);
    const openD = openD0 * Math.pow(openEndD / openD0, zoomU);
    const openCx = lerp(M.openCenterStart[0] * W, M.openCenterEnd[0] * W, zoomU);
    const openCy = lerp(M.openCenterStart[1] * H, M.openCenterEnd[1] * H, zoomU);
    // crisp screen-space surface detail for the extreme close-up; gone well
    // before the moon has zoomed out to its recognisable size
    const detail = 1 - smooth(clamp(scrollVh / (openingVh * 0.2), 0, 1));

    // journey: only after the road entrance is complete does the moon rise
    const riseU = smooth(clamp((scrollVh - openingVh) / (journeyVh * J.moonRise), 0, 1));
    return {
      cx: lerp(openCx, M.journeyCenterEnd[0] * W, riseU),
      cy: lerp(openCy, M.journeyCenterEnd[1] * H, riseU),
      d: lerp(openD, journeyD, riseU),
      glow: lerp(1, 0.95, riseU),
      detail,
    };
  }

  function applyMoon() {
    if (!geo || !moon) return;
    const M = MOTION.moon;
    const { W, H } = geo;
    if (reduced) {
      moon.apply({
        cx: M.endingCenter[0] * W,
        cy: M.endingCenter[1] * H,
        d: clamp(W * 0.17, 170, 250),
        glow: 1,
        detail: 0,
        alpha: 1,
      });
      return;
    }
    filmMoon = moonStateFor(filmP);
    const target = {
      cx: M.endingCenter[0] * W,
      cy: M.endingCenter[1] * H,
      d: clamp(W * M.endingDiameterFactor, M.endingDiameterMin, M.endingDiameterMax),
      glow: 1,
    };
    // endP: 0 = ending top at viewport bottom, ~0.52 = settled above the
    // heading, beyond ~0.8 = the moon has set so the scrapbook stays clear
    const t = smooth(clamp(endP / 0.52, 0, 1));
    const set = smooth(clamp((endP - 0.56) / 0.26, 0, 1));
    moon.apply({
      cx: lerp(filmMoon.cx, target.cx, t) + set * W * 0.035,
      cy: lerp(filmMoon.cy, target.cy, t) - set * H * 0.055,
      d: lerp(filmMoon.d, target.d, t) * (1 - set * 0.12),
      glow: lerp(filmMoon.glow, target.glow, t),
      detail: lerp(filmMoon.detail || 0, 0, t),
      alpha: 1 - set,
    });
  }

  /* ------------------------------------------------------------------ */
  /* render: film progress → titles, moon, entrance, camera, wonders     */
  /* ------------------------------------------------------------------ */
  function render(progress) {
    if (!geo) return;
    const p = clamp(progress, 0, 1);
    const { W, H } = geo;
    const scrollVh = p * totalVh;

    /* ---------------- 1 · opening titles ---------------- */
    const titleScroll = clamp(scrollVh, 0, titleSpanVh);
    const titleU = titleSpanVh > 0 ? titleScroll / titleSpanVh : 1;
    const shift = easeInOutCubic(clamp(titleU / 0.36, 0, 1));

    titlesEl.style.left = `${(50 - 43 * shift).toFixed(3)}%`;
    titlesEl.style.top = `${(50 - 29 * shift).toFixed(3)}%`;
    titlesEl.style.transform = `translate3d(${(-50 * (1 - shift)).toFixed(3)}%, ${(-50 * (1 - shift)).toFixed(3)}%, 0)`;
    const baseSize = clamp(H * 0.033, 20, 31);
    const growSize = clamp(W * 0.0375, 28, 56);
    titlesEl.style.fontSize = `${lerp(baseSize, growSize, shift).toFixed(2)}px`;
    titlesEl.style.textAlign = titleU >= alignAtU ? 'left' : 'center';

    const pos = titleU * N; // virtual line index, 0 → N
    for (let i = 0; i < titleEls.length; i++) {
      const local = pos - i;
      const present = local >= 0 && local <= 1;
      // the last 16% of a line's slice fades the whole line away
      const outE = 1 - smooth(clamp((local - 0.84) / 0.16, 0, 1));
      const yIn = i === 0 ? 1 : smooth(clamp(local / 0.12, 0, 1));
      const op = present ? outE : 0;
      const y = (i === 0 ? 0 : 16 * (1 - yIn)) - 10 * (1 - outE);
      const el = titleEls[i];
      el.style.opacity = op.toFixed(3);
      el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      el.style.visibility = op < 0.002 ? 'hidden' : 'visible';

      // every word of the line arrives in its own little moment; the first
      // line is already complete at rest (scroll 0), so it only fades out
      const words = titleWords[i];
      if (i === 0) {
        if (words.length) for (let j = 0; j < words.length; j++) setWord(words[j], 1, 0);
      } else {
        paintWords(words, local, 1);
      }
    }
    const titlesFade = 1 - smooth(clamp((scrollVh - titleSpanVh * 0.94) / (titleSpanVh * 0.08), 0, 1));
    titlesEl.style.opacity = titlesFade.toFixed(3);
    titlesEl.style.visibility = titlesFade < 0.002 ? 'hidden' : 'visible';

    // dim veil over the extreme close-up so the first title reads clearly
    const veil = 1 - smooth(clamp(scrollVh / openingVh / 0.5, 0, 1));
    section.style.setProperty('--veil-op', (veil * 0.8).toFixed(3));

    /* ---------------- 2 · road entrance ---------------- */
    const entU = entranceVh > 0 ? clamp((scrollVh - entranceStartVh) / entranceVh, 0, 1) : scrollVh >= openingVh ? 1 : 0;
    const entE = easeInOutCubic(entU);
    world.style.setProperty('--enter-y', ((1 - entE) * H * 0.52).toFixed(1));
    world.style.setProperty('--world-op', clamp(entU * 2.6, 0, 1).toFixed(3));

    /* ---------------- 3 · journey camera ---------------- */
    const jVh = clamp(scrollVh - openingVh, 0, journeyVh);
    const driftPx = W * J.holdDriftVw;
    const localU = stopVh.map(() => 0);
    let camera = 0;
    let inOutro = false;
    let outroU = 0;

    if (jVh >= outroStartVh && journeyVh > outroStartVh) {
      inOutro = true;
      localU.fill(1);
      outroU = clamp((jVh - outroStartVh) / J.outroVh, 0, 1);
      const lastHoldEnd = geo.cameraHold(wonders.length - 1) + driftPx;
      camera = lastHoldEnd + (geo.cameraOutroEnd - lastHoldEnd) * easeInOutCubic(clamp(outroU / 0.72, 0, 1));
    } else {
      for (let i = 0; i < stopVh.length; i++) {
        const start = stopStarts[i];
        const len = stopVh[i];
        if (jVh >= start + len) {
          localU[i] = 1;
          continue;
        }
        if (jVh < start) continue;
        const u = clamp((jVh - start) / len, 0, 1);
        localU[i] = u;
        const tf = stopTravel[i];
        const holdX = geo.cameraHold(i);
        const prevEnd = i === 0 ? 0 : geo.cameraHold(i - 1) + driftPx;
        if (u < tf) {
          camera = prevEnd + (holdX - prevEnd) * easeInOutCubic(u / tf);
        } else {
          camera = holdX + driftPx * smooth((u - tf) / (1 - tf));
        }
        break;
      }
    }

    track.style.transform = `translate3d(${-camera.toFixed(2)}px,0,0)`;

    // slow parallax hills (layered outside the track)
    if (hillFar) hillFar.style.setProperty('--par', `${(-camera * 0.028).toFixed(1)}px`);
    if (hillMid) hillMid.style.setProperty('--par', `${(-camera * 0.052).toFixed(1)}px`);

    placeScooter(camera);

    /* ---------------- wonders: entrance, reveal, exit ---------------- */
    const revealWin = 0.2;
    for (let i = 0; i < stops.length; i++) {
      const stop = stops[i];
      const u = localU[i];
      const tf = stopTravel[i];
      const holdPhase = 1 - tf;
      const fadeIn = smooth(clamp(u / (tf * 0.85), 0, 1));
      const fadeOut = 1 - smooth(clamp((u - (1 - tf * 0.34)) / (tf * 0.34), 0, 1));
      const stopOp = u <= 0 ? 0 : fadeIn * fadeOut;
      stop.el.style.opacity = stopOp.toFixed(3);

      for (const layer of stop.layers) {
        const start = tf + layer.delay * Math.max(0, holdPhase - revealWin - 0.08);
        const e = smooth(clamp((u - start) / revealWin, 0, 1));
        layer.el.style.setProperty('--op', e.toFixed(3));
        layer.el.style.setProperty('--eyv', ((1 - e) * layer.rise).toFixed(1));
        if (layer.plate) layer.el.style.setProperty('--esc', (1 + (1 - e) * 0.028).toFixed(4));
      }

      /* on-road subtitles: the hold is split equally between this wonder's
         lines. Each line gets a long slice: its words arrive one at a time,
         then the whole line holds (everything else stays still) before it
         fades out just ahead of the next line. */
      const entries = roadByStop[i];
      if (entries.length) {
        const LINE_LEAD = 0.1;
        const LINE_END = 0.97;
        const slice = (LINE_END - LINE_LEAD) / entries.length;
        const hv = (u - tf) / holdPhase;
        const pos = u > tf && u < 1 ? (hv - LINE_LEAD) / slice : -10;
        for (let k = 0; k < entries.length; k++) {
          const entry = entries[k];
          const local = pos - k;
          const active = local > 0 && local < 1;
          const inE = active ? smooth(clamp(local / 0.12, 0, 1)) : 0;
          const outE = active ? 1 - smooth(clamp((local - 0.84) / 0.16, 0, 1)) : 0;
          const y = 12 * (1 - inE) - 8 * (1 - outE);
          // the container is just the positioning frame; words own the opacity
          setRoadLine(entry, active ? 1 : 0, y);
          paintWords(entry.words, local, outE);
        }
      }
    }

    /* ---------------- 4 · outro ---------------- */
    const outroE = inOutro ? smooth(clamp((outroU - 0.1) / 0.34, 0, 1)) : 0;
    outro.style.setProperty('--outro-op', outroE.toFixed(3));
    outro.style.setProperty('--outro-y', ((1 - outroE) * 34).toFixed(1));

    /* ---------------- HUD + cue ---------------- */
    hud.style.opacity = (
      smooth(clamp((entU - 0.3) / 0.6, 0, 1)) *
      (1 - smooth(clamp((outroU - 0.62) / 0.3, 0, 1)) * 0.88)
    ).toFixed(3);

    if (jVh > 0) {
      let current = 0;
      for (let i = 0; i < stopVh.length; i++) {
        if (jVh >= stopStarts[i] + stopVh[i] * stopTravel[i] * 0.45) current = i;
      }
      if (current !== hudCurrent) {
        hudCurrent = current;
        if (hudNum) hudNum.textContent = String(current + 1).padStart(2, '0');
      }
    }

    if (cue) {
      const cueOp = 1 - smooth(clamp(scrollVh / (S.lineVh * 0.32), 0, 1));
      cue.style.opacity = cueOp.toFixed(3);
      cue.style.visibility = cueOp < 0.002 ? 'hidden' : 'visible';
    }
  }

  /* ------------------------------------------------------------------ */
  /* reduced motion: static titles + a sideways-scrollable road strip    */
  /* ------------------------------------------------------------------ */
  if (reduced) {
    section.classList.add('is-reduced');
    document.documentElement.style.setProperty('--film-scroll', '0svh');
    measure();

    // titles are plain readable blocks
    titleEls.forEach((el) => {
      el.style.opacity = '1';
      el.style.visibility = 'visible';
      el.style.transform = 'none';
      el.style.position = 'relative';
    });
    titlesEl.style.opacity = '1';
    titlesEl.style.visibility = 'visible';
    titlesEl.style.left = '';
    titlesEl.style.top = '';
    titlesEl.style.transform = '';
    titlesEl.style.fontSize = '';
    titlesEl.style.textAlign = '';

    // everything in the road world is fully revealed
    world.style.setProperty('--enter-y', '0');
    world.style.setProperty('--world-op', '1');
    resetRevealLayers();
    if (hudNum) hudNum.textContent = String(wonders.length).padStart(2, '0');
    if (hudTotal) hudTotal.textContent = `/ ${String(wonders.length).padStart(2, '0')}`;
    hud.style.opacity = '1';
    if (cue) cue.style.display = 'none';
    section.style.setProperty('--veil-op', '0');

    placeScooter(0);
    applyMoon();
    requestAnimationFrame(() => {
      world.scrollLeft = 0;
    });
    return { render, measure, applyMoon, getGeometry: () => geo, config: { totalVh, openingVh, journeyVh } };
  }

  function resetRevealLayers() {
    for (const stop of stops) {
      stop.el.style.opacity = '1';
      for (const layer of stop.layers) {
        layer.el.style.setProperty('--op', '1');
        layer.el.style.setProperty('--eyv', '0');
        if (layer.plate) layer.el.style.setProperty('--esc', '1');
      }
    }
    outro.style.setProperty('--outro-op', '1');
    outro.style.setProperty('--outro-y', '0');
  }

  /* ------------------------------------------------------------------ */
  /* the pinned film + the ending hand-off                               */
  /* ------------------------------------------------------------------ */
  section.style.setProperty('--film-scroll', `${totalVh}svh`);
  if (hudTotal) hudTotal.textContent = `/ ${String(wonders.length).padStart(2, '0')}`;

  measure();

  ScrollTrigger.create({
    trigger: section,
    start: 'top top',
    end: 'bottom bottom',
    invalidateOnRefresh: true,
    onUpdate: (self) => {
      filmP = self.progress;
      render(filmP);
      applyMoon();
    },
    onRefresh: (self) => {
      measure();
      filmP = self.progress;
      render(filmP);
      applyMoon();
    },
  });

  // as the ending rises into view, the moon settles above its top-right corner
  const ending = document.querySelector('.ending');
  if (ending) {
    ScrollTrigger.create({
      trigger: ending,
      start: 'top bottom',
      end: 'top -60%',
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        endP = self.progress;
        applyMoon();
      },
      onRefresh: (self) => {
        endP = self.progress;
        applyMoon();
      },
    });
  }

  render(0);
  applyMoon();

  return {
    render,
    measure,
    applyMoon,
    getGeometry: () => geo,
    config: {
      totalVh,
      openingVh,
      journeyVh,
      stopVh,
      stopStarts,
      stopLines: stopLines.map((l) => l.length),
      subtitles: N,
    },
  };
}