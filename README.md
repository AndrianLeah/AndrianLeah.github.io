# andrianleah.github.io

My landing page: who I am, my work at On Page and my projects, at [andrianleah.github.io](https://andrianleah.github.io/), in English and in Italian ([/it/](https://andrianleah.github.io/it/)).

Vue 3, TypeScript and Vite, with no UI library. The design comes first from the FigCraft mockup in [`design/andrianleah-landing.figcraft`](design/andrianleah-landing.figcraft) (Git LFS), built as a design system: Foundations (tokens, type, grid), Components, Screens (desktop light and dark, mobile, the social cards and the CV) and States. The screens are the specification.

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks, then builds into dist/
npm run data     # refreshes the stars and versions in src/data/github.json
```

- Two pages, one app: [`index.html`](index.html) is English and [`it/index.html`](it/index.html) Italian, each with its own title, description and hreflang links; the app reads the language from `<html lang>`. Everything the page says, interface text and the shorter copy phones show included, is in [`src/data/text.en.ts`](src/data/text.en.ts) and [`src/data/text.it.ts`](src/data/text.it.ts), which have the same shape (the type check catches a missing translation). [`src/data/content.ts`](src/data/content.ts) adds what both share: links, covers, numbers, the terminal logs.
- Language: `/` opens Italian when the browser's first language is Italian, English otherwise; the top bar's `[EN] IT` switch keeps the section you are on and is remembered in the browser, so `/` then opens the chosen one. Links to `/it/` always stay Italian.
- [`src/styles/base.css`](src/styles/base.css) mirrors the mockup's design system: a variable for each colour, spacing step and text style (`--t-*`, one per FigCraft text style; no two sizes closer than 15 %), and the components take their values from it.
- The parameters panel changes the page's tokens live ([`src/composables/params.ts`](src/composables/params.ts), [`src/styles/base.css`](src/styles/base.css)) and remembers them in the browser.
- Stars and versions of the projects: the page starts from [`src/data/github.json`](src/data/github.json), refreshed at every deploy, then asks GitHub's API for the current numbers, kept for an hour in the browser.
- The book covers are HTML measured on the 304 × 400 mockup; only the engravings are images, taken from each project's icon.
- The TV under the books holds my Android TV apps ([`src/components/TvSet.vue`](src/components/TvSet.vue)): Lanternfish Launcher's home, with the Icon Pack's icons and Xtra TV on it. The home is drawn live as the launcher draws it, with its springs ([`src/tv/stage.ts`](src/tv/stage.ts), from the launcher landing's `site/screens-v3.js`; shapes, glyphs and the words outlined in the mockup in [`src/tv/stage-art.ts`](src/tv/stage-art.ts)); the apps' screens are pictures from the mockup's TV screen component, in [`src/assets/tv/`](src/assets/tv/). The starts are the apps' own, ported from their repositories and changed together with them: the launcher's Confluenza ([`src/tv/confluenza.ts`](src/tv/confluenza.ts), from its `design/marea/confluenza.js`) and Xtra TV's opening ([`src/tv/xtra-opening.ts`](src/tv/xtra-opening.ts), from its `Opening.kt`, with its own light pictures).
- Every animation stops with the system's reduce-motion setting; the TV then shows each screen as it ends.
- [`public/cv/`](public/cv/) holds the CV PDFs the contact section links, designed and ATS, in English and Italian, exported from documents kept outside this repository. [`public/social-card.jpg`](public/social-card.jpg) is the link preview, exported from the mockup.

Every push to `main` deploys to GitHub Pages, and so does a daily run that keeps the stars and versions current ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).
