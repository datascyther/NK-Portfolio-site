# NK portfolio design

The portfolio opens with the `madewithnk` wordmark and an interactive Jouspace study, then gives visitors direct paths to work, background, writing and contact. [Sahor’s portfolio](https://sahor.work/) provided reference patterns. Desktop and mobile captures showed oversized mixed typography, fine alignment rules, a central object, staggered project imagery and a portrait-led About section. REA verified that the reference’s Experiments filter narrows its results. The List interaction below is defined for NK.

## Foundations

| Role | NK values |
| --- | --- |
| Light canvas, text and muted text | `#F4F2EE`, `#181818`, `#53504C` |
| Light accent and decorative rules | `#624487`, `#D8D4CE` |
| Selected Work canvas, text, muted text and accent | `#171717`, `#F4F2EE`, `#BFBBC4`, `#CEBCEB` |
| Typography | Local Inter for body and controls, italic EB Garamond paired with Inter for the wordmark and editorial headings |
| Type scale | 12–14 px metadata, 16 px body at 1.5 line height, responsive display and section headings |
| Spacing and layout | 8, 12, 24, 36, 64 and 96 px spacing, 16/24/36 px gutters, 1,200 px maximum content width |

Decorative rules sit behind the hero. Use higher-contrast borders for meaningful control states and use the appropriate focus color for each surface. Theme preference stays in `nk-appearance`. The gallery uses a dark surface in both appearances.

## Sections and states

- The hero isolates the devices from two existing Jouspace screenshots and layers them over a translucent surface. A fine pointer adds a small, bounded tilt, and the accessible link opens the case study. The header status reads “Open to think.” About uses NK’s existing portrait and biography.
- Selected Work uses one set of items for both views. Grid is staggered at 900 px and above and single-column below. List shows title and category rows. Filtering and view controls announce the results, and layout changes leave expanded experiment details open. Short transitions distinguish a new filter or view from first paint.
- Jouspace opens its case study, the featured video links to YouTube, and the UPI experiment opens a native disclosure. Story keeps the existing biography, experience, education and résumé.
- Navigation, filters, galleries and disclosures work with native links, buttons or summaries. Keyboard focus remains visible. Reduced motion suppresses transitions. Contact links and copied status remain available across routes. The message-only form opens a draft in the visitor’s email app. The footer also offers direct email and a copy action.

## Review

Check the homepage, Story and Jouspace at 1440, 768, 390 and 320 px. Exercise each filter, both views, gallery details, source links, copy feedback, appearance persistence, focus order and reduced motion. Verify that `/#about`, `/#experience` and `/about` still open the relevant Story content.

## December 5 comparison

| Step | Finding from the comparison | NK implementation |
| --- | --- | --- |
| Hero | The reference builds its opening around an isolated object and typography aligned to the rails. NK previously presented two framed images in the same row as the intro. | Isolate the two Jouspace devices, place them on a shared stage, and let the introduction follow on its own grid. |
| Work | The reference gives the gallery a distinct typographic entrance and uses view and filter switches as separate controls. | Increase the title’s scale, give filter and view states distinct cues, and let the work band taper into the light page. |
| About | The reference gives the portrait and short bio their own moment in the scroll. | Lead with display type, pair the portrait with the introduction, and keep the full Story one action away. |
| Contact | The reference gives contact a strong visual endpoint. NK’s prior form asked for a sender address and showed a sending state for an email draft. | Use large display type and direct email. The optional message opens an email draft and gives accurate feedback. |

The preview and production build use the entry linked from `index.html`, `src/portfolio/bootstrap.tsx`.

## Reference-matching version

The standard app entry in `index.html` runs `src/reference-entry.tsx`. It uses the reference layout, scroll transitions, monochrome rails and authorized [hero asset](https://framerusercontent.com/images/DzpNvOVYBsbBtYnWd9beA8kpc.png), with NK’s wordmark, portfolio content and email-only contact. Bricolage Grotesque and italic Instrument Serif are served locally under their OFL licenses.
