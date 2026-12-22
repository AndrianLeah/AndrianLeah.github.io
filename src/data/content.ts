// The page's content: the words come from text.en.ts or text.it.ts, picked from <html lang> (/ is English,
// /it/ Italian); this file adds what both languages share, so the components only lay it out.

import squirrel from '../assets/covers/squirrel.webp'
import octopus from '../assets/covers/octopus.webp'
import raccoon from '../assets/covers/raccoon.webp'
import hermitCrab from '../assets/covers/hermit-crab.webp'
import meshboardIcon from '../assets/icons/meshboard.webp'
import stringTunerIcon from '../assets/icons/string-tuner.webp'
import en, { type Text } from './text.en'
import it from './text.it'

export type Lang = 'en' | 'it'
export const LANG: Lang = document.documentElement.lang === 'it' ? 'it' : 'en'
const T: Text = LANG === 'it' ? it : en

/** The two pages, for the language switch in the top bar */
export const LANGS = [
	{ lang: 'en', label: 'EN', href: '/' },
	{ lang: 'it', label: 'IT', href: '/it/' },
] as const

export const UI = T.ui
export const PARAMS_TEXT = T.params
export const BOOK = T.book

export const OWNER = 'AndrianLeah'
export const LINKEDIN = 'https://www.linkedin.com/in/andrian-leah/'
export const GITHUB = `https://github.com/${OWNER}`
export const SOURCE = `https://github.com/${OWNER}/${OWNER}.github.io`
// The designed CV (this site's design system, one A4 page) and its ATS version (one column, plain structure);
// each page lists its own language first
const CV_FILES = {
	en: { name: 'English', design: '/cv/Andrian_Leah_CV_EN_Design.pdf', ats: '/cv/Andrian_Leah_CV_EN_ATS.pdf' },
	it: { name: 'Italiano', design: '/cv/Andrian_Leah_CV_IT_Design.pdf', ats: '/cv/Andrian_Leah_CV_IT_ATS.pdf' },
}
export const CV = (LANG === 'it' ? (['it', 'en'] as const) : (['en', 'it'] as const)).map((lang) => ({ lang, ...CV_FILES[lang] }))

/** The page's sections, in order: the top bar's counter reads "§ NN NAME · P. n/7" from them */
const SECTION_IDS = ['top', 'work', 'workflow', 'guides', 'stack', 'about', 'contact'] as const
export const SECTIONS = SECTION_IDS.map((id, i) => ({ id, label: T.sections[i] }))

const NAV_IDS = ['work', 'workflow', 'guides', 'about'] as const
export const NAV = NAV_IDS.map((id, i) => ({ id, label: T.nav[i] }))

const INFO_KEYS = ['role', 'base', 'status'] as const
export const HERO = { ...T.hero, info: T.hero.info.map((item, i) => ({ ...item, key: INFO_KEYS[i] })) }

const CARDS = [{ key: 'ds' }, { key: 'modules' }, { key: 'opmd', href: 'https://github.com/onpage-dev/op-media-downloader' }]
export const WORK = { ...T.work, cards: T.work.cards.map((c, i) => ({ ...c, ...CARDS[i] })) }

/** The terminal lines under each chapter: the same in both languages, as a real terminal prints them */
const LOGS: [string, string][][] = [
	[
		['$ vitest run --project characterization', 'cmd'],
		['› data-manager/table        42 cases recorded', 'dim'],
		['› e2e: data-manager stories  11 flows recorded', 'dim'],
		['✓ baseline locked            0 failures', 'ok'],
	],
	[
		['$ figcraft design.sync --from code', 'cmd'],
		['› 99 components in step with the library', 'dim'],
		['› mockup  Data Manager · Table  (light, dark, mobile)', 'dim'],
		['✓ reviewed and approved', 'ok'],
	],
	[
		['$ claude implement data-manager/table', 'cmd'],
		['› reading the mockup        Data Manager · Table', 'dim'],
		['› design system            6 components, no new ones', 'dim'],
		['✓ design-system check      0 issues', 'ok'],
		['✓ unit tests               passed', 'ok'],
		['› ready for review', 'accent'],
	],
	[
		['$ playwright test --project ui', 'cmd'],
		['› 11 flows, light and dark', 'dim'],
		['✓ passed                   0 regressions', 'ok'],
	],
	[
		['› huge projects, empty projects, eight languages', 'dim'],
		['› read-only roles, long names, missing fields', 'dim'],
		['✓ mockup updated            ready to ship', 'ok'],
	],
]
export const WORKFLOW = { ...T.workflow, chapters: T.workflow.chapters.map((c, i) => ({ ...c, log: LOGS[i] })) }

export interface Guide {
	repo: string
	number: string
	title: [string, string]
	tagline: string
	colour: string
	ink: boolean
	art: string
	/** Where the engraving sits on the 304 × 400 cover, in cover pixels */
	artBox: { x: number; y: number; size: number }
	blurb: string
	why: string
	built: string
	links: { label: string; href: string }[]
}

const BOOKS = [
	{
		repo: 'one-ai-memory', number: '01', title: ['One AI', 'Memory'] as [string, string], colour: '#6875E8', ink: false,
		art: squirrel, artBox: { x: 50, y: 108, size: 253 },
		links: ['https://andrianleah.github.io/one-ai-memory/', `${GITHUB}/one-ai-memory`],
	},
	{
		repo: 'craft-mcp-hub', number: '02', title: ['Craft', 'MCP Hub'] as [string, string], colour: '#1BA572', ink: false,
		art: octopus, artBox: { x: 30, y: 106, size: 252 },
		links: [`${GITHUB}/craft-mcp-hub/releases`, `${GITHUB}/craft-mcp-hub`],
	},
	{
		repo: 'ai-remove-lightcraft', number: '03', title: ['AI', 'Remove'] as [string, string], colour: '#F5C518', ink: true,
		art: raccoon, artBox: { x: 37, y: 136, size: 230 },
		links: [`${GITHUB}/ai-remove-lightcraft/releases`, `${GITHUB}/ai-remove-lightcraft`],
	},
	{
		repo: 'ai-account-manager', number: '04', title: ['AI Account', 'Manager'] as [string, string], colour: '#F95761', ink: false,
		art: hermitCrab, artBox: { x: 13, y: 132, size: 278 },
		links: [`${GITHUB}/ai-account-manager/releases`, `${GITHUB}/ai-account-manager`],
	},
]
export const GUIDES: Guide[] = BOOKS.map((b, i) => {
	const t = T.guides.books[i]
	return { ...b, ...t, links: b.links.map((href, j) => ({ href, label: t.links[j] })) }
})
export const GUIDES_TEXT = T.guides

export type TvAppId = 'launcher' | 'pack' | 'xtra'

/** My Android TV apps, 05–07 after the books: the TV in 03 runs the launcher, with the pack's icons and Xtra TV on it */
export const TV_APPS = (
	[
		{ id: 'launcher', repo: 'lanternfish-launcher', number: '05', name: 'Lanternfish Launcher', apk: 'lanternfish-launcher.apk' },
		{ id: 'pack', repo: 'lanternfish-icon-pack', number: '06', name: 'Lanternfish Icon Pack', apk: 'lanternfish-icon-pack.apk' },
		{ id: 'xtra', repo: 'xtra-tv', number: '07', name: 'Xtra TV', apk: 'xtra-tv.apk' },
	] as const
).map((a, i) => ({
	...a,
	...T.tv.apps[i],
	apkHref: `${GITHUB}/${a.repo}/releases/latest/download/${a.apk}`,
	siteHref: `https://andrianleah.github.io/${a.repo}/`,
}))
export const TV_TEXT = T.tv

export const MORE = [
	{ repo: 'meshboard', number: '08', name: 'MESHBOARD', icon: meshboardIcon, tags: 'YJS · WEBRTC · TS', href: 'https://andrianleah.github.io/meshboard/' },
	{ repo: 'String-Tuner', number: '09', name: 'STRING TUNER', icon: stringTunerIcon, tags: 'VUE · CAPACITOR', href: 'https://andrianleah.github.io/String-Tuner/' },
].map((m, i) => ({ ...m, text: T.guides.more[i] }))

type StackGroup = keyof Text['stack']['groups']
const STACK_GROUPS: { group: StackGroup; items: string[] }[] = [
	{ group: 'front', items: ['Vue 3', 'React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Sass', 'Vue Router', 'vue-i18n', 'Angular', 'RxJS', 'Ionic'] },
	{ group: 'rich', items: ['Konva', 'ECharts', 'Three.js', 'Tiptap', 'Monaco Editor', 'PDF.js'] },
	{ group: 'testing', items: ['Vitest', 'Playwright'] },
	{ group: 'desktop', items: ['Electron', 'Tauri', 'Cloudflare Workers', 'Yjs', 'WebRTC'] },
	{ group: 'ai', items: ['Claude Code', 'MCP', 'FigCraft', 'Design systems'] },
]
/** Each technology names where I used it: the stack section shows it on hover and focus */
export const STACK = STACK_GROUPS.map((g) => ({
	group: T.stack.groups[g.group],
	items: g.items.map((name) => [name, T.stack.where[name] ?? ''] as [string, string]),
}))
export const STACK_TEXT = T.stack

/** Phones list a shorter stack as plain text, three groups */
export const STACK_SHORT = (
	[
		['front', 'Vue 3 · React · TypeScript · Vite · Tailwind CSS · Sass · Angular · RxJS · Ionic'],
		['testing', 'Vitest · Playwright'],
		['desktop', 'Electron · Tauri · Cloudflare Workers · Yjs · WebRTC'],
	] as [StackGroup, string][]
).map(([g, items]) => [T.stack.groups[g], items] as const)

const TILES = ['04', '03', '01', '✈', '♪', '∞']
export const ABOUT = { ...T.about, tiles: TILES.map((big, i) => ({ big, label: T.about.tiles[i] })) }

export const CONTACT = T.contact
export const COLOPHON = T.colophon
