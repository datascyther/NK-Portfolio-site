# NK Portfolio

NK’s personal site brings together projects, technology videos, and writing. The homepage opens with a Jouspace composition and a filterable gallery of work, followed by writing, About, and contact. Story contains the personal background, experience, education, and résumé. The Jouspace case study is a separate page with product screens and engineering decisions.

Upstream repository: [datascyther/NK-Portfolio-site](https://github.com/datascyther/NK-Portfolio-site).

## Local development

```bash
npm ci
npm run dev -- --host 127.0.0.1 --port 5173
```

Open http://127.0.0.1:5173/. Vite reloads changes automatically.

```bash
npm run build
npx tsc --noEmit
npm run preview
```

The production bundle goes to `dist/`. Firebase hosting configuration remains in `firebase.json`; deployment is separate from local development.

## Typography

The site uses local Inter for body copy and controls, and italic EB Garamond paired with Inter for display typography. The visual system is documented in [docs/DESIGN.md](docs/DESIGN.md). See `public/fonts/README.md` for provenance and licenses.

## Routes

| Path | Content |
| --- | --- |
| `/` | Introduction, selected work, writing, About, and contact |
| `/work` | Standalone work gallery |
| `/story` | Background, experience, education, and résumé |
| `/work/jouspace` | Product case study, screenshot gallery, and AI request pipeline |

`/about` continues to show Story. The earlier `/#about` and `/#experience` links lead to their corresponding Story sections. The site opens in light mode until the visitor chooses a shared appearance preference.

## Stack

React 19, TypeScript 5.9, Vite 7, and Tailwind CSS 4. The current design uses native scrolling, responsive layouts, and native buttons, disclosures, and dialogs. Motion respects the operating system’s reduced-motion preference. `vite-plugin-singlefile` inlines the production JavaScript and CSS. Images and fonts are served as separate assets.

## Editing map

| File                                   | Purpose                                                                                                 |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| `src/portfolio/Portfolio.tsx`                          | Route selection, page metadata, and shared layout                                                       |
| `src/data/portfolio.ts`                | Profile, experience, projects, education, Jouspace assets, engineering decisions, pipeline descriptions |
| `src/index.css`                        | Theme tokens, typography, controls, navigation, and footer                                             |
| `src/home.css`                         | Homepage and work gallery layouts                                                                     |
| `src/pages.css`                        | Story, case study, and footer layouts                                                                     |
| `src/portfolio/Masthead.tsx`               | Work and Story navigation, contact anchor, and appearance control                                      |
| `src/portfolio/HeroStage.tsx`              | NK introduction and Jouspace composition                                                                       |
| `src/portfolio/WorkGallery.tsx`   | Work filters, layout controls, and experiment disclosures                                                 |
| `src/components/JouspaceCaseStudy.tsx` | Product narrative, engineering decisions, and interactive pipeline                                     |
| `src/components/ProductGallery.tsx`    | Screenshot switching and native image dialog                                                            |
| `src/components/ExperienceSection.tsx` | Expandable roles on Story                                                                               |
| `src/components/About.tsx`             | Story, education, skills, and résumé                                                                    |
| `src/portfolio/EmailFooter.tsx`           | Contact, email copy control, and social links                                                           |
| `src/components/Editorial.tsx`         | Shared arrow icon                                                                                       |
| `src/hooks/useTheme.ts`                | Theme state, persistence, browser theme color                                                           |
| `public/images/jouspace/`              | Optimized copies of user-supplied product visuals                                                       |

The earlier cursor, marquee, tilt, reveal, and media-query helpers are retained in the source folder but are not mounted by the current layout.

## Content evidence

The Jouspace case study is grounded in the public repository and source modules, reviewed on November 14, 2026. See `docs/CONTENT_SOURCES.md` for the source map and scope notes. Other experience, education, and audience figures come from the supplied portfolio and have not been independently verified.
