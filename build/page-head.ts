// Both pages' <head>, written from the page's own text: title, description, hreflang and preview tags, and the scripts
// that must run before the first paint (src/boot/). index.html and it/index.html only say which language they are.
import { readFileSync } from 'node:fs'
import type { HtmlTagDescriptor, Plugin } from 'vite'
import en from '../src/data/text.en.ts'
import it from '../src/data/text.it.ts'

const SITE = 'https://andrianleah.github.io'
const PAGES = { en: { path: '/', text: en }, it: { path: '/it/', text: it } }
type Lang = keyof typeof PAGES

/** A first script without its comments, which take a line each */
const boot = (name: string) => readFileSync(new URL(`../src/boot/${name}.js`, import.meta.url), 'utf8').replace(/^\t*(\/\/|\/\*\*).*\n/gm, '').trim()
const meta = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'meta', attrs, injectTo: 'head' })
const link = (attrs: Record<string, string>): HtmlTagDescriptor => ({ tag: 'link', attrs, injectTo: 'head' })
const script = (children: string): HtmlTagDescriptor => ({ tag: 'script', children, injectTo: 'head' })

export function headTags(lang: Lang): HtmlTagDescriptor[] {
	const { path, text } = PAGES[lang]
	const { title, description, preview, imageAlt, locale } = text.meta
	const langs = Object.keys(PAGES) as Lang[]
	return [
		{ tag: 'title', children: title, injectTo: 'head' },
		meta({ name: 'description', content: description }),
		meta({ name: 'theme-color', content: '#ecece7' }),
		link({ rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' }),
		link({ rel: 'canonical', href: SITE + path }),
		...langs.map((l) => link({ rel: 'alternate', hreflang: l, href: SITE + PAGES[l].path })),
		link({ rel: 'alternate', hreflang: 'x-default', href: `${SITE}/` }),
		meta({ property: 'og:type', content: 'website' }),
		meta({ property: 'og:locale', content: locale }),
		...langs.filter((l) => l !== lang).map((l) => meta({ property: 'og:locale:alternate', content: PAGES[l].text.meta.locale })),
		meta({ property: 'og:title', content: title }),
		meta({ property: 'og:description', content: preview }),
		meta({ property: 'og:url', content: SITE + path }),
		meta({ property: 'og:image', content: `${SITE}/social-card.jpg` }),
		meta({ property: 'og:image:width', content: '1200' }),
		meta({ property: 'og:image:height', content: '630' }),
		meta({ property: 'og:image:alt', content: imageAlt }),
		meta({ name: 'twitter:card', content: 'summary_large_image' }),
		...(lang === 'en' ? [script(boot('language'))] : []),
		script(boot('params')),
		script(boot('drawing')),
		script(boot('place')),
		// Runs once the content above it has arrived and its styles apply: what src/boot/place.js waits for
		{ tag: 'script', attrs: { id: 'end' }, children: "dispatchEvent(new Event('whole'))", injectTo: 'body' },
	]
}

/** The fonts of the first screen, asked for with the page: the content is there before the styles say it needs them,
    and would show in another font first */
const FIRST_FONTS = ['big-shoulders-display-latin-900-normal', 'geist-latin-500-normal', 'geist-mono-latin-400-normal']

export function preloads(files: string[]): HtmlTagDescriptor[] {
	return FIRST_FONTS.map((font) => {
		const file = files.find((name) => name.includes(`/${font}-`) && name.endsWith('.woff2'))
		if (!file) throw new Error(`page-head: the build has no ${font}`)
		return link({ rel: 'preload', href: `/${file}`, as: 'font', type: 'font/woff2', crossorigin: '' })
	})
}

export function pageHead(): Plugin {
	return {
		name: 'page-head',
		transformIndexHtml: {
			order: 'pre',
			handler(html) {
				const lang = /<html lang="(\w+)"/.exec(html)?.[1] ?? ''
				if (!(lang in PAGES)) throw new Error(`page-head: no text for <html lang="${lang}">`)
				return { html, tags: headTags(lang as Lang) }
			},
		},
	}
}

/** After the build, when the fonts have their final names */
export function preloadFonts(): Plugin {
	return {
		name: 'preload-fonts',
		transformIndexHtml: { order: 'post', handler: (_, { bundle }) => (bundle ? preloads(Object.keys(bundle)) : []) },
	}
}
