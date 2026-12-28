/**
 * subtitles.js — every subtitle in the film, in one place.
 *
 * This is a comparative project: each wonder is shown next to what it means
 * in our own life. The road lines below are placeholders written in that
 * spirit — replace them with your real copy.
 *
 * 1. `subtitles` — the opening title sequence.
 *    Each string is one subtitle (use "\n" for a deliberate line break).
 *    Every line automatically receives the same scroll interval
 *    (MOTION.subtitles.lineVh), and adding lines makes the opening longer —
 *    no animation timings to touch. Words inside a line reveal one by one.
 *
 * 2. `roadSubtitles` — the subtitles that appear while riding the road,
 *    keyed by wonder id (see src/data/wonders.js: greatwall, petra, colosseum,
 *    chichen, machu, taj, rio) and `.default` as a fallback for new ids.
 *    Each wonder holds an array of lines; they play one after another while
 *    that wonder is on screen, one word at a time. Each line adds its own
 *    scroll time automatically (MOTION.journey.roadLineVh), so adding a fourth
 *    line to a monument makes that stop — and the whole film — longer with no
 *    other edits. An empty array is fine too: the wonder still gets a short hold.
 *
 * Plain text is safest; inline <em>…</em> is allowed for emphasis.
 * All lines below are placeholders — replace them with your own.
 */
export const subtitles = [
  'Before the maps were drawn,\nwe borrowed the moon.',
  'It hung over a dark road\nthat had not happened yet.',
  'Seven wonders waited there —\nstone, shadow, and a little light.',
  'We only had a scooter,\nand all the time in the world.',
  "We didn't come to collect them.\nWe came to ask what they know.",
  'Each one is a mirror\nheld up to our own lives.',
  'If you listen closely,\nyou might hear what it means in you.',
];

export const roadSubtitles = {
  greatwall: [
    'A wall that hugs the mountains —\nnot to trap, but to keep close.',
    'Brick by brick, hand by hand:\nbig things are built slowly.',
    'What it means in us:\nwe protect what we love.',
  ],
  petra: [
    'Carved into rose-red rock,\ninvisible until you look closer.',
    'What looks impossible from outside\nis only patience, chiselled.',
    'What it means in us:\nbeauty can grow inside the hardest places.',
  ],
  colosseum: [
    'It once held a hundred thousand voices;\nnow it holds the wind.',
    'Even broken, it still stands tall —\nruins are not the end.',
    "What it means in us:\nwhat's left after the noise is who we are.",
  ],
  chichen: [
    'Count the steps — the sky\nwas their calendar.',
    'They watched the stars to know\nwhen to plant, when to rest.',
    'What it means in us:\npay attention to the seasons of your life.',
  ],
  machu: [
    'Built on a ridge above the clouds,\nstone cradled by mountains.',
    "They didn't flatten the land;\nthey listened to it.",
    'What it means in us:\nbelonging is built with the land, not on it.',
  ],
  taj: [
    'A tear that became marble;\ngrief that became a garden.',
    'It changes colour from dawn to dusk,\nas if it were still breathing.',
    'What it means in us:\nlove is the longest thing we build.',
  ],
  rio: [
    'Arms open over the whole city,\nfor everyone and no one.',
    "It doesn't choose who it welcomes;\nthe mountain just opens wide.",
    'What it means in us:\nmake room for people, always.',
  ],
  default: [
    'A wonder, seen from the road.',
  ],
};
