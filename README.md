# kristina kon

Portfolio site: home, work, three case studies, about. Static pages built with [Eleventy](https://www.11ty.dev).

```bash
npm install
npm run dev     # http://localhost:8321
npm run build   # writes _site/
```

## The idea

A modern fairy tale, told quietly. White pages, and behind a pair of painted doors a garden by moonlight, drawn after Ivan Bilibin's night forests: one flat, muted colour inside each ink line, foliage tangled out of the dark, light only on a few pale things.

The doors stand under Kristina's story on the About page. Her key, with a K in its loop, hangs on a plain plate across the seam. It turns, the doors swing into the garden, and the garden grows to fill the screen. Six small rhombuses mark the things that open a page about Kristina.

Keys come back on the home page, solid, each painted in one worn colour (`why me`).

The name is set in Fraunces, titles in Plus Jakarta Sans, text in Epilogue. "Привет!" uses Manrope, because Plus Jakarta Sans has no Russian letters.

## Where to edit

| What | File |
| --- | --- |
| Email, LinkedIn and Instagram | `src/_data/site.json` |
| Why me, projects (home and Work page), what I offer. `workPageOnly` keeps a project off the home page | `src/_data/home.json` |
| Case studies | `src/work/*.md` |
| Work page | `src/work.njk` |
| About text | `src/about.njk` |
| The six things in the garden and what they open | `src/_data/garden.json` |
| Floating images on the home page, the case each one opens, and how it is cropped and described as that case's hero | `src/_data/floats.json` |
| Photos | `src/assets/photos/` |
| Colours, type, layout | `src/assets/site.css` |

`{% todo "..." %}` marks text still to be written. It shows on the page, and the build lists every page that has one.

## Three case study layouts

- `case.njk`, the default: one column of text. Used by Tajmi.
- `deck.njk`: a story in full-screen slides. Used by Aeneis. Set `layout: deck.njk` and list the `slides` in the front matter; each has a `layout` of `scene`, `split`, `cards`, `centre`, `say`, `words` or `ending`. `draft: true` shows the "Placeholder text" label. Remove it when the copy is final.
- `folio.njk`: a printed page, with big lines laid over the pictures (white where they cross one) and small notes in a narrow column. Used by Cambrian. Everything is in the front matter: a list of `sheets`, each with `say`, `pictures`, and if you like `side`, `close`, `notes`, `lists`, `traits` or `colours`. `cutout: true` is for a main picture without a background: it stands on the white page and the lines keep clear of it. `shape` arranges the pictures: `tall` (default), `pair`, `three` or `four`.

## Illustrations

The garden comes from the drawings Ramiro supplied, kept in `drawings/garden/`: `complete.jpeg` is the finished picture, `background.jpeg` the same one without the objects, and each object is on its own as a `.webp`. The doors, keys and frames are drawn by code. `npm run draw` puts everything into `src/assets/art/` in a few seconds.

- `garden.mjs` prepares the scene. By comparing the two pictures it cuts out each object exactly as it stands, behind the ivy and flowers in front of it, so it can light up on its own. It also writes `src/_data/spots.json`, the place of each clickable thing; don't edit that file by hand. To replace a drawing, keep its file name; if an object moves, change its place in `PLACES`.
- `door.mjs` draws the painted doors (an orange tree by moonlight, the moon shared by both leaves), the hinges and the plate for the key, in the manner of the garden drawings; `print.mjs` gives them night light and grain. The doors use the same `frame.svg` as the story above them. The earlier doors, with the firebird, are in `archive/ideas/door-firebird.mjs`.
- `roundels.mjs` cuts the four watercolour roundels Ramiro supplied (`drawings/roundels.webp`) off their paper for "why me": clover (global adapter), two lilies (bridge), yellow pods (creator), the blue and orange flower (hybrid). The yellow one also stands beside a case's results. A redrawn set in pen and flat colour is in `archive/ideas/roundels-ink.mjs`.
- `keys.mjs` draws the key to the garden, and `monogram.mjs` its scrollwork, enamel and K. `keys3d.js` casts it in worn gold with three.js; the build bundles it into `/js/keys3d.js`, and it loads only when the key comes near the screen. Without WebGL the flat key stays. The shapes of the four small keys once used in "why me" are still in `keys.mjs`.

Earlier drawings are kept in `archive/illustrations/`: the project objects now replaced by photos, the first garden with the firebird, the third-round garden with sunflowers (`garden-round3.webp`), the fourth (`garden-round4.webp`), the fifth, at dusk (`garden-round5.webp`), the sixth (`garden-round6.webp`), the seventh, with the portrait bust (`garden-round7.webp`), and the eighth, the last one drawn by code (`garden-round8.webp`). `archive/photos/` keeps the first Tajmi pictures; the current ones come from tajmi.com. `archive/illustrations/cambrian-hero.webp` is the first Cambrian picture. `mockups/` holds ideas shown but not built. `archive/ideas/` keeps the keyhole markers and the key cursor.

## Publishing

`.github/workflows/pages.yml` builds the site and puts it on GitHub Pages at every push to `main`. In the repository, Settings > Pages > Source has to say "GitHub Actions". `PATH_PREFIX` tells the build where the site lives; the workflow fills it in, so nothing changes in the code when the site gets its own domain. Write links and pictures from the root (`/assets/...`): the build adds the prefix. In a `style` attribute use the `url` filter, and in scripts a relative path.

## Before launch

- `cambrian-instagram.webp` and `cambrian-posts.webp` are only 952px wide and now open full screen from the hero: larger originals would be sharper.
- Cambrian: two home hero pictures of the glass discs (`cambrian-spine`, `cambrian-discs`) are still cut from the 1920px slides; replace them with originals. Check the rights to the research images and to the roundels.
- Write the fountain's side project in `src/_data/garden.json` (remove `todo`), and confirm the other five texts.
- Add a photo for Yuma, and larger originals of the three object photos (they are 400px).
- Review the two short intros under "what I offer". They replaced lorem ipsum and are drafts.
- Replace the photos with originals. The portraits and Tajmi photos were cropped from the sketches at 1x. The Tajmi hero is already the good one.
- Confirm usage rights for the Tajmi photos and for the Aeneis photos, which come from aeneis-paris.com.

Fonts: Fraunces, Plus Jakarta Sans, Epilogue and Manrope, all under the SIL Open Font License.
