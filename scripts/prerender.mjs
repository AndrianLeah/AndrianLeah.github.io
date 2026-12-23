// The build's last step: writes each language's content into its built page, so search engines, link previews, readers
// and anyone without scripts get the whole page, and the first paint doesn't wait for the app.
//
// npm run build runs it after the client build (dist/) and the server build (.prerender/).

import { readFile, rm, writeFile } from 'node:fs/promises'

const ROOT = new URL('../', import.meta.url)
const EMPTY = '<div id="app"></div>'

const { LANGS, render } = await import(new URL('.prerender/entry-server.js', ROOT).href)
for (const { lang, path } of LANGS) {
	const file = new URL(`dist${path}index.html`, ROOT)
	const page = await readFile(file, 'utf8')
	if (!page.includes(EMPTY)) throw new Error(`${file.pathname}: no empty #app to fill`)
	const html = await render(lang)
	await writeFile(file, page.replace(EMPTY, () => `<div id="app">${html}</div>`))
	console.log(`dist${path}index.html: ${lang}, ${Math.round(html.length / 1024)} kB of content`)
}
await rm(new URL('.prerender/', ROOT), { recursive: true })
