# kristina kon

Portfolio site: home, three case studies, about. Static pages built with [Eleventy](https://www.11ty.dev).

```bash
npm install
npm run dev     # http://localhost:8321
npm run build   # writes _site/
```

## The idea

The page is a garden wall. The grey rectangles in the original sketches became openings in it, with a fairy-tale garden behind. "I select the one key that opens the right door" supplies the other half: keys. The key on the home page opens the whole wall.

## Where to edit

| What | File |
| --- | --- |
| Email and LinkedIn | `src/_data/site.json` |
| Why me, projects, what I offer | `src/_data/home.json` |
| Case studies | `src/work/*.md` |
| About text | `src/about.njk` |
| About gallery pictures | `src/_data/gallery.json` (add `image` and `alt`) |
| Photos | `src/assets/photos/` |
| Colours, type, layout | `src/assets/site.css` |

`{% todo "..." %}` marks text still to be written. It shows on the page, and the build lists every page that has one.

## Illustrations

All artwork is original and drawn by code in `scripts/`. `npm run draw` regenerates it into `src/assets/art/`.

## Before launch

- Add the email and LinkedIn addresses.
- Write the Cambrian and Aeneis case studies, and confirm role and tasks.
- Review the two short intros under "what I offer". They replaced lorem ipsum and are drafts.
- Replace the photos with originals. The current ones were cropped from the sketches at 1x.
- Confirm usage rights for the Tajmi mood and packaging photos.

Fonts: Yeseva One and Epilogue, both under the SIL Open Font License.
