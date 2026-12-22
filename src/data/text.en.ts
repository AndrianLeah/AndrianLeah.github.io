// Everything the English page says. text.it.ts has the same shape in Italian; content.ts adds what both
// languages share (links, covers, numbers, the terminal logs) and picks one from <html lang>.

const en = {
	/** The section names, in page order: the top bar's counter reads "§ NN NAME · P. n/7" from them */
	sections: ['INTRO', 'WORK', 'WORKFLOW', 'FIELD GUIDES', 'STACK', 'OFF THE GRID', 'CONTACT'],
	/** Top bar links: work, workflow, field guides, about */
	nav: ['WORK', 'WORKFLOW', 'PROJECTS', 'ABOUT'],

	ui: {
		skip: 'Skip to the content',
		sectionsLabel: 'Sections',
		available: '■ AVAILABLE',
		parameters: 'Parameters',
		menu: 'MENU',
		sheetSections: 'SECTIONS',
		close: 'CLOSE ✕',
		language: 'Language',
		/** The redlines' width label: "587 · 5 COLUMNS" */
		columns: (n: number): string => (n === 1 ? 'COLUMN' : 'COLUMNS'),
	},

	params: {
		label: "Parameters: the page's design tokens",
		title: 'PARAMETERS',
		live: 'TOKENS · LIVE',
		accent: 'ACCENT',
		accentLabel: 'Accent',
		accents: { blue: 'Electric blue', red: 'Signal red', lime: 'Lime', ink: 'Ink' },
		radius: 'RADIUS',
		radiusLabel: 'Corner radius',
		grid: 'GRID OVERLAY',
		gridLabel: 'Grid overlay',
		notes: 'MARGIN NOTES',
		notesLabel: 'Margin notes',
		theme: 'THEME',
		themeLabel: 'Theme',
		on: 'ON',
		off: 'OFF',
		themes: { light: 'LIGHT', dark: 'DARK' },
	},

	hero: {
		heading: 'Andrian Leah, Lead UI Developer at On Page',
		role: ['LEAD UI DEVELOPER', 'AT ON PAGE — SAAS PIM'],
		numbers: '3,000+ USERS · 99 COMPONENTS · 10,000+ COMMITS',
		/** Role, base, status */
		info: [
			{ label: 'ROLE', text: 'Lead UI Developer at On Page. I own the whole interface of a SaaS PIM.' },
			{ label: 'BASE', text: 'Rimini, Italy · 44.06°N 12.57°E. RO · IT · EN.' },
			{ label: 'STATUS', text: 'Open to full-time, fully remote roles as an employee.' },
		],
		hire: 'Hire me on LinkedIn ↗',
		intro:
			'I design and build interfaces the way a grid works: every element has a place, a reason and a token. I completed a 99-component design system and rebuilt a whole product on it, and I designed the AI-assisted workflow my team now builds with.',
		note: 'NOTE — Big Shoulders Display, 900. Condensed, so the name fills ten of twelve columns without a break.',
		/** Phones (Mobile · Light): shorter copy, no ROLE item */
		short: {
			numbers: ['3,000+ USERS · 99 COMPONENTS', '10,000+ COMMITS'],
			base: 'Rimini, Italy. RO · IT · EN.',
			intro: 'I design and build interfaces the way a grid works: every element has a place, a reason and a token.',
		},
	},

	work: {
		/** A "\n" in a title is a space on desktop and the mockup's line break on phones */
		title: 'Work at\nOn Page',
		note: 'On Page is a SaaS PIM with 3,000+ users at its business customers. In an R&D team of four, I own the whole interface, from requirements and UX to the design system, the code and the tests.',
		shortNote: 'A SaaS PIM with 3,000+ users. In an R&D team of four, I own the whole interface.',
		/** Design system, complex modules, open source */
		cards: [
			{
				label: 'A / DESIGN SYSTEM',
				title: '99 COMPONENTS, ONE PRODUCT',
				text: 'I took an agency’s starting point, completed it for every real case it missed, and rebuilt the app on it: about 450k lines of Vue 3 and TypeScript. Every new page follows it.',
				short: 'I completed an agency’s starting point for every real case, and rebuilt the app on it.',
				meta: '8 LANGUAGES · LIGHT + DARK',
			},
			{
				label: 'B / COMPLEX MODULES',
				title: 'BEYOND THE CORE PIM',
				text: 'Ticketing, Gantt planning, and a no-code template builder that renders PIM data with loops and conditions, on a PDF rendering engine I wrote almost entirely.',
				short: 'Ticketing, Gantt planning and a no-code template builder that prints to PDF.',
				meta: 'TICKETS · GANTT · TEMPLATES · PDF',
			},
			{
				label: 'C / OPEN SOURCE',
				title: 'ON PAGE MEDIA DOWNLOADER',
				text: 'Keeps folders in sync with a project’s media, for business customers. I built it in Electron, then led its move to Tauri: agents wrote the Rust from my design.',
				short: 'Electron, then Tauri with a Rust core written by agents from my design.',
				meta: 'GITHUB ↗',
			},
		],
		/** The words inside the cards' little drawings of On Page */
		visual: {
			save: 'Save',
			cancel: 'Cancel',
			status: 'Status: In review',
			views: ['List', 'Cards', 'Table', 'Pivot'],
			spacing: '← 8 →   ↕ 12\nscale: 2 4 8 12 16 24 32 40',
			weeks: 'W49   W50   W51   W52   W01',
			ticket: 'TICKET',
			ticketText: 'Template builder · print layout',
			migrationMeta: '200+ TESTS · SIGNED MACOS BUILDS · PROVENANCE',
		},
	},

	workflow: {
		title: 'The workflow',
		note: 'An AI-assisted way to build UI that I designed, so colleagues who touch the front end now and then still ship consistent pages. All three of my R&D colleagues work this way.',
		contents: 'CONTENTS',
		tabsLabel: 'Chapters of the workflow',
		ch: 'CH.',
		chapter: 'CHAPTER',
		margin: 'NOTE — The chapters are tabs: arrow keys move between them, the panel follows.',
		chapters: [
			{
				title: 'Lock the behaviour',
				heading: 'LOCK THE BEHAVIOUR',
				text: 'Before anything changes, the current behaviour is analysed and pinned down with characterization tests, unit and end-to-end, so a redesign can’t quietly change what the product does.',
				short: 'Characterization tests, unit and end-to-end, pin down the current behaviour, so a redesign can’t quietly change it.',
			},
			{
				title: 'Mock it up in FigCraft',
				heading: 'MOCK IT UP',
				text: 'AI drafts the mockups in FigCraft on a copy of the design system, which a generator keeps in step with the code; then I refine them by hand. The approved mockup is the specification.',
				short: 'AI drafts the mockups in FigCraft on the design system; I refine them by hand. The approved mockup is the specification.',
			},
			{
				title: 'Agents build it',
				heading: 'AGENTS BUILD IT',
				text: 'AI agents implement the new UI from the approved mockup and the design system. Claude Code skills, a dedicated agent and an automated design-system check keep every edit inside the system.',
				short: 'Agents implement the UI from the approved mockup and the design system; skills, an agent and a design-system check keep every edit inside it.',
			},
			{
				title: 'Run it end to end',
				heading: 'RUN IT END TO END',
				text: 'The Playwright end-to-end tests run against the new UI, and are updated only where the experience changes on purpose.',
				short: '',
			},
			{
				title: 'Review the edge cases',
				heading: 'REVIEW THE EDGE CASES',
				text: 'I check the projects with unusual data by hand, and the mockup gets updated with whatever the implementation taught us.',
				short: '',
			},
		],
		footnote: 'Agents work with real data through the product’s MCP server, and drive the design tools through MCP too.',
	},

	guides: {
		title: 'Field guides',
		note: 'Small tools for my own work and hobbies, AI-heavy by design: I set the workflow and the architecture, agents write the code, I review every choice.',
		hint: '← → / 1–4 select  ·  ENTER or click flips  ·  the crosshair snaps to the grid',
		pager: 'SWIPE · TAP TO FLIP',
		also: 'ALSO ON GITHUB',
		live: 'STARS AND RELEASES ARE LIVE FROM GITHUB',
		demo: 'DEMO ↗',
		/** One AI Memory, Craft MCP Hub, AI Remove, AI Account Manager; `links` names the cover's two buttons */
		books: [
			{
				tagline: 'Tell one AI. They all remember.',
				blurb: 'One shared memory for every AI assistant: Markdown notes in your private GitHub, served from your own Cloudflare account.',
				why: 'Built because five AI accounts each kept their own rules. Now they all follow mine.',
				built: 'Workers · TypeScript · React',
				links: ['Website', 'GitHub'],
			},
			{
				tagline: 'One server per app. Every AI client.',
				blurb: 'An unofficial MCP hub for the ArtCraft apps: one shared, windowless MCP server per app, for every AI client session.',
				why: 'Built to drive the ArtCraft suite from agents; colleagues set up the whole design workflow in one click.',
				built: 'Rust · MCP',
				links: ['Releases', 'GitHub'],
			},
			{
				tagline: 'Take it out. Keep the RAW.',
				blurb: 'Removes objects, people and reflections from photos with local AI models, inside LightCraft and Chromaforge or on its own, written back into a RAW DNG.',
				why: 'Built for editing my own travel photos.',
				built: 'Python · local AI · DNG',
				links: ['Releases', 'GitHub'],
			},
			{
				tagline: 'Every account open. No signing out.',
				blurb: 'An unofficial desktop app that keeps several Claude, Codex or VS Code accounts open at the same time, each signed in just once.',
				why: 'Built to keep work and personal open side by side, without signing out of either.',
				built: 'Rust · Tauri · TypeScript',
				links: ['Releases', 'GitHub'],
			},
		],
		/** Meshboard, String Tuner */
		more: [
			'A whiteboard for team calls with no server and no accounts, synced browser to browser.',
			'A chromatic tuner for the web and Android, mostly a test of how far agents could take an app alone.',
		],
	},

	/** The TV in 03: my Android TV apps on Lanternfish Launcher's home */
	tv: {
		head: 'INSTALLED ON MY TV',
		headLong: 'ANDROID TV · VERSIONS ARE LIVE FROM GITHUB',
		headShort: 'ANDROID TV',
		/** The keys, on one line under the TV or listed beside the remote */
		hint: ['← → move', 'OK or click opens an app', 'BACK goes home', '⏻ plays the start again'],
		tap: 'TAP AN APP ON THE TV TO OPEN IT',
		tapBack: 'TAP THE SCREEN TO GO BACK',
		open: 'OK → OPEN',
		screen: 'My TV, on Lanternfish Launcher’s home',
		openApp: (name: string): string => `Open ${name}`,
		back: 'Back to the home',
		shown: (name: string | null): string => (name ? `${name} is open` : 'The home'),
		starting: 'The TV is starting',
		remote: 'Remote',
		keys: { left: 'Left', right: 'Right', ok: 'OK', back: 'BACK', power: 'Play the start again' },
		apk: 'APK ↓',
		site: 'SITE ↗',
		/** Lanternfish Launcher, Lanternfish Icon Pack, Xtra TV */
		apps: [
			{ text: 'The home itself: a launcher I fill myself, with big names, Material shapes and a photo screensaver.', tags: 'KOTLIN · COMPOSE FOR TV' },
			{ text: 'Every icon on that home: one-colour icons for the TV apps I use, and a screen to ask for new ones.', tags: 'KOTLIN · VECTOR ICONS' },
			{ text: 'Twitch for the remote, with no ads: live channels, past broadcasts and the chat with its custom emotes.', tags: 'KOTLIN · COMPOSE · MEDIA3' },
		],
	},

	book: {
		guide: 'field guide',
		series: 'FIELD GUIDE',
		tag: (flipped: boolean): string => (flipped ? 'FRONT' : 'BACK COVER'),
		showBack: 'show the back cover',
		showFront: 'show the front cover',
		front: '↺ FRONT',
		stars: 'STARS',
		builtWith: 'BUILT WITH',
		latest: 'LATEST',
	},

	stack: {
		title: 'Stack',
		note: 'What I build with. Point at a technology, or tab to it, to see where I used it.',
		groups: { front: 'FRONT END', rich: 'RICH INTERFACES', testing: 'TESTING', desktop: 'DESKTOP & BACK END', ai: 'AI & DESIGN' },
		/** Where I used each technology: the stack section shows it on hover and focus */
		where: {
			'Vue 3': 'On Page · Media Downloader · String Tuner · this page',
			React: 'One AI Memory',
			TypeScript: 'everywhere in the browser',
			Vite: 'On Page · One AI Memory · Meshboard · this page',
			'Tailwind CSS': 'On Page',
			Sass: 'On Page',
			'Vue Router': 'On Page',
			'vue-i18n': 'On Page, in eight languages',
			Angular: 'BCSoft, Mobimentum and Gruppo Euris, 2018–2021',
			RxJS: 'Mobimentum and Gruppo Euris',
			Ionic: 'hybrid mobile apps at Mobimentum and Gruppo Euris',
			Konva: 'On Page’s template builder canvas',
			ECharts: 'On Page dashboards',
			'Three.js': 'On Page',
			Tiptap: 'On Page’s rich text',
			'Monaco Editor': 'On Page',
			'PDF.js': 'On Page’s PDF previews',
			Vitest: 'On Page · Meshboard · String Tuner',
			Playwright: 'On Page · Meshboard · AI Account Manager',
			Electron: 'Media Downloader 1.x',
			Tauri: 'Media Downloader 2.0 · AI Account Manager',
			'Cloudflare Workers': 'One AI Memory',
			Yjs: 'Meshboard',
			WebRTC: 'Meshboard',
			'Claude Code': 'skills and agents, at work and at home',
			MCP: 'On Page · Craft MCP Hub · One AI Memory',
			FigCraft: 'every mockup, this page included',
			'Design systems': 'On Page · Meshboard · this page',
		} as Record<string, string>,
	},

	about: {
		title: 'Off\nthe grid',
		note: 'Precise and analytical at work; away from the keyboard, mostly family.',
		short: 'I live in Rimini with my family. Travel, photos, guitar, four hand-built keyboards, good food and wine.',
		text: [
			'I live in Rimini with my family, and I speak Romanian, Italian and English.',
			'I love travelling and seeing other places, and I photograph those trips: my family, landscapes, architecture. I pick up the guitar now and then, I’ve assembled four mechanical keyboards and my own PC, and a good dinner with good wine is all I ask from an evening out.',
		],
		/** Keyboards, languages, PC, travel, guitar, food */
		tiles: ['KEYBOARDS BUILT', 'LANGUAGES · RO IT EN', 'PC BUILT BY HAND', 'TRAVEL · PHOTOS', 'ELECTRIC + ACOUSTIC', 'GOOD FOOD, GOOD WINE'],
	},

	contact: {
		label: '06 / CONTACT',
		big: 'Hiring\na UI lead?',
		block: ['Open to full-time, fully remote roles as an employee.', 'Rimini, Italy — not relocating.'],
		blockShort: 'Open to full-time, fully remote roles. Rimini, not relocating.',
		write: 'Write me on LinkedIn ↗',
		cvText: "Download my CV as a PDF, one A4 page in this site's style:",
		ats: 'ATS version, one column:',
		source: 'SOURCE ↗',
		top: 'TOP ↑',
		sourceLong: 'SOURCE ON GITHUB ↗',
		topLong: 'BACK TO TOP ↑',
	},

	colophon: [
		['TYPE', 'Big Shoulders Display, Geist, Geist Mono; Instrument Serif on the covers.'],
		['GRID', '12 columns of 90 px, 24 px gutters, 48 px margins.'],
		['BUILT', 'Vue 3, TypeScript and Vite. Designed in FigCraft first.'],
		['COVERS', 'Engravings from each project’s own icon.'],
	],
}

export type Text = typeof en
export default en
