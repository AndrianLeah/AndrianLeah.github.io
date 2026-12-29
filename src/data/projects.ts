// My projects, the one list the page is built from: what they are called, where they live, what stands for them. Their
// words are in text.en.ts and text.it.ts under the same ids, their stars and versions in github.json, and their numbers
// come from their place here, books first. Adding one is an entry in each of the three; the type check asks for the rest.
import hermitCrab from '../assets/covers/hermit-crab.webp'
import octopus from '../assets/covers/octopus.webp'
import raccoon from '../assets/covers/raccoon.webp'
import squirrel from '../assets/covers/squirrel.webp'
import meshboardIcon from '../assets/icons/meshboard.webp'
import potsyIcon from '../assets/icons/potsy.webp'
import stringTunerIcon from '../assets/icons/string-tuner.webp'
import type github from './github.json'
import type { Text } from './text.en'

export const OWNER = 'AndrianLeah'
export const GITHUB = `https://github.com/${OWNER}`
/** Where GitHub Pages serves each project's own site */
export const PAGES = 'https://andrianleah.github.io'

/** A repository whose numbers github.json keeps */
export type RepoId = keyof (typeof github)['repos']

export type BookId = keyof Text['guides']['books']
export type TvAppId = keyof Text['tv']['apps']
export type WebId = keyof Text['guides']['more']

export interface BookSource {
	title: [string, string]
	colour: string
	/** The title in ink, on covers too light for white */
	ink: boolean
	art: string
	/** Where the engraving sits on the 304 × 400 cover, in cover pixels */
	artBox: { x: number; y: number; size: number }
	/** The back cover's first button; the second is always the repository */
	main: 'site' | 'releases'
}

/** The field guides, by repository */
export const BOOKS: Record<BookId & RepoId, BookSource> = {
	'one-ai-memory': { title: ['One AI', 'Memory'], colour: '#6875E8', ink: false, art: squirrel, artBox: { x: 50, y: 108, size: 253 }, main: 'site' },
	'craft-mcp-hub': { title: ['Craft', 'MCP Hub'], colour: '#1BA572', ink: false, art: octopus, artBox: { x: 30, y: 106, size: 252 }, main: 'site' },
	'ai-remove-lightcraft': { title: ['AI', 'Remove'], colour: '#F5C518', ink: true, art: raccoon, artBox: { x: 37, y: 136, size: 230 }, main: 'site' },
	'ai-account-manager': { title: ['AI Account', 'Manager'], colour: '#F95761', ink: false, art: hermitCrab, artBox: { x: 13, y: 132, size: 278 }, main: 'releases' },
}

/** My Android TV apps: the TV in 03 runs the launcher, with the pack's icons, Xtra TV and Cathode on it. `apk` is the
    release's file, when it isn't named after the repository */
export const TV_APPS: Record<TvAppId, { repo: RepoId; name: string; apk?: string }> = {
	launcher: { repo: 'lanternfish-launcher', name: 'Lanternfish Launcher' },
	pack: { repo: 'lanternfish-icon-pack', name: 'Lanternfish Icon Pack' },
	xtra: { repo: 'xtra-tv', name: 'Xtra TV' },
	// The build for 32-bit processors, which 64-bit TVs run too
	cathode: { repo: 'cathode', name: 'Cathode', apk: 'cathode-armeabi-v7a' },
}

/** What runs in the browser, listed as rows, by repository. `opens` is what its site is: the app itself, or a page about it */
export const WEB: Record<WebId & RepoId, { name: string; icon: string; tags: string; opens: 'demo' | 'site' }> = {
	meshboard: { name: 'MESHBOARD', icon: meshboardIcon, tags: 'YJS · WEBRTC · TS', opens: 'demo' },
	'String-Tuner': { name: 'STRING TUNER', icon: stringTunerIcon, tags: 'VUE · CAPACITOR', opens: 'demo' },
	potsy: { name: 'POTSY', icon: potsyIcon, tags: 'VUE · CLOUDFLARE', opens: 'site' },
}

export const repoUrl = (repo: RepoId) => `${GITHUB}/${repo}`
export const siteUrl = (repo: RepoId) => `${PAGES}/${repo}/`
export const releasesUrl = (repo: RepoId) => `${GITHUB}/${repo}/releases`
/** An app's latest build */
export const apkUrl = (repo: RepoId, file: string = repo) => `${GITHUB}/${repo}/releases/latest/download/${file}.apk`
