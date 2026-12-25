# Working on this project

My landing page: two prerendered pages (`/` in English, `/it/` in Italian) from one Vue 3 app, no UI library. What it is and how it is laid out: [README.md](README.md). This file is what to know before changing it, for people and for agents.

## Before you finish

`npm run check` runs everything CI runs: types, lint, unit and DOM tests, the build, and the browser tests on it. The parts, faster on their own: `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e` (after a build).

## Where things go

| To change | Go to |
| --- | --- |
| A word on the page | `src/data/text.en.ts` and `src/data/text.it.ts`, same field in both |
| A project | an entry in `src/data/projects.ts`, its words under the same id in both texts, its repository in `src/data/github.json`; the numbers follow |
| A link, a log line, the stack, what the cards' drawings measure (the spacing scale, the Gantt's bars) | `src/data/content.ts` |
| A big title | its words in both texts (`\n` is the phone's line break), drawn by `src/components/DisplayLines.vue`; a line with a new first letter may need its blank in `src/lib/ink.ts` |
| A colour, a type size, a spacing | `src/styles/tokens.css`, never in a component |
| A breakpoint | `src/lib/media.ts`, then the media queries |
| A parameter of the panel | the list in `src/composables/params.ts`, `src/boot/params.js`, `tokens.css`, both texts |
| A section | its id and label in both texts (their order is the page's), its component in `src/App.vue` |
| What the language switch keeps | `src/composables/place.ts` (leaving), `src/boot/place.js` (arriving), `src/lib/place.ts` |
| The first drawing of a visit | `src/boot/drawing.js` decides, `src/components/GridOverlay.vue` draws the lines, `src/composables/drawing.ts` and `src/components/hero/HeroHud.vue` the red layer |
| A phone's sheet | what it holds in `src/components/TopBar.vue`, its head and motion in `src/components/BottomSheet.vue`, when it opens and closes in `src/composables/sheet.ts` |
| An app on the TV's dock | `src/tv/layout.ts`, its screen in `src/components/tv/`, its shape and tones in `src/tv/stage.ts` |
| The page's title, previews, first scripts | the texts' `meta`, `build/page-head.ts`, `src/boot/` |

## Rules

- **Design first.** The mockup, [`design/andrianleah-landing.figcraft`](design/andrianleah-landing.figcraft), is the specification. A visible change is drawn and approved there before it is coded. A redesign changes the look, never what the page does.
- **Logic out of components.** What can be computed without a page goes in `src/lib/` (pure functions) or `src/composables/` (state), with a test. Components lay out and pass events on.
- **The page works without its scripts.** Its content is in the HTML before the app runs, and the app takes it over: first render the same on the server and in the browser, anything that depends on the visitor (theme, screen, storage) after `onMounted`. A first script that sends the visitor to the other page marks `<html>` with `data-leaving`, so the ones after it don't count this page as seen.
- **Nothing optional may break the page.** Storage, GitHub, the TV's drawing: each can fail and the rest goes on. Read and write storage only through `src/lib/storage.ts`, and check the shape of what comes back.
- **Large things end on a column.** Titles stand on the margin by their ink, not their box; notes, tiles, bars and buttons start and end on columns. `tests/e2e/layout.spec.ts` measures it.
- **Letters keep their own width.** Everything on the grid counts on it, and Chrome on Linux rounds each letter to a whole pixel unless the text is `geometricPrecision` (`base.css`): don't set `text-rendering` anywhere else. GitHub's checks run on Linux, so a text that only just fits here can fail there.
- **Every animation has a job and stops with reduce-motion.** A timed one goes through `src/lib/run.ts`, so a second one never runs over the first and a hidden tab still finishes it. What travels uses `--spring`, or `src/lib/spring.ts` when it starts from a speed; what changes the whole page crosses it by its columns (`src/composables/repaint.ts`): an accent spreads sideways, a theme falls from the top, the other language opens from the first or the last column, once `src/boot/place.js` says its page has settled. A press during a crossing ends it and still counts: the browser gives it to `<html>`, and `repaint.ts` passes it on. Things that move together are set off by one call and share one duration. Text never waits for an animation.
- **Nothing moves forever.** What loops (the caret, the TV's shapes) goes through `useAwake`: it rests five seconds after it was last used.
- **What you press stays under the finger.** When something opens or closes above it, the page scrolls by as much in the same frame, with reduced motion too (`hold` in `src/composables/chapters.ts`).
- **What plays once waits until it stays in view.** A jump from the top bar goes past everything in between: a one-time start waits a moment, and is cancelled when it leaves (`show` in `src/composables/tv.ts`).
- **A row's hairline is not its border.** With a radius a border curls up at both ends: a filled row over a line takes `.ruled` (`base.css`).
- **Hover is for pointers.** Hover rules go inside `@media (hover: hover)`, focus rules outside it.
- **Keys:** a part of the page that answers keys joins `useKeyPart` in `src/composables/keys.ts`. Take only plain keys (`isPlainKey`): shortcuts belong to the browser. Never take a scrolling key while focus is elsewhere. A new kind of control in the sticky top bar gets the same `scroll-margin-block` as the others (`base.css`), or the page scrolls as the keyboard reaches it.
- **Focus follows** what the keyboard changes, and stays where it is when the mouse, or a button beside it such as the TV's remote, did it. A sheet gives focus back to the button that opened it; a link followed from the keyboard closes it at once, so that Tab goes on from the section.
- **Contrast:** 4.5:1 for text and 3:1 for the focus ring, in both themes and all four accents; `tests/unit/styles.test.ts` computes it from the tokens. Where a fill alone says what is chosen, Windows' contrast themes need it said again (`forced-colors`).
- **The TV's motion is the apps' own.** `src/tv/confluenza.ts`, `xtra-opening.ts`, `cathode-opening.ts` and `stage.ts` are ported number for number from the apps' repositories: change them together. `stage-art.ts` is generated from the mockup; don't edit it by hand.
- **A bug gets a test** that fails without the fix. If it belongs to a kind, look for the others, and add the rule here.
- Images are WebP; PNGs stay out of Git. `.figcraft` files go through Git LFS.
- Public text says nothing private: where I live is "Rimini, with my family", no names, dates or birthplace, and nothing internal about On Page.
- Tabs, LF, short things on one line. No formatter runs over the code: match what is around.

## Tests

- `tests/unit/`: no page needed (content, tokens and styles, the TV's state). Node.
- `tests/dom/`: composables and components in jsdom, which has no layout: `tests/stubs.ts` answers for media queries, storage and intersection, `tests/dom/dom.ts` mounts and places elements.
- `tests/e2e/`: the built site in Chrome: first paint, no scripts, the switch between the languages (press it with `page.mouse`: Playwright's own click may scroll the page first), print, keys, the TV, every width, axe. GitHub's API always refuses there.
