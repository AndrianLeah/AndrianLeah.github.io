// The page's content in one language: the words of text.en.ts or text.it.ts, joined with what both share. Components
// ask for it with useContent() and only lay it out.
import { pad2 } from '../lib/format'
import { apkUrl, BOOKS, GITHUB, OWNER, releasesUrl, repoUrl, siteUrl, TV_APPS, WEB, type BookId, type TvAppId, type WebId } from './projects'
import en, { type Text } from './text.en'
import it from './text.it'

const TEXTS = { en, it } satisfies Record<string, Text>
export type Lang = keyof typeof TEXTS

/** Every language's page, for the switch in the top bar */
export const LANGS: readonly { lang: Lang; label: string; path: string }[] = [
	{ lang: 'en', label: 'EN', path: '/' },
	{ lang: 'it', label: 'IT', path: '/it/' },
]
export const isLang = (value: string): value is Lang => Object.hasOwn(TEXTS, value)

export const LINKEDIN = 'https://www.linkedin.com/in/andrian-leah/'
export const SOURCE = `${GITHUB}/${OWNER}.github.io`

// The designed CV (this site's design system, one A4 page) and its ATS version (one column, plain structure)
const CV: Record<Lang, { name: string; design: string; ats: string }> = {
	en: { name: 'English', design: '/cv/Andrian_Leah_CV_EN_Design.pdf', ats: '/cv/Andrian_Leah_CV_EN_ATS.pdf' },
	it: { name: 'Italiano', design: '/cv/Andrian_Leah_CV_IT_Design.pdf', ats: '/cv/Andrian_Leah_CV_IT_ATS.pdf' },
}

export type SectionId = keyof Text['sections']
export type ChapterId = keyof Text['workflow']['chapters']
export type CardId = keyof Text['work']['cards']
export type Tech = keyof Text['stack']['where']
type StackGroup = keyof Text['stack']['groups']

const CARD_LINKS: Partial<Record<CardId, string>> = { opmd: 'https://github.com/onpage-dev/op-media-downloader' }

/** The spacing scale of tokens.css in px, a square each on Card A */
const SCALE = [2, 4, 8, 12, 16, 24, 32, 40] as const
/** The bars of Card B's Gantt, in weeks from its first line: 2.5 is half way through the third. The last is still planned */
const BARS = [
	{ from: 0, to: 2, tone: 'accent' },
	{ from: 1, to: 2.5, tone: 'ink' },
	{ from: 2, to: 3.5, tone: 'accent' },
	{ from: 3, to: 5, tone: 'planned' },
] as const

export type LogTone = 'cmd' | 'dim' | 'ok' | 'accent'
export type LogLine = readonly [text: string, tone: LogTone]
/** The terminal lines under each chapter: the same in both languages, as a real terminal prints them */
const LOGS: Record<ChapterId, readonly LogLine[]> = {
	lock: [
		['$ vitest run --project characterization', 'cmd'],
		['› data-manager/table         42 cases recorded', 'dim'],
		['› e2e: data-manager stories  11 flows recorded', 'dim'],
		['✓ baseline locked            0 failures', 'ok'],
	],
	mockup: [
		['$ figcraft design.sync --from code', 'cmd'],
		['› 99 components in step with the library', 'dim'],
		['› mockup  Data Manager · Table  (light, dark, mobile)', 'dim'],
		['✓ reviewed and approved', 'ok'],
	],
	build: [
		['$ claude implement data-manager/table', 'cmd'],
		['› reading the mockup       Data Manager · Table', 'dim'],
		['› design system            6 components, no new ones', 'dim'],
		['✓ design-system check      0 issues', 'ok'],
		['✓ unit tests               passed', 'ok'],
		['› ready for review', 'accent'],
	],
	test: [
		['$ playwright test --project ui', 'cmd'],
		['› 11 flows, light and dark', 'dim'],
		['✓ passed                   0 regressions', 'ok'],
	],
	review: [
		['› huge projects, empty projects, eight languages', 'dim'],
		['› read-only roles, long names, missing fields', 'dim'],
		['✓ mockup updated            ready to ship', 'ok'],
	],
}

const STACK: Record<StackGroup, readonly Tech[]> = {
	front: ['Vue 3', 'React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Sass', 'Vue Router', 'vue-i18n', 'Angular', 'RxJS', 'Ionic'],
	rich: ['Konva', 'ECharts', 'Three.js', 'Tiptap', 'Monaco Editor', 'PDF.js'],
	testing: ['Vitest', 'Playwright'],
	desktop: ['Electron', 'Tauri', 'Cloudflare Workers', 'Yjs', 'WebRTC'],
	ai: ['Claude Code', 'MCP', 'FigCraft', 'Design systems'],
}
/** Phones show a shorter stack: these groups, without these libraries */
const PHONE_GROUPS: readonly StackGroup[] = ['front', 'testing', 'desktop']
const PHONE_SKIPS: readonly Tech[] = ['Vue Router', 'vue-i18n']

const TILES: Record<keyof Text['about']['tiles'], string> = { keyboards: '04', languages: '03', pc: '01', travel: '✈', guitar: '♪', food: '∞' }

/** An object's keys in the order they are written, typed: the order the page shows them in */
const keys = <T extends object>(record: T) => Object.keys(record) as (keyof T & string)[]

function createProjects(t: Text) {
	const ids = [...keys(BOOKS), ...keys(TV_APPS), ...keys(WEB)]
	const number = (id: BookId | TvAppId | WebId) => pad2(ids.indexOf(id) + 1)
	return {
		books: keys(BOOKS).map((id) => {
			const { main, ...book } = BOOKS[id]
			return {
				...book, ...t.guides.books[id], repo: id, number: number(id),
				links: [
					{ label: t.guides.links[main], href: main === 'site' ? siteUrl(id) : releasesUrl(id) },
					{ label: t.guides.links.github, href: repoUrl(id) },
				],
			}
		}),
		tvApps: keys(TV_APPS).map((id) => {
			const app = TV_APPS[id]
			return { ...app, ...t.tv.apps[id], id, number: number(id), apkHref: apkUrl(app.repo, app.apk), siteHref: siteUrl(app.repo) }
		}),
		web: keys(WEB).map((id) => ({ ...WEB[id], text: t.guides.more[id], opens: t.guides.opens[WEB[id].opens], repo: id, number: number(id), href: siteUrl(id) })),
	}
}

/** Everything the page shows in one language */
export function createContent(lang: Lang) {
	const t: Text = TEXTS[lang]
	const { info, ...hero } = t.hero
	const { cards, visual, ...work } = t.work
	const { chapters, ...workflow } = t.workflow
	const { books: _books, more: _more, opens: _opens, ...guides } = t.guides
	const { apps: _apps, ...tv } = t.tv
	const { groups, where, ...stack } = t.stack
	const { tiles, ...about } = t.about
	return {
		lang,
		ui: t.ui,
		params: t.params,
		/** In page order: a section's number is its place, the intro is 00 */
		sections: keys(t.sections).map((id, i) => ({ id, number: pad2(i), label: t.sections[id] })),
		nav: keys(t.nav).map((id) => ({ id, label: t.nav[id] })),
		hero: { ...hero, info: keys(info).map((id) => ({ id, ...info[id] })) },
		work: { ...work, visual: { ...visual, scale: SCALE, bars: BARS }, cards: keys(cards).map((id) => ({ id, ...cards[id], href: CARD_LINKS[id] })) },
		workflow: { ...workflow, chapters: keys(chapters).map((id) => ({ id, ...chapters[id], log: LOGS[id] })) },
		guides,
		book: t.book,
		tv,
		...createProjects(t),
		stack: {
			...stack,
			/** Each technology names where I used it, and a line never starts with the dot between two places */
			groups: keys(groups).map((id) => ({ id, label: groups[id], items: STACK[id].map((name) => ({ name, where: where[name].replaceAll(' ·', '\u00a0·') })) })),
			phone: PHONE_GROUPS.map((id) => ({ id, label: groups[id], items: STACK[id].filter((name) => !PHONE_SKIPS.includes(name)) })),
		},
		about: { ...about, tiles: keys(tiles).map((id) => ({ id, big: TILES[id], label: tiles[id] })) },
		contact: t.contact,
		/** The page's own language first */
		cvs: [...LANGS].sort((a, b) => Number(b.lang === lang) - Number(a.lang === lang)).map((l) => ({ lang: l.lang, ...CV[l.lang] })),
		colophon: keys(t.colophon).map((id) => ({ id, ...t.colophon[id] })),
	}
}

export type Content = ReturnType<typeof createContent>
export type Book = Content['books'][number]
export type TvApp = Content['tvApps'][number]
