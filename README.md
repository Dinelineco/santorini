# Santorini by Georgios

Marketing site for Santorini by Georgios — Greek restaurant inside The Gale
South Beach, 1690 Collins Avenue, Miami Beach.

*The Aegean, three steps from the Atlantic.*

Built to the anatomy of the **LuxDin** Framer template (luxdin.framer.website),
reskinned as elevated Mediterranean rather than generic fine-dining.

## Stack

- **Vite** (multi-page, no framework)
- **GSAP + ScrollTrigger** for reveals, the accordions and the marquee
- **sharp** for the image pipeline
- **Playwright** for the QA scripts
- Native scrolling — no smooth-scroll library

## Pages

| Page | File |
|---|---|
| Home | `index.html` |
| Menu | `menu.html` |
| Drinks | `drinks.html` |
| Experiences & set menus | `experiences.html` |
| Gallery | `gallery.html` |
| Private events | `events.html` |
| Reserve | `reserve.html` |

## Develop

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

`?static` on any URL disables all motion (used for QA captures).
`?nav` opens the fold-out menu on load.

## Brand

The existing site is a stock SpotHopper template and the logo is a cartoon
blue-domed church. Neither was carried over. What was kept is the *essence* —
Aegean blue, Cycladic white, Greek warmth — re-expressed as a typographic
identity.

| Name | Hex | Token | Role |
|---|---|---|---|
| Aegean Blue | `#125A8A` | `--sea`, `--ink` | Everything blue: body text, headings, bands, footer, fold-out nav, primary buttons, small labels |
| Santorini White | `#FAF8F2` | `--shell` | Main background |
| Sunwashed Stone | `#E8E0D1` | `--stone` | Secondary backgrounds |
| Mediterranean Gold | `#D6A72C` | `--gold` | Small highlights, icons, details |
| Lemon Blossom | `#F3D86A` | `--lemon` | Accents on the blue grounds |

Deep Caldera `#163B56` was removed at the client's request and its work
absorbed by Aegean Blue. `--paper` (`#FFFFFF`) sits above the canvas for cards;
`--sea-2` and `--stone-2` are one-step variants; `--sea-d` (`#0E4870`) is
Aegean Blue darkened — **not a brand colour**, it exists because with a single
blue there is nothing for a hover or a pressed state to move toward.

**What removing Deep Caldera cost, and how it was absorbed.** Aegean Blue on
Santorini White is 6.9:1 where Deep Caldera was 11:1 — still comfortably AA,
but with less headroom beneath it. So every secondary step needed more alpha
to stay legible (`--ink-45` went from 0.72 to 0.84), which compresses the
tonal ramp; hierarchy now leans on size, weight and tracking rather than
lightness. The photo scrims are Aegean Blue too, and being lighter they needed
roughly +0.12 alpha across the board to hold white text over whitewash.

If long-form copy ever reads too saturated, `--ink: #0E4870` is a one-line
swap that takes body text to 9.1:1 while keeping the same hue.

**How the roles divide, and why.** Neither yellow can be text on Santorini
White — Mediterranean Gold lands at 2.1:1 and Lemon Blossom at 1.3:1, so both
fail even the large-text threshold. That is not a limitation of the palette but
the point of it: the brief scopes them to *highlights, icons and details*. So

- **Mediterranean Gold** is decorative only — eyebrow rules, the accordion
  glyph, tag borders, list markers, the text-link underline, selection.
- **Lemon Blossom** reads as text solely on the Aegean Blue grounds, where it
  clears AA at 5.2:1 — footer headings, band eyebrows, headline highlights.

Two places the brief was overridden on accessibility grounds: the focus ring is
Aegean Blue rather than gold (gold is 2.1:1, under the 3:1 minimum for non-text
indicators), and hairline rules are an Aegean Blue alpha rather than solid
Sunwashed Stone, which at 1.25:1 against the canvas would be invisible.

One inversion worth knowing: the hero's primary button is a white plate with an
Aegean Blue label, because the hero scrim is Aegean Blue and a blue button
vanishes into it. It hovers to Lemon Blossom, 5.2:1 with the label.

Every text colour on every page passes WCAG AA — verified, not assumed, by
`node contrast.mjs`. Re-run it after any palette edit.

**Type.** Both free, both from Google Fonts.

- **Cormorant Garamond** — display. Chosen partly because it carries a Greek
  subset, so section eyebrows are set in real Greek (ΜΕΖΕΔΕΣ, ΚΥΡΙΑ ΠΙΑΤΑ)
  rather than transliterated.
- **Jost** — body and UI.

**Wordmark.** Typographic, set in the page — `SANTORINI` in Cormorant with wide
tracking over `BY GEORGIOS` in Jost. No image asset, so it stays sharp at any
size and recolours for dark sections.

**The arch.** The Cycladic dome is the recurring motif — it frames the story
image, every accordion image and every frame in the horizontal strip, and it is
the favicon. Set once as `--arch` in `:root`.

## Motion

The site is built to feel like a place rather than a page. The pieces that do
that work, all in `src/main.js`:

- **Cinematic hero.** Three atmospheric frames crossfade on a ~8s cycle, each
  drifting from `scale(1.06)` to `scale(1.17)` the whole time it is on screen.
  A grade, a vignette and an animated film grain sit over the top — the grain is
  doing real work, since it makes the upscaled frames read as film rather than
  soft JPEG. Progress dots track the cycle.
- **Word-mask headline reveal.** `maskWords()` wraps every word in an
  overflow-hidden inline-block and pushes it up from behind its own baseline.
  It walks text nodes, so inline `<em>` and its italic survive. Applied to every
  `[data-hero-mask]` and `[data-mask]` heading.
- **Pinned horizontal strip** — "A short trip to the islands", twelve hours on
  Collins in nine frames. The section pins and the track is driven sideways by
  vertical scroll, 1:1. Touch devices and reduced-motion get the native
  snap-scroll carousel instead; pinned scroll-hijacking under a thumb feels
  broken. The carousel is the CSS default and JS *adds* `.is-pinned` — so the
  strip is never clipped-and-unscrollable if the pin does not engage.
- **Parallax.** Anything marked `[data-para]` drifts its image ±5% as it passes.
  The image is set to 114% height so the drift never exposes an edge; the rule
  lives late in the stylesheet so it beats `.arch img` / `.plate__media img`.
- **Hero copy** lifts and fades on a scrub as you leave the hero.

`ScrollTrigger.refresh()` is called on `load` and on `fonts.ready` — triggers
cache their start/end against layout at creation time, and late fonts or images
would otherwise leave the pin and every reveal firing at the wrong position.

There is no ticker/marquee. It was tried and cut for looking cheap.

## Photography

### Santorini, Greece — licensed stock (4 images)

The hero and the "Our Aegean Story" arch use images of the actual island:
`aegean-domes`, `aegean-oia`, `aegean-bells`, `aegean-dome`. All four are from
**Unsplash**, under the [Unsplash License](https://unsplash.com/license) — free
for commercial use, no attribution required. Credit where due anyway:

| File | Photographer |
|---|---|
| `aegean-domes.jpg` | Veronica Lybbert |
| `aegean-oia.jpg` | Petros Kaltsis |
| `aegean-bells.jpg` | The Paris Photographer |
| `aegean-dome.jpg` | Larry Ebbs |

Regenerate with `node santorini-imgs.mjs` (sources in `stock/`). They get a
saturation and contrast lift on the way through — the Cycladic blue is the
whole point and flat stock renders it grey.

**The venue is in Miami Beach, not Greece.** These are evocative brand imagery,
the way a Greek restaurant named Santorini has always used the island. The site
is explicit about the real location — the hero says "South Beach · At The Gale"
above the headline and "1690 Collins Ave · Miami Beach" below it, and the story
image is captioned "Santorini, Greece". Every other image on the site is the
actual restaurant. Worth keeping that balance if the page is edited: island for
the dream, the venue's own photography for everything you can book.

### The restaurant — the client's own shoot (30 images)

All 30 are the **client's own professional photography**, harvested at
full resolution from their existing site's CDN (`static.spotapps.co`, the
`:original` variant — Canon R5 / Sony A7RIV, Lightroom-processed) and then
resized and re-compressed by `process.mjs`. No stock.

```bash
npm run images
```

Sources live in `raw/` (217MB) and the Santorini stock in `stock/` (7MB).
**Both are gitignored** — they are not needed to build, since the processed
output in `public/images/` is committed. Re-run the pipeline only if you still
have the sources locally; a fresh clone will not.

**Honest note on the asset library.** The plated-food photography is genuinely
good — natural light, shallow depth of field, 2048px tall portraits — and the
design leans on it deliberately. The venue photography is weaker and much of it
is banquet-snapshot quality (harsh flash, pink uplighting, empty conference
rooms); roughly 20 of the 50 available frames were rejected outright. The dark
band overlays are pitched heavy partly for mood and partly to carry the softer
frames. **A proper venue and lifestyle shoot is the single highest-value
upgrade to this site.**

## Before launch

These are the real gaps, in priority order.

1. **Reservations** — `reserve.html` is front-end only. Point the form at Resy /
   OpenTable / SevenRooms, or a backend endpoint. The submit handler is in
   `src/main.js` under `form[data-demo]`.
2. **Private events enquiry** — same; `events.html` needs wiring to email or a CRM.
3. **Drinks pricing** — only Ouzo Hour pricing ($5 wine/beer, $7 cocktails) was
   published on the client's site, so à la carte cocktail and wine prices are
   deliberately omitted rather than invented. The espresso bar and juice prices
   are real. Add the full bar list when you have it.
4. **Wine list** — currently varietals only. If there is a real Greek list
   (Assyrtiko, Moschofilero, Xinomavro, Nemea), it belongs here — it is a strong
   luxury signal and the restaurant is well placed for it.
5. **Cocktail descriptions** — "Thera Sunset" is verbatim from the client's own
   prix-fixe menu on Instagram. The other five are the standard builds; confirm
   them against the actual bar menu.
6. **Photography** — see above.
7. **Fort Lauderdale** — this build is South Beach only, by decision. The second
   location (4 W Las Olas Blvd) would need a location switcher and a second set
   of hours/phone/reservation paths.
8. **Social links** — the Facebook URL in the footer is a placeholder.
9. **Legal** — no privacy policy or accessibility statement yet.

## QA

Two Playwright scripts, both expect `npm run dev` to be running on port 5183.

```bash
node verify.mjs
```

Checks all 7 pages at 1440 / 768 / 390px for console errors, HTTP failures,
broken images, horizontal overflow, un-revealed elements, heading structure and
unlabelled links.

```bash
node interact.mjs
```

Drives the fold-out nav, both accordions, the gallery lightbox, the menu chip
scrollspy and the forms.

```bash
node shot.mjs index,menu 1440
```

Screenshots pages (`shots/`). Third arg `fold` captures viewport-only instead of
full page. `slice.mjs` cuts a tall capture into readable chunks.

Note: both QA scripts set `scroll-behavior: auto` before stepping the page —
the CSS `scroll-behavior: smooth` otherwise means programmatic scrolling never
settles and every reveal reads as un-fired.

## Accessibility

Skip link, visible focus rings, `aria-expanded` / `aria-controls` on both
accordions and the nav, `aria-current` on the active nav item, keyboard-operable
gallery (Enter/Space to open, arrows to move, Escape to close), focus returned
to the trigger on close, and a full `prefers-reduced-motion` path that disables
every animation and guarantees nothing stays hidden.
