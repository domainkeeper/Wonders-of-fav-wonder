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
  'Mmmm, okay...',
  "Let's set the lighting first!",
  'The moooon...',
  "Is beautiful, isn't it??",
  'Like I said, I love worldbuilding.',
  "And what's better<br />than wonders of the world?",
  'Nothing, except...',
  'Wonders of my fav wonder!',
  "Here's the road — let's go!",
];

export const roadSubtitles = {
  greatwall: [
    'A great monument, but not greater than you and me',
    'The very first time we talked because of that physics question — the greatest thing',
    'So that is the first wonder out of 7',
  ],
  petra: [
    'Petra is so pretty, just like you',
    'The second wonder is your smile',
    'And your pretty face ;)',
  ],
  colosseum: [
    'Like Colosseum had many stories..',
    'You too have so many funny stories and that is a wonder',
    'So the third wonder is you while talking :)'
  ],
  chichen: [
    'Legendary pyramid , Legendary you ',
    'You asking me to become BFF on snapchat',
    'Another Legendary Moment!!'
    ],
  machu: [
    'Yea the city of clouds',
    'But I hate cloud :(',
    ],
    rio: [
      'Bhagwan ki moorti!!',
      "Bhagwan ka shukriya ki mai tera dost hu 😭",
      'Bhagwan pe bharosa rakho sab theek ho jaega',
    ],
    taj: [
      'Ok The Wonder of love',
      'Sensitive topic , let us skip this'
      ],
  default: [
    'A wonder, seen from the road.',
  ],
};
