# andrianleah.github.io

My landing page: who I am, my work at On Page and my projects, at [andrianleah.github.io](https://andrianleah.github.io/).

Vue 3, TypeScript and Vite, with no UI library. The design comes first from the FigCraft mockup in [`design/andrianleah-landing.figcraft`](design/andrianleah-landing.figcraft) (Git LFS): its "Landing" page is the specification, "Explorations" keeps the two directions I didn't choose.

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # type-checks, then builds into dist/
```

- All the copy is in [`src/data/content.ts`](src/data/content.ts); the components only lay it out.
- The parameters panel changes the page's tokens live ([`src/composables/params.ts`](src/composables/params.ts), [`src/styles/base.css`](src/styles/base.css)) and remembers them in the browser.
- Stars and versions of the projects: the page starts from [`src/data/github.json`](src/data/github.json), refreshed by `npm run data` before every deploy (which also runs once a day), then asks GitHub's API for the current numbers, kept for six hours in the browser.
- The book covers are HTML measured on the 304 × 400 mockup; only the engravings are images, taken from each project's icon.
- Every animation stops with the system's reduce-motion setting.

Every push to `main`, and a daily schedule, deploys to GitHub Pages ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)).
