# Wonders-of-fav-wonder

A dark, cinematic one-scroll **comparative** film: an enormous moon zooms out behind a
scroll-driven title sequence, a moonlit road rises into view, and a scooter rides one
long, continuous side-view road past seven wonders — each one shown next to **what it
means in our lives** — before handing off to the scrapbook ending. A crew of little
sticker friends (penguins, cats, hamsters, stars…) hangs out along the road with
handwritten speech bubbles.

## Run

```bash
npm install
npm run dev     # http://localhost:5173
npm run build   # production build in dist/
```

## Edit the film

- **Subtitle lines** — `src/data/subtitles.js`.
  - `subtitles`: the opening title sequence. Every line gets an equal share of scroll
    automatically and reveals **word by word**, so adding or removing lines changes
    the opening length and all timings with no code edits.
  - `roadSubtitles`: placeholder comparative lines for each wonder (keyed by wonder
    id, 3 per monument). Each line plays in turn while that wonder is on screen, one
    word at a time, with everything else holding still. Every line adds its own
    scroll time to that stop automatically — add a fourth line and the stop (and the
    whole film) simply gets longer.
  - All copy is placeholder: replace it with your own comparative text.
- **Stickers** — `src/data/stickers.js`. Placements are in road-world units `u`;
  each entry can be `ground` (stands on the near shoulder) or `float`, with an
  optional handwritten `cap` + `capPos` (`top` / `right` / `left` / `bottom`).
  Add, move or rewrite them freely — positions are re-measured on refresh.
- **Pacing, moon path, road layout** — `src/config.js` (`MOTION`).
- **The seven wonders** (order, names, captions, images) — `src/data/wonders.js`.
- **Film controller** — `src/scenes/film.js` (scroll → moon, word-by-word titles,
  road entrance, camera, reveals, outro, ending hand-off). Road and props are
  generated in `src/scenes/road.js`; the moon transform lives in `src/scenes/moon.js`.
- **Styling** — `src/styles/base.css` (tokens + shared pieces), `film.css` (film and
  responsive/reduced-motion fallback), `ending.css` (scrapbook ending, dark restyle).
- `prefers-reduced-motion` gets a static opening with all titles visible, followed by
  a sideways-scrollable road strip with the road lines printed inside each stop.

## Image credits

- `src/assets/wonders/machu-picchu.webp` — photo of Machu Picchu, Perú (2015-07-30)
  by **Diego Delso**, via Wikimedia Commons, licensed
  [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Resized/cropped.
- `src/assets/moon.webp` (and the close-up `src/assets/textures/moon-close.webp`)
  are derived from *FullMoon2010.jpg* by **Gregory H. Revera**, via Wikimedia
  Commons, licensed
  [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Re-graded and
  cropped; the close-up adds generated micro-detail.
- Other wonder plates, the scooter, stickers and textures are the project's
  original assets under `src/assets/` (sticker packs from `photos/`).
