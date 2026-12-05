# andrianleah.github.io

My landing page: who I am, my work at On Page and my projects, at [andrianleah.github.io](https://andrianleah.github.io/).

Vue 3, TypeScript and Vite, with no UI library. The design comes first from the FigCraft mockup in [`design/andrianleah-landing.figcraft`](design/andrianleah-landing.figcraft) (Git LFS), built as a design system: Foundations (tokens, type, grid), Components, Screens (desktop light and dark, mobile, the social cards and the CV) and States. The screens are the specification.

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks, then builds into dist/
npm run data     # refreshes the stars and versions in src/data/github.json
```

- The page's content (sections, projects, stack, numbers, links) is in [`src/data/content.ts`](src/data/content.ts), with the shorter copy phones show; short interface text (buttons, hints, margin notes) sits in the component that shows it.
- [`src/styles/base.css`](src/styles/base.css) mirrors the mockup's design system: a variable for each colour, spacing step and text style (`--t-*`, one per FigCraft text style), and the components take their values from it.
- The parameters panel changes the page's tokens live ([`src/composables/params.ts`](src/composables/params.ts), [`src/styles/base.css`](src/styles/base.css)) and remembers them in the browser.
- Stars and versions of the projects: the page starts from [`src/data/github.json`](src/data/github.json), refreshed at every deploy, then asks GitHub's API for the current numbers, kept for six hours in the browser.
- The book covers are HTML measured on the 304 × 400 mockup; only the engravings are images, taken from each project's icon.
- Every animation stops with the system's reduce-motion setting.
- [`public/cv/`](public/cv/) holds the CV PDFs the contact section links, designed and ATS, in English and Italian, exported from documents kept outside this repository. [`public/social-card.jpg`](public/social-card.jpg) is the link preview, exported from the mockup.

Every push to `main` deploys to GitHub Pages, and so does a daily run that keeps the stars and versions current ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).
