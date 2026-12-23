// The parameters panel: the page's tokens, live. Saved in the browser and applied as data attributes on <html>, which
// src/styles/tokens.css answers. src/boot/params.js applies the saved ones before the first paint.
//
// To add a value: add it to the list here, to src/boot/params.js, to tokens.css and, for its name, to both texts.
import { reactive, watch } from 'vue'
import { matches, onMediaChange, QUERY } from '../lib/media'
import { isRecord, readStored, STORAGE, writeStored } from '../lib/storage'
import { repaint } from './repaint'

export const ACCENTS = ['blue', 'red', 'lime', 'ink'] as const
export const RADII = ['0', '2', '8', '16'] as const
export const THEMES = ['light', 'dark'] as const
export type Accent = (typeof ACCENTS)[number]
export type Radius = (typeof RADII)[number]
export type Theme = (typeof THEMES)[number]

/** What the browser's own bars take, --paper in each theme */
export const THEME_COLORS: Record<Theme, string> = { light: '#ecece7', dark: '#0c0c0c' }

export interface Params {
	accent: Accent
	radius: Radius
	grid: boolean
	notes: boolean
	/** Null until the visitor picks one: the page then follows the system, also while it is open */
	theme: Theme | null
}

export const DEFAULTS: Readonly<Params> = { accent: 'blue', radius: '0', grid: true, notes: true, theme: null }

const oneOf = <T extends string>(value: unknown, allowed: readonly T[], fallback: T): T => allowed.find((a) => a === value) ?? fallback
const flag = (value: unknown, fallback: boolean) => (typeof value === 'boolean' ? value : fallback)

/** Whatever was saved, by this version of the page or an older one, as valid parameters */
export function parseParams(saved: unknown): Params {
	const s = isRecord(saved) ? saved : {}
	return {
		accent: oneOf(s.accent, ACCENTS, DEFAULTS.accent),
		radius: oneOf(s.radius, RADII, DEFAULTS.radius),
		grid: flag(s.grid, DEFAULTS.grid),
		notes: flag(s.notes, DEFAULTS.notes),
		theme: THEMES.find((t) => t === s.theme) ?? null,
	}
}

export const params = reactive<Params>({ ...DEFAULTS })
const system = reactive<{ theme: Theme }>({ theme: 'light' })

/** The theme on screen: the visitor's, or else the system's */
export const currentTheme = (): Theme => params.theme ?? system.theme

function apply() {
	const root = document.documentElement
	const theme = currentTheme()
	root.dataset.accent = params.accent
	root.dataset.radius = params.radius
	root.dataset.grid = params.grid ? 'on' : 'off'
	root.dataset.notes = params.notes ? 'on' : 'off'
	root.dataset.theme = theme
	document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLORS[theme])
}

/** Loads and applies the parameters; a change of colour repaints the page */
export function initParams(): () => void {
	system.theme = matches(QUERY.dark) ? 'dark' : 'light'
	Object.assign(params, parseParams(readStored(STORAGE.params)))
	apply()
	const stopSystem = onMediaChange(QUERY.dark, (dark) => { system.theme = dark ? 'dark' : 'light' })
	const stopSaving = watch(params, () => writeStored(STORAGE.params, params))
	const stopApplying = watch([params, system], () => {
		const root = document.documentElement.dataset
		// Light falls, the accent spreads; if both change at once the light carries it
		if (root.theme !== currentTheme()) repaint(apply, 'down')
		else if (root.accent !== params.accent) repaint(apply, 'aside')
		else apply()
	})
	return () => {
		stopSystem()
		stopSaving()
		stopApplying()
	}
}
