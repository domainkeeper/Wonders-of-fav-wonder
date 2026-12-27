# Friendship Showcase Website: Research and Plan

Checked 27 December 2026. Links come from search results or fetched pages. I did not open every page or run any component, and inspiration notes rely on published write-ups. Try each demo on your phone before adopting it.

**Legend:** 🟢 Ready to use · 🟡 Needs modification · 🔴 Custom

## 1. Project overview

A static, scroll-driven gift site in four scenes: intro, moon transformation, three-wonder road, scrapbook ending.

- **The one memorable thing:** the page shrinking into the moon, which then follows you down the road. Keep everything else quieter.
- **Suggested palette:** paper grey `#E9E8E4`, ink `#24252B`, moon `#FFF4D6`, one accent colour per wonder.
- **Suggested type:** Fraunces for headings, Caveat for handwritten notes, a system sans for body text.

## 2. Website inspiration

| Site | What stands out | Borrow | Recreate with your stack? |
|---|---|---|---|
| [Ponpon Mania](https://ponpon-mania.com/) | 2D illustration feels physical (OGL, GSAP, Lenis) | Chapters as album tracks, objects with weight | Layout and scroll yes, physics is extra work |
| [Santioni Spirits](https://santionispirits.com/) | Comic panels, ink plus one spot colour | Hand-lettered captions; press-and-hold for one special reveal | Yes |
| [IVRESS](https://brand.ivress.co.jp/) | Scenes flow into each other and loop | End by bringing back the opening moon | The idea yes, the WebGPU visuals no |
| [Why Zero](https://why.zero.university/) | Sections unlock as you progress | A small "1 of 3 wonders" marker | Yes (skip the 3D) |
| [Aimee's Papercraft World](https://aimees-papercraft-world.com/) | A character follows a path through a hand-drawn world | The notebook-paper journey feeling | With flat SVG layers yes; the original uses R3F |
| [Codrops SVG map journey](https://tympanus.net/codrops/2026/05/21/creating-scroll-driven-svg-map-animations-with-gsap/) | Path draws while the camera follows | **Your road** | Yes, tutorial with demo code |

## 3. Recommended tech stack

| Package | Verdict | Why |
|---|---|---|
| `react`, Vite, plain CSS | Keep | Enough for this |
| `gsap` + `@gsap/react` | Required | ScrollTrigger, SplitText, DrawSVG, MotionPath. [All plugins are free](https://gsap.com/pricing/) under GSAP's [own licence](https://gsap.com/community/standard-license/) (free, but not MIT) |
| [`lenis`](https://github.com/darkroomengineering/lenis) | Required for the smooth feel | Use `lenis`, not the deprecated `@studio-freight/lenis` |
| `lottie-react` | Optional | Only if you pick Lottie butterflies or sparkles |
| Motion | Skip for now | Add only if a chosen component imports it |
| Tailwind | Skip | Take the JS + CSS variants of React Bits |
| React Three Fiber | Skip | Nothing here needs real 3D; CSS perspective covers flips |

### Lenis + GSAP sync (set up once, at app level)

```js
lenis.on('scroll', ScrollTrigger.update)
const tick = (t) => lenis.raf(t * 1000)   // GSAP gives seconds, Lenis wants ms
gsap.ticker.add(tick)
gsap.ticker.lagSmoothing(0)
// cleanup: gsap.ticker.remove(tick); lenis.destroy()
```

Also import `lenis/dist/lenis.css`. Keep `autoRaf` off so there is only one animation loop. You don't need `scrollerProxy` when Lenis scrolls the normal window.

## 4. Reusable animation components

All work with React. GSAP demos are plain JavaScript, so wrap them in `useGSAP()`.

| Need | Resource | What it does | Status | Install |
|---|---|---|---|---|
| Smooth scroll | [Lenis](https://github.com/darkroomengineering/lenis) (`lenis/react` available) | Smooths native scroll | 🟢 | `lenis` |
| Horizontal section | [GreenSock containerAnimation pen](https://codepen.io/GreenSock/pen/dymJaXg) | Pinned sideways travel with inner triggers | 🟡 | `gsap` |
| Pinning patterns | [GSAP scroll demo collection](https://codepen.io/collection/bNPYOw) | Pinned and fading titles, layered pins | 🟡 | `gsap` |
| Text reveal on scroll | [React Bits Scroll Reveal](https://reactbits.dev/text-animations/scroll-reveal) | Words, letters or lines, scrubbed or once | 🟢 | Check the page |
| More text effects | [React Bits text list](https://reactbits.dev/c/text-animations) | Split, Blur, Shiny, Stroke (draws letters) | 🟢 | Varies |
| Flip / tilt photo | [React Bits Tilted Card](https://reactbits.dev/components/tilted-card) | Tilt, glare, back side, touch support | 🟢 | No extra deps per [changelog](https://reactbits.dev/get-started/changelog) |
| Mask image reveal | [Codrops SVG mask transitions](https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/) | Blind and grid reveals | 🟡 | `gsap` |
| Parallax / image grid | [Codrops sticky grid](https://tympanus.net/codrops/2026/03/02/sticky-grid-scroll-building-a-scroll-driven-animated-grid/) | Layered scroll movement | 🟡 | `gsap`, `lenis` |
| Road drawing + traveller | [Codrops SVG map](https://tympanus.net/codrops/2026/05/21/creating-scroll-driven-svg-map-animations-with-gsap/), [DrawSVG](https://gsap.com/docs/v3/Plugins/DrawSVGPlugin.md), [MotionPath](https://gsap.com/docs/v3/Plugins/MotionPathPlugin.md) | Draws a path and moves along it | 🟡 | `gsap` |
| Stickers | [React Bits Sticker Peel](https://reactbits.dev/animations/sticker-peel) | Peel, drag and throw your own image | 🟢 | No extra deps per changelog |
| Polaroid pile | [React Bits Stack](https://reactbits.dev/c/components) | Drag or flick through cards | 🟡 add Polaroid frame | Check the page |
| Gallery (alternative) | [React Bits components](https://reactbits.dev/c/components) (Masonry, Folder) | Memory grid or opening folder | 🟡 | Varies |
| Page/gallery transitions | [Codrops Flip gallery](https://tympanus.net/codrops/2026/07/30/building-an-infinite-gsap-scroll-gallery-with-parallax-and-flip-transitions/) | Photo expands to full screen | 🟡 optional | `gsap` |
| Sparkle text | [Magic UI Sparkles Text](https://magicui.design/docs/components/sparkles-text) | Twinkling stars around words | 🟡 | Tailwind setup |
| Marker highlight | [Magic UI Highlighter](https://magicui.design/docs/components/highlighter) | Hand-drawn marker stroke | 🟡 | Tailwind setup |
| Hover depth | [Aceternity 3D Card](https://ui.aceternity.com/components/3d-card-effect) | Layered perspective | 🟡 optional | Tailwind, `motion` |

[React Bits is MIT + Commons Clause](https://reactbits.dev/get-started/introduction): fine for your site, but don't resell the components. Treat the Magic UI and Aceternity entries as optional, because Tailwind isn't worth adding for one effect.

### Still custom 🔴

| Animation | Why |
|---|---|
| Background shrinks into a sphere and flies top-right | It is your signature moment |
| Sphere turns into a glowing moon | Easy in CSS: radial gradient, layered `box-shadow`, crater image fading in |
| Heading moves up and pins while subtitles change | Simple timeline, specific to your text |
| Layout of the road and three wonder panels | Your art direction |
| Floating clouds and hearts | A few CSS keyframes; no library needed |

## 5. Animation implementation strategy

**Scenes 1 + 2: one pinned section, one scrubbed timeline**

1. Hold the intro, then animate `clip-path: inset(...)` into `circle(...)` on a full-screen layer.
2. Scale and translate that layer to the top-right using transforms.
3. Cross-fade in the moon glow and craters. You don't need MorphSVG.
4. Reveal the heading with SplitText, move it up, then swap subtitles in the same timeline.

Animate a pre-blurred glow's `opacity` rather than animating `box-shadow` or `filter`.

**Scene 3: one horizontal track**

- Pin the viewport and tween the track's `x` to `-(trackWidth - viewportWidth)`, with `ease: "none"` and `scrub`.
- Trigger each wonder's reveals with `containerAnimation`. [Pinning and snapping don't work on those inner triggers](https://gsap.com/community/forums/topic/31259-horizontal-scroll-pinning-scrub/).
- Layer back to front: sky, far clouds, back text, road, photos, front stickers. Move each at a slightly different speed.
- Keep wonder content in a data array, so adding wonders 4 to 7 means adding entries.
- Flip on a scroll trigger, with tap as a replay. Hover doesn't exist on phones.

**Scene 4:** normal vertical scroll after the pin ends. Use light `once` reveals, then bring the moon back for the final message.

## 6. Visual asset resources

| Source | Use for | Licence note |
|---|---|---|
| [Open Doodles](https://www.opendoodles.com/) | Hand-drawn people | CC0 |
| [Doodle Icons](https://community-en.eagle.cool/resource/doodle-icons-khushmeen) (listing page) | Hearts, stars, arrows | Listed as CC0; confirm at the download |
| [dddoodle](https://www.uwarp.design/dddoodle) | Scribbles, stars | CC BY, so credit it |
| [SVG Repo](https://www.svgrepo.com) | Clouds, butterflies | Varies per collection; check each |
| [LottieFiles](https://lottiefiles.com/animations) | Animated sparkles, butterflies | [Free files: Lottie Simple License](https://help.lottiefiles.com/animation-licensing-basics-), commercial use OK, credit optional |
| [fffuel nnnoise](https://fffuel.co/nnnoise/) | Grain texture (export once as a small tile) | See [licence](https://fffuel.co/license/) |
| [fffuel](https://fffuel.co) | Gradients, blobs, scribbles | Same licence page |
| [Google Fonts](https://fonts.google.com) | Fraunces, Caveat | Open licences (mostly OFL); check each family |

Pinterest stickers usually have unclear ownership. That is a small risk for a private gift, but it grows if the site is public or in your portfolio.

## 7. Suggested folder structure

```
src/
  assets/{wonders,memories,stickers,textures}/
  components/
    reactbits/      # copied components, edited as little as possible
    Moon.jsx  Sticker.jsx  Polaroid.jsx
  scenes/
    MoonIntro/      # scenes 1 + 2 (they share one timeline)
    Journey/        # Journey.jsx, Road.jsx, WonderPanel.jsx
    Ending/
  data/             # wonders.js, memories.js (all text and image paths)
  lib/              # gsap.js (plugin registration), useLenis.js
  styles/           # tokens.css, global.css
```

Each scene owns its CSS and its `useGSAP` call with a `scope` ref.

## 8. Performance and mobile considerations

**Smoothness**

- Animate mainly `transform` and `opacity`. Use `clip-path` only for the moon moment.
- Don't store scroll progress in React state; let GSAP write to the DOM.
- Limit visible floating decorations to about 10 to 15 on mobile.

**Scroll conflicts**

- No CSS `scroll-behavior: smooth` or CSS scroll snap alongside Lenis.
- Pin an inner element, not the component's root.
- Create ScrollTriggers in page order.
- Test dragging on Stack and Sticker Peel: they can steal swipes on touch screens.

**Mobile**

- The horizontal journey still uses vertical swiping. Make each panel one screen wide with a stacked layout.
- Leave Lenis touch syncing off (the default) so phones keep native momentum.
- Size scenes with `100svh`.
- Use `gsap.matchMedia()` for separate mobile values, and for `prefers-reduced-motion`: replace pins and travel with a plain vertical layout.

**Resizing**

- Write distances as functions and set `invalidateOnRefresh: true`.
- Call `ScrollTrigger.refresh()` after fonts and layout-changing images load.
- Set `ScrollTrigger.config({ ignoreMobileResize: true })` to reduce address-bar jumps.
- `useGSAP()` handles cleanup, including under React StrictMode.

**Images**

- Export WebP or AVIF, about 1600 px on the long side, ideally under 250 KB.
- Set `width` and `height`.
- Lazy-load Scene 4. Preload the three wonder photos before the journey, since lazy loading can lag in sideways tracks.

**Privacy:** a deployed link is public to anyone who has it. A `noindex` tag discourages search listing but is not access control.

## 9. Recommended development order

1. Write the text and pick rough photos (placeholders are fine).
2. Set up Vite, GSAP and the Lenis sync.
3. Build all four scenes as static layouts, mobile first.
4. Horizontal journey with plain boxes. Test on a real phone now.
5. Moon timeline (the hardest custom part).
6. Road path and wonder reveals.
7. Drop in React Bits components one at a time.
8. Scrapbook ending.
9. Decorations and grain, last.
10. Reduced motion, image compression, device testing, deploy.

## 10. Final recommendations

- Start with three dependencies: `gsap`, `@gsap/react`, `lenis`.
- Spend your custom effort on the moon; reuse everything else.
- One decorative style (all doodles, or all glossy stickers) will look more deliberate than a mix.
- Your friend's own details (inside jokes, real dates) will matter more than extra effects.

### Top 10 resources

1. [GreenSock horizontal containerAnimation pen](https://codepen.io/GreenSock/pen/dymJaXg)
2. [Lenis README](https://github.com/darkroomengineering/lenis)
3. [GSAP React guide (`useGSAP`)](https://gsap.com/resources/React)
4. [Codrops SVG map journey](https://tympanus.net/codrops/2026/05/21/creating-scroll-driven-svg-map-animations-with-gsap/)
5. [React Bits Scroll Reveal](https://reactbits.dev/text-animations/scroll-reveal)
6. [React Bits Tilted Card](https://reactbits.dev/components/tilted-card)
7. [React Bits Sticker Peel](https://reactbits.dev/animations/sticker-peel)
8. [Codrops SVG mask transitions](https://tympanus.net/codrops/2026/03/11/svg-mask-transitions-on-scroll-with-gsap-and-scrolltrigger/)
9. [GSAP scroll demo collection](https://codepen.io/collection/bNPYOw)
10. [Open Doodles](https://www.opendoodles.com/)
