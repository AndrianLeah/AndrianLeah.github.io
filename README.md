# andrianleah.github.io

My landing page: who I am, my work at On Page and my projects, at [andrianleah.github.io](https://andrianleah.github.io/), in English and in Italian ([/it/](https://andrianleah.github.io/it/)).

Vue 3, TypeScript and Vite, with no UI library. The design comes first from the FigCraft mockup in [`design/andrianleah-landing.figcraft`](design/andrianleah-landing.figcraft) (Git LFS), built as a design system: Foundations (tokens, type, grid), Components, Screens (desktop light and dark, mobile, the social cards and the CV) and States. The screens are the specification.

```sh
npm install
npm run dev        # http://localhost:5173
npm run build      # builds both pages into dist/, with their content already in the HTML
npm run check      # everything CI checks: types, lint, tests, build, browser tests
npm run data       # refreshes the stars and versions in src/data/github.json
```

Node 22.13 or later. The browser tests use the Chrome you have. Before changing anything, read [AGENTS.md](AGENTS.md): where things go and the rules they keep.

## Layout

```
index.html, it/index.html   the two pages: only their language
build/page-head.ts          their <head>, written from the texts
src/boot/                   the scripts that run before the first paint: language, saved look, first drawing, place kept
src/data/                   what the page says: the texts, the projects, the links, GitHub's numbers
src/lib/                    pure functions: storage, media queries, grid, carousel, chapters, the display face's blanks, timed animations, spring
src/composables/            the page's state: parameters, GitHub, sections, keys, the chapters, the sheets, the TV
src/components/             one component a section, its parts in a folder of their own
src/tv/                     the TV's motion, ported from the apps, and its layout
src/styles/                 tokens.css (every colour, size and spacing) and base.css
scripts/                    GitHub's numbers, and the prerender that ends the build
tests/                      unit, dom (jsdom) and e2e (Playwright)
```

- **Two pages, one app.** Everything the page says, interface text and the shorter copy phones show included, is in [`text.en.ts`](src/data/text.en.ts) and [`text.it.ts`](src/data/text.it.ts), which have the same shape: the type check catches a missing translation. [`projects.ts`](src/data/projects.ts) lists my projects and [`content.ts`](src/data/content.ts) joins it all for the components.
- **Prerendered.** The build writes each page's content into its HTML, so it is there for search engines, previews and anyone without scripts; the app then takes it over.
- **Language.** `/` opens Italian when the browser's first language is Italian, English otherwise. The top bar's `[EN] IT` switch keeps the line you are reading where it stands on the screen, opens the other page column by column, and is remembered, so `/` then opens the chosen one. Links to `/it/` always stay Italian.
- **Tokens.** [`tokens.css`](src/styles/tokens.css) mirrors the mockup's design system: a variable for each colour, spacing step and text style (`--t-*`, one per FigCraft text style; no two sizes closer than 15 %). The name and the closing headline are parts of the grid's width (`cqw`): they need an ancestor with `container-type: inline-size` as wide as the content. The parameters panel changes them live and remembers them; until you pick a theme the page follows the system's.
- **GitHub's numbers.** The page starts from [`github.json`](src/data/github.json), refreshed at every deploy, then asks GitHub's API for the current stars and versions, kept for an hour in the browser.
- **The books** are HTML measured on the 304 × 400 mockup and sized with their columns; only the engravings are images, taken from each project's icon.
- **The TV** holds my Android TV apps: Lanternfish Launcher's home, with the Icon Pack's icons, Xtra TV and Cathode on it. The home is drawn live as the launcher draws it, with its springs ([`stage.ts`](src/tv/stage.ts), from the launcher landing's `site/screens-v3.js`; shapes, glyphs and the words outlined in the mockup in [`stage-art.ts`](src/tv/stage-art.ts)); the apps' screens are pictures from the mockup's TV screen component. The starts are the apps' own, ported from their repositories and changed together with them: the launcher's Confluenza ([`confluenza.ts`](src/tv/confluenza.ts), from its `design/marea/confluenza.js`), and the openings of Xtra TV ([`xtra-opening.ts`](src/tv/xtra-opening.ts)) and Cathode ([`cathode-opening.ts`](src/tv/cathode-opening.ts)), each from its `Opening.kt`, with its own light pictures.
- **Motion.** The first page of a visit draws its grid, a new accent or theme crosses the page column by column, the scroll draws each title's measurement, a book turns in the hand, and the workflow's chapter is uncovered together with the block that marks it. What would move forever rests after five seconds, and every animation stops with the system's reduce-motion setting; the TV then shows each screen as it ends.
- [`public/cv/`](public/cv/) holds the CV PDFs the contact section links, designed and ATS, in English and Italian, exported from documents kept outside this repository. [`public/social-card.jpg`](public/social-card.jpg) is the link preview, exported from the mockup.

Every push to `main` and every pull request is checked by [GitHub Actions](.github/workflows/deploy.yml); `main` is then published on GitHub Pages, and again once a day to keep the stars and versions current. GitHub turns that daily run off after 60 days without a push; the Actions page turns it back on.
