/**
 * config.js — the one place to tune the cinematic pacing.
 *
 * All scroll lengths are in viewport heights (vh). 100 = one full screen.
 *
 * SUBTITLES ARE AUTOMATIC:
 *   titles length  = subtitles.length * lineVh
 *   opening length = titles length + tailVh
 * The road rises over the last `roadEntranceVh` of the opening (never longer
 * than tailVh), and the journey only begins once that entrance has finished.
 * Add or remove lines in src/data/subtitles.js — everything recalculates.
 */
export const MOTION = {
  /* 01 · opening title sequence + road entrance */
  subtitles: {
    lineVh: 96, // equal scroll distance for every opening title line
    tailVh: 170, // breathing room after the last line — the road rises here
    roadEntranceVh: 170, // clamped to tailVh; the road completes its entrance
  },

  /* 02 · the moonlit road with seven wonders */
  journey: {
    // Every wonder's segment is derived from its road subtitles in
    // src/data/subtitles.js:  travelVh + roadSubtitles[wonder id].length * roadLineVh
    travelVh: 55, // scroll distance gliding from one wonder to the next
    roadLineVh: 80, // equal scroll distance for every on-road subtitle line
    emptyHoldVh: 80, // hold time for a wonder if it has no road subtitles
    outroVh: 110,
    // tiny camera drift while a wonder is held on screen (fraction of vw)
    holdDriftVw: 0.012,
    // how far the camera rolls past the final wonder during the outro
    outroTravelVw: 0.72,
    // fraction of the journey over which the moon rises to its high position
    moonRise: 0.045,
  },

  /* 03 · the single moon (sizes are factors / clamps of the viewport) */
  moon: {
    openDiameterFactor: 19.5, // × max(W, H) — 10× the previous opening close-up (surface fills the screen)
    openEndDiameterVh: 0.52, // × H, clamped — still a major object at opening end
    openEndDiameterMin: 320,
    openEndDiameterMax: 560,
    openCenterStart: [0.5, 0.5],
    openCenterEnd: [0.7, 0.45],
    journeyCenterEnd: [0.85, 0.135],
    journeyDiameterFactor: 0.14, // × W, clamped — never a tiny decorative dot
    journeyDiameterMin: 152,
    journeyDiameterMax: 238,
    endingCenter: [0.855, 0.17],
    endingDiameterFactor: 0.138,
    endingDiameterMin: 146,
    endingDiameterMax: 230,
    openMoonProgress: 0.72, // first 72% of the opening is the zoom-out
  },

  /* 04 · road world layout */
  road: {
    leadVw: 0.95, // camera position of the first wonder, in vw
    spacingVw: 1.25, // distance between wonder anchors
    screenX: 0.585, // where a held wonder sits across the viewport
  },
};

