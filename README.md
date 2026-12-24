# kristina kon

Portfolio site: home, work, three case studies, about. Static pages built with [Eleventy](https://www.11ty.dev).

```bash
npm install
npm run dev     # http://localhost:8321
npm run build   # writes _site/
```

## The idea

A modern fairy tale, told quietly. White pages, and behind them a Russian garden at night: an ivy wall, a rose arch, foxgloves and peonies, a crowned frog on the fountain, statues. On the About page a white wall stands in front of it, and Kristina's key, with a K in its loop, opens that wall. The garden then fills the screen and the key becomes the cursor. Six keyholes mark the things that open a page about Kristina.

Plants escape from the garden: pale climbers run down both sides of the home page, and on About the ivy comes over the garden wall and up the posts of the frame.

The name is set in Yeseva One, titles in Plus Jakarta Sans, text in Epilogue. "Привет!" uses Manrope, because Plus Jakarta Sans has no Russian letters.

## Where to edit

| What | File |
| --- | --- |
| Email and LinkedIn | `src/_data/site.json` |
| Why me, projects (home and Work page), what I offer | `src/_data/home.json` |
| Case studies | `src/work/*.md` |
| Work page | `src/work.njk` |
| About text | `src/about.njk` |
| The six things in the garden and what they open | `src/_data/garden.json` |
| Floating images on the home page | `src/_data/floats.json` |
| Photos | `src/assets/photos/` |
| Colours, type, layout | `src/assets/site.css` |

`{% todo "..." %}` marks text still to be written. It shows on the page, and the build lists every page that has one.

## Two case study layouts

- `case.njk`, the default: one column of text. Used by Tajmi and Cambrian.
- `deck.njk`: a story in full-screen slides. Used by Aeneis. Set `layout: deck.njk` and list the `slides` in the front matter; each has a `layout` of `scene`, `split`, `cards`, `say`, `words`, `lists` or `ending`. `draft: true` shows the "Placeholder text" label. Remove it when the copy is final.

## Illustrations

All artwork is original and drawn by code in `scripts/`. `npm run draw` regenerates it into `src/assets/art/`, and writes `src/_data/spots.json`, the place of each clickable thing. Don't edit that file by hand.

Earlier drawings are kept in `archive/illustrations/`: the project objects now replaced by photos, the first garden with the firebird, and the third-round garden with sunflowers (`garden-round3.webp`).

## Before launch

- Add the email and LinkedIn addresses.
- Write the Cambrian case study and confirm its role and tasks.
- Write the fountain's side project in `src/_data/garden.json` (remove `todo`), and confirm the other five texts.
- Add a photo for Yuma, and larger originals of the three object photos (they are 400px).
- Review the two short intros under "what I offer". They replaced lorem ipsum and are drafts.
- Replace the photos with originals. The portraits and Tajmi photos were cropped from the sketches at 1x. The Tajmi hero is already the good one.
- Confirm usage rights for the Tajmi photos and for the Aeneis photos, which come from aeneis-paris.com.

Fonts: Yeseva One, Plus Jakarta Sans, Epilogue and Manrope, all under the SIL Open Font License.
