// Everything the page says lives here, so the components only lay it out.

import squirrel from '../assets/covers/squirrel.webp'
import octopus from '../assets/covers/octopus.webp'
import raccoon from '../assets/covers/raccoon.webp'
import meshboardIcon from '../assets/icons/meshboard.webp'
import stringTunerIcon from '../assets/icons/string-tuner.webp'

export const OWNER = 'AndrianLeah'
export const LINKEDIN = 'https://www.linkedin.com/in/andrian-leah/'
export const GITHUB = `https://github.com/${OWNER}`
export const SOURCE = `https://github.com/${OWNER}/${OWNER}.github.io`
// The designed CV (this site's design system, one A4 page) and its ATS version (one column, plain structure)
export const CV = {
	en: '/cv/Andrian_Leah_CV_EN_Design.pdf',
	it: '/cv/Andrian_Leah_CV_IT_Design.pdf',
	ats: { en: '/cv/Andrian_Leah_CV_EN_ATS.pdf', it: '/cv/Andrian_Leah_CV_IT_ATS.pdf' },
}

/** The page's sections, in order: the top bar's counter reads "§ NN NAME · P. n/7" from them */
export const SECTIONS = [
	{ id: 'top', label: 'HERO' },
	{ id: 'work', label: 'WORK' },
	{ id: 'workflow', label: 'WORKFLOW' },
	{ id: 'guides', label: 'FIELD GUIDES' },
	{ id: 'stack', label: 'STACK' },
	{ id: 'about', label: 'OFF THE GRID' },
	{ id: 'contact', label: 'CONTACT' },
] as const

export const NAV = [
	{ id: 'work', label: 'WORK' },
	{ id: 'workflow', label: 'WORKFLOW' },
	{ id: 'guides', label: 'PROJECTS' },
	{ id: 'about', label: 'ABOUT' },
]

export const HERO = {
	role: ['LEAD UI DEVELOPER', 'AT ON PAGE — SAAS PIM'],
	numbers: '3,000+ USERS · 99 COMPONENTS · 10,000+ COMMITS',
	info: [
		{ label: 'ROLE', text: 'Lead UI Developer at On Page. I own the whole interface of a SaaS PIM.' },
		{ label: 'BASE', text: 'Rimini, Italy · 44.06°N 12.57°E. RO · IT · EN.' },
		{ label: 'STATUS', text: 'Open to full-time, fully remote roles as an employee.' },
	],
	intro:
		'I design and build interfaces the way a grid works: every element has a place, a reason and a token. I completed a 99-component design system and rebuilt a whole product on it, and I designed the AI-assisted workflow my team now builds with.',
	/** Phones (Mobile · Light): shorter copy, no ROLE item */
	short: {
		numbers: ['3,000+ USERS · 99 COMPONENTS', '10,000+ COMMITS'],
		base: 'Rimini, Italy. RO · IT · EN.',
		intro: 'I design and build interfaces the way a grid works: every element has a place, a reason and a token.',
	},
}

export const WORK = {
	note: 'On Page is a SaaS PIM with 3,000+ users at its business customers. In an R&D team of four, I own the whole interface, from requirements and UX to the design system, the code and the tests.',
	shortNote: 'A SaaS PIM with 3,000+ users. In an R&D team of four, I own the whole interface.',
	cards: [
		{
			key: 'ds',
			label: 'A / DESIGN SYSTEM',
			title: '99 COMPONENTS, ONE PRODUCT',
			text: 'I took an agency’s starting point, completed it for every real case it missed, and rebuilt the app on it: about 450k lines of Vue 3 and TypeScript. Every new page follows it.',
			short: 'I completed an agency’s starting point for every real case, and rebuilt the app on it.',
			meta: '8 LANGUAGES · LIGHT + DARK',
		},
		{
			key: 'modules',
			label: 'B / COMPLEX MODULES',
			title: 'BEYOND THE CORE PIM',
			text: 'Ticketing, Gantt planning, and a no-code template builder that renders PIM data with loops and conditions, on a PDF rendering engine I wrote almost entirely.',
			short: 'Ticketing, Gantt planning and a no-code template builder that prints to PDF.',
			meta: 'TICKETS · GANTT · TEMPLATES · PDF',
		},
		{
			key: 'opmd',
			label: 'C / OPEN SOURCE',
			title: 'ON PAGE MEDIA DOWNLOADER',
			text: 'Keeps folders in sync with a project’s media, for business customers. I built it in Electron, then led its move to Tauri: agents wrote the Rust from my design.',
			short: 'Electron, then Tauri with a Rust core written by agents from my design.',
			meta: 'GITHUB ↗',
			href: 'https://github.com/onpage-dev/op-media-downloader',
		},
	],
}

export const WORKFLOW = {
	note: 'An AI-assisted way to build UI that I designed, so colleagues who touch the front end now and then still ship consistent pages. All three of my R&D colleagues work this way.',
	chapters: [
		{
			title: 'Lock the behaviour',
			heading: 'LOCK THE BEHAVIOUR',
			text: 'Before anything changes, the current behaviour is analysed and pinned down with characterization tests, unit and end-to-end, so a redesign can’t quietly change what the product does.',
			short: 'Characterization tests, unit and end-to-end, pin down the current behaviour, so a redesign can’t quietly change it.',
			log: [
				['$ vitest run --project characterization', 'cmd'],
				['› data-manager/table        42 cases recorded', 'dim'],
				['› e2e: data-manager stories  11 flows recorded', 'dim'],
				['✓ baseline locked            0 failures', 'ok'],
			],
		},
		{
			title: 'Mock it up in FigCraft',
			heading: 'MOCK IT UP',
			text: 'AI drafts the mockups in FigCraft on a copy of the design system, which a generator keeps in step with the code; then I refine them by hand. The approved mockup is the specification.',
			short: 'AI drafts the mockups in FigCraft on the design system; I refine them by hand. The approved mockup is the specification.',
			log: [
				['$ figcraft design.sync --from code', 'cmd'],
				['› 99 components in step with the library', 'dim'],
				['› mockup  Data Manager · Table  (light, dark, mobile)', 'dim'],
				['✓ reviewed and approved', 'ok'],
			],
		},
		{
			title: 'Agents build it',
			heading: 'AGENTS BUILD IT',
			text: 'AI agents implement the new UI from the approved mockup and the design system. Claude Code skills, a dedicated agent and an automated design-system check keep every edit inside the system.',
			short: 'Agents implement the UI from the approved mockup and the design system; skills, an agent and a design-system check keep every edit inside it.',
			log: [
				['$ claude implement data-manager/table', 'cmd'],
				['› reading the mockup        Data Manager · Table', 'dim'],
				['› design system            6 components, no new ones', 'dim'],
				['✓ design-system check      0 issues', 'ok'],
				['✓ unit tests               passed', 'ok'],
				['› ready for review', 'accent'],
			],
		},
		{
			title: 'Run it end to end',
			heading: 'RUN IT END TO END',
			text: 'The Playwright end-to-end tests run against the new UI, and are updated only where the experience changes on purpose.',			log: [
				['$ playwright test --project ui', 'cmd'],
				['› 11 flows, light and dark', 'dim'],
				['✓ passed                   0 regressions', 'ok'],
			],
		},
		{
			title: 'Review the edge cases',
			heading: 'REVIEW THE EDGE CASES',
			text: 'I check the projects with unusual data by hand, and the mockup gets updated with whatever the implementation taught us.',			log: [
				['› huge projects, empty projects, eight languages', 'dim'],
				['› read-only roles, long names, missing fields', 'dim'],
				['✓ mockup updated            ready to ship', 'ok'],
			],
		},
	],
	footnote: 'Agents work with real data through the product’s MCP server, and drive the design tools through MCP too.',
}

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

export const GUIDES: Guide[] = [
	{
		repo: 'one-ai-memory',
		number: '01',
		title: ['One AI', 'Memory'],
		tagline: 'Tell one AI. They all remember.',
		colour: '#6875E8',
		ink: false,
		art: squirrel,
		artBox: { x: 50, y: 108, size: 253 },
		blurb: 'One shared memory for every AI assistant: Markdown notes in your private GitHub, served from your own Cloudflare account.',
		why: 'Built because five AI accounts each kept their own rules. Now they all follow mine.',
		built: 'Workers · TypeScript · React',
		links: [
			{ label: 'Website', href: 'https://andrianleah.github.io/one-ai-memory/' },
			{ label: 'GitHub', href: `${GITHUB}/one-ai-memory` },
		],
	},
	{
		repo: 'craft-mcp-hub',
		number: '02',
		title: ['Craft', 'MCP Hub'],
		tagline: 'One server per app. Every AI client.',
		colour: '#1BA572',
		ink: false,
		art: octopus,
		artBox: { x: 30, y: 106, size: 252 },
		blurb: 'An unofficial MCP hub for the ArtCraft apps: one shared, windowless MCP server per app, for every AI client session.',
		why: 'Built to drive the ArtCraft suite from agents; colleagues set up the whole design workflow in one click.',
		built: 'Rust · MCP',
		links: [
			{ label: 'Releases', href: `${GITHUB}/craft-mcp-hub/releases` },
			{ label: 'GitHub', href: `${GITHUB}/craft-mcp-hub` },
		],
	},
	{
		repo: 'ai-remove-lightcraft',
		number: '03',
		title: ['AI', 'Remove'],
		tagline: 'Take it out. Keep the RAW.',
		colour: '#F5C518',
		ink: true,
		art: raccoon,
		artBox: { x: 37, y: 136, size: 230 },
		blurb: 'Removes objects, people and reflections from photos with local AI models, inside LightCraft and Chromaforge or on its own, written back into a RAW DNG.',
		why: 'Built for editing my own travel photos.',
		built: 'Python · local AI · DNG',
		links: [
			{ label: 'Releases', href: `${GITHUB}/ai-remove-lightcraft/releases` },
			{ label: 'GitHub', href: `${GITHUB}/ai-remove-lightcraft` },
		],
	},
]

export const MORE = [
	{
		repo: 'meshboard',
		number: '04',
		name: 'MESHBOARD',
		icon: meshboardIcon,
		text: 'A whiteboard for team calls with no server and no accounts, synced browser to browser.',
		tags: 'YJS · WEBRTC · TS',
		href: 'https://andrianleah.github.io/meshboard/',
	},
	{
		repo: 'String-Tuner',
		number: '05',
		name: 'STRING TUNER',
		icon: stringTunerIcon,
		text: 'A chromatic tuner for the web and Android, mostly a test of how far agents could take an app alone.',
		tags: 'VUE · CAPACITOR',
		href: 'https://andrianleah.github.io/String-Tuner/',
	},
]

/** Each technology names where I used it: the stack section shows it on hover and focus */
export const STACK: { group: string; items: [string, string][] }[] = [
	{
		group: 'FRONT END',
		items: [
			['Vue 3', 'On Page · Media Downloader · String Tuner · this page'],
			['React', 'One AI Memory'],
			['TypeScript', 'everywhere in the browser'],
			['Vite', 'On Page · One AI Memory · Meshboard · this page'],
			['Tailwind CSS', 'On Page'],
			['Sass', 'On Page'],
			['Vue Router', 'On Page'],
			['vue-i18n', 'On Page, in eight languages'],
			['Angular', 'BCSoft, Mobimentum and Gruppo Euris, 2018–2021'],
			['RxJS', 'Mobimentum and Gruppo Euris'],
			['Ionic', 'hybrid mobile apps at Mobimentum and Gruppo Euris'],
		],
	},
	{
		group: 'RICH INTERFACES',
		items: [
			['Konva', 'On Page’s template builder canvas'],
			['ECharts', 'On Page dashboards'],
			['Three.js', 'On Page'],
			['Tiptap', 'On Page’s rich text'],
			['Monaco Editor', 'On Page'],
			['PDF.js', 'On Page’s PDF previews'],
		],
	},
	{ group: 'TESTING', items: [['Vitest', 'On Page · Meshboard · String Tuner'], ['Playwright', 'On Page · Meshboard']] },
	{
		group: 'DESKTOP & BACK END',
		items: [
			['Electron', 'Media Downloader 1.x'],
			['Tauri', 'Media Downloader 2.0'],
			['Cloudflare Workers', 'One AI Memory'],
			['Yjs', 'Meshboard'],
			['WebRTC', 'Meshboard'],
		],
	},
	{
		group: 'AI & DESIGN',
		items: [
			['Claude Code', 'skills and agents, at work and at home'],
			['MCP', 'On Page · Craft MCP Hub · One AI Memory'],
			['FigCraft', 'every mockup, this page included'],
			['Design systems', 'On Page · Meshboard · this page'],
		],
	},
]

/** Phones list a shorter stack as plain text, three groups */
export const STACK_SHORT = [
	['FRONT END', 'Vue 3 · React · TypeScript · Vite · Tailwind CSS · Sass · Angular · RxJS · Ionic'],
	['TESTING', 'Vitest · Playwright'],
	['DESKTOP & BACK END', 'Electron · Tauri · Cloudflare Workers · Yjs · WebRTC'],
] as const

export const ABOUT = {
	note: 'Precise and analytical at work; away from the keyboard, mostly family.',
	short: 'I live in Rimini with my family. Travel, photos, guitar, four hand-built keyboards, good food and wine.',
	text: [
		'I live in Rimini with my family, and I speak Romanian, Italian and English.',
		'I love travelling and seeing other places, and I photograph those trips: my family, landscapes, architecture. I pick up the guitar now and then, I’ve assembled four mechanical keyboards and my own PC, and a good dinner with good wine is all I ask from an evening out.',
	],
	tiles: [
		{ big: '04', label: 'KEYBOARDS BUILT' },
		{ big: '03', label: 'LANGUAGES · RO IT EN' },
		{ big: '01', label: 'PC BUILT BY HAND' },
		{ big: '✈', label: 'TRAVEL · PHOTOS' },
		{ big: '♪', label: 'ELECTRIC + ACOUSTIC' },
		{ big: '∞', label: 'GOOD FOOD, GOOD WINE' },
	],
}

export const COLOPHON = [
	['TYPE', 'Big Shoulders Display, Geist, Geist Mono; Instrument Serif on the covers.'],
	['GRID', '12 columns of 90 px, 24 px gutters, 48 px margins.'],
	['BUILT', 'Vue 3, TypeScript and Vite. Designed in FigCraft first.'],
	['COVERS', 'Engravings from each project’s own icon.'],
] as const
