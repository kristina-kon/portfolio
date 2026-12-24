# kristina kon

Portfolio site: home, three case studies, about. Static pages built with [Eleventy](https://www.11ty.dev).

```bash
npm install
npm run dev     # http://localhost:8321
npm run build   # writes _site/
```

## The idea

A modern fairy tale, told quietly. White pages, and behind them a Russian garden at night: birches, rowan, a wooden church, a firebird. On the About page a white wall stands in front of it, and "the one key that opens the right door" opens that wall.

The name is set in Yeseva One, titles in Plus Jakarta Sans, text in Epilogue. "Привет!" uses Manrope, because Plus Jakarta Sans has no Russian letters.

## Where to edit

| What | File |
| --- | --- |
| Email and LinkedIn | `src/_data/site.json` |
| Why me, projects, what I offer | `src/_data/home.json` |
| Case studies | `src/work/*.md` |
| About text | `src/about.njk` |
| Floating images on the home page | `src/_data/floats.json` |
| Photos | `src/assets/photos/` |
| Colours, type, layout | `src/assets/site.css` |

`{% todo "..." %}` marks text still to be written. It shows on the page, and the build lists every page that has one.

## Two case study layouts

- `case.njk`, the default: one column of text. Used by Tajmi and Cambrian.
- `deck.njk`: a story in full-screen slides. Used by Aeneis. Set `layout: deck.njk` and list the `slides` in the front matter; each has a `layout` of `scene`, `split`, `cards`, `say`, `words` or `ending`. `draft: true` shows the "Placeholder text" label. Remove it when the copy is final.

## Illustrations

All artwork is original and drawn by code in `scripts/`. `npm run draw` regenerates it into `src/assets/art/`.

## Before launch

- Add the email and LinkedIn addresses.
- Write the Cambrian case study and replace the Aeneis placeholder text and figures. Confirm role and tasks for both.
- Review the two short intros under "what I offer". They replaced lorem ipsum and are drafts.
- Replace the photos with originals. The portraits and Tajmi photos were cropped from the sketches at 1x, and the Tajmi hero has patches filled in by software where the sketch had squares.
- Confirm usage rights for the Tajmi photos and for the Aeneis photos, which come from aeneis-paris.com.

Fonts: Yeseva One, Plus Jakarta Sans, Epilogue and Manrope, all under the SIL Open Font License.
