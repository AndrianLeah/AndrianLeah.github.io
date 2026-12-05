// The parameters panel: the page's tokens, live. Saved in the browser and applied as data attributes on <html>.

import { reactive, watch } from 'vue'

export type Accent = 'blue' | 'red' | 'lime' | 'ink'
export type Radius = '0' | '2' | '8' | '16'
export type Theme = 'light' | 'dark'

interface Params {
	accent: Accent
	radius: Radius
	grid: boolean
	notes: boolean
	theme: Theme
}

const KEY = 'al-params'
const prefersDark = typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches
const defaults: Params = { accent: 'blue', radius: '0', grid: true, notes: false, theme: prefersDark ? 'dark' : 'light' }

function load(): Params {
	try {
		return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
	} catch {
		return { ...defaults }
	}
}

export const params = reactive<Params>(load())

export const ACCENTS: { id: Accent; label: string; swatch: string }[] = [
	{ id: 'blue', label: 'Electric blue', swatch: '#2337FF' },
	{ id: 'red', label: 'Signal red', swatch: '#C42A10' },
	{ id: 'lime', label: 'Lime', swatch: '#C6FF2E' },
	{ id: 'ink', label: 'Ink', swatch: 'var(--ink)' },
]
export const RADII: Radius[] = ['0', '2', '8', '16']

function apply() {
	const root = document.documentElement
	root.dataset.accent = params.accent
	root.dataset.radius = params.radius
	root.dataset.grid = params.grid ? 'on' : 'off'
	root.dataset.notes = params.notes ? 'on' : 'off'
	root.dataset.theme = params.theme
}

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Applies the parameters; a change of colour repaints the page from the top (View Transitions, where supported). */
export function initParams() {
	apply()
	let last = { accent: params.accent, theme: params.theme }
	watch(params, () => {
		localStorage.setItem(KEY, JSON.stringify(params))
		const repaint = last.accent !== params.accent || last.theme !== params.theme
		last = { accent: params.accent, theme: params.theme }
		if (repaint && 'startViewTransition' in document && !reduced()) document.startViewTransition(apply)
		else apply()
	})
}
