/**
 * sky.js — the twinkling half of the night sky.
 *
 * The static star sheets live in CSS (.sky__stars); this fills
 * `.sky__twinkles` with a deterministic scatter of individual stars, each on
 * its own little pulse (size, colour, duration, offset), plus a handful of
 * four-point sparkles. Because the sky sits inside the pinned film stage the
 * whole constellation keeps glittering for the entire journey.
 */
export function initSky() {
  const holder = document.querySelector('.sky__twinkles');
  if (!holder || holder.childElementCount) return;

  // tiny deterministic PRNG (mulberry32) — same sky on every visit
  let seed = 0x5eed1e;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const COLORS = ['#ffffff', '#e4ecff', '#fff1d6', '#dfe8ff', '#ffe9c9', '#f6e7ff'];
  const COUNT = 72;
  const parts = [];

  for (let i = 0; i < COUNT; i++) {
    const x = rnd() * 100;
    const y = rnd() * 88;
    // keep the band that sits behind the road a little sparser
    if (y > 60 && rnd() < 0.7) continue;

    const sparkle = rnd() < 0.28;
    const size = sparkle ? 6 + rnd() * 9 : 1.4 + rnd() * 2.4;
    const dur = 2.2 + rnd() * 4.4;
    const delay = -(rnd() * 6.6);
    const color = COLORS[Math.floor(rnd() * COLORS.length)];
    const cls = sparkle ? 'sky__twinkle sky__twinkle--sparkle' : 'sky__twinkle';
    parts.push(
      `<span class="${cls}" style="--x:${x.toFixed(2)}%;--y:${y.toFixed(2)}%;--s:${size.toFixed(1)}px;--dur:${dur.toFixed(2)}s;--delay:${delay.toFixed(2)}s;--c:${color}"></span>`
    );
  }

  holder.innerHTML = parts.join('');
}
