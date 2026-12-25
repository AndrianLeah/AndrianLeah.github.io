// The rules the styles keep, read from the files: breakpoints from src/lib/media.ts, colours and tokens from
// src/styles/tokens.css, and enough contrast in every theme and accent.
import { globSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ACCENTS, THEME_COLORS, THEMES } from '../../src/composables/params'
import { createContent } from '../../src/data/content'
import { BREAKPOINTS } from '../../src/lib/media'

const read = (file: string) => readFileSync(file, 'utf8')
const bare = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')
const TOKENS = bare(read('src/styles/tokens.css'))
const vue = globSync('src/**/*.vue').map((file) => ({ file: file.replaceAll('\\', '/'), source: read(file) }))
const styles = [
	{ file: 'src/styles/base.css', css: bare(read('src/styles/base.css')) },
	...vue.map(({ file, source }) => ({ file, css: bare([...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join('\n')) })),
]

describe('breakpoints', () => {
	const first = Object.values(BREAKPOINTS) as number[]
	it.each([{ file: 'src/styles/tokens.css', css: TOKENS }, ...styles])('$file uses only the shared ones', ({ css }) => {
		for (const [, side, px] of css.matchAll(/(min|max)-width:\s*(\d+)px\)/g)) expect(first, `${side}-width: ${px}px`).toContain(Number(px) + (side === 'max' ? 1 : 0))
	})
})

it.each(styles.filter(({ css }) => css.includes(':hover')))('$file answers hover only where there is a pointer', ({ css }) => {
	// A tap leaves the last thing touched hovered: what is left out of the media query would stay lit
	expect(css.replace(/@media \(hover: hover\)[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '').match(/[^{}]*:hover[^{}]*/g) ?? []).toEqual([])
})

describe('tokens', () => {
	const defined = new Set([...TOKENS.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]!))
	const everything = [TOKENS, ...styles.map(({ css }) => css), ...vue.map(({ source }) => source)].join('\n')
	const used = new Set([...everything.matchAll(/var\((--[\w-]+)/g)].map((m) => m[1]!))
	const local = new Set([...styles.map(({ css }) => css), ...vue.map(({ source }) => source), ...globSync('src/composables/*.ts').map(read)].join('\n').match(/--[\w-]+(?=['"]?\s*:|', `)/g))

	it('are all defined', () => expect([...used].filter((name) => !defined.has(name) && !local.has(name))).toEqual([]))
	it('are all used', () => expect([...defined].filter((name) => !used.has(name) && !name.startsWith('--space-'))).toEqual([]))
	it('are the spacing scale the design system\'s card draws', () => {
		const spaces = [...TOKENS.matchAll(/--space-(\d+):\s*(\d+)px/g)].map(([, name, px]) => [Number(name), Number(px)] as const)
		for (const [name, px] of spaces) expect(px).toBe(name)
		expect(createContent('en').work.visual.scale).toEqual(spaces.map(([, px]) => px).filter((px) => px <= 40))
	})
	/** A colour that stays where it is used: the covers' titles are white print, Cathode's light is the app's own */
	const own: Record<string, string[]> = { 'src/components/guides/BookCover.vue': ['#fff'], 'src/components/tv/CathodeScreen.vue': ['#fff8ed'] }
	it('hold every colour of the page', () => {
		// Not the page's palette: black behind a screen, white paper in print, light and shade on the covers
		const allowed = /^(#000|rgba?\((0,\s*0,\s*0|0 0 0|255,\s*255,\s*255|255 255 255).*)$/
		for (const { file, css: whole } of styles) {
			const css = whole.replace(/@media print\s*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '')
			const raw = (css.match(/#[0-9a-f]{3,8}\b|(?:rgba?|hsla?|oklch)\([^)]*\)/gi) ?? []).filter((colour) => !allowed.test(colour) && !own[file]?.includes(colour))
			expect(raw, file).toEqual([])
		}
	})
})

describe('contrast', () => {
	type Rgb = [number, number, number]
	/** The rules that apply to a page with these attributes, in order */
	const blocks = [...TOKENS.replace(/@media[^{]*max-width[^{]*\{(?:[^{}]*\{[^{}]*\})*\s*\}/g, '').matchAll(/(:root|\[data-(\w+)='(\w+)'\])\s*\{([^{}]*)\}/g)]
	const page = (theme: string, accent: string) => {
		const values: Record<string, string> = {}
		for (const [, , attr, value, body] of blocks) {
			if (attr && value !== { theme, accent }[attr]) continue
			for (const [, name, v] of body!.matchAll(/(--[\w-]+)\s*:\s*([^;]+)/g)) values[name!] = v!.trim()
		}
		const get = (name: string): string => { const v = values[name] ?? ''; const ref = /^var\((--[\w-]+)\)$/.exec(v); return ref ? get(ref[1]!) : v }
		return get
	}
	const rgb = (hex: string, under?: Rgb): Rgb => {
		const full = hex.length === 4 ? hex.replace(/[0-9a-f]/gi, '$&$&') : hex
		const [r, g, b, a = 255] = (full.match(/[0-9a-f]{2}/gi) ?? []).map((v) => parseInt(v, 16))
		return fade([r!, g!, b!], under ?? [0, 0, 0], a / 255)
	}
	const fade = (over: Rgb, under: Rgb, alpha: number) => over.map((v, i) => v * alpha + under[i]! * (1 - alpha)) as Rgb
	const light = (colour: Rgb) => {
		const [r, g, b] = colour.map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)) as Rgb
		return 0.2126 * r + 0.7152 * g + 0.0722 * b
	}
	const ratio = (a: Rgb, b: Rgb) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05) }

	const text: [string, string][] = [
		...['--paper', '--paper-2', '--paper-3'].flatMap((paper): [string, string][] => [['--ink', paper], ['--muted', paper]]),
		['--red', '--paper'], ['--red', '--paper-3'], ['--on-red', '--red'], ['--accent-text', '--paper'], ['--accent-text', '--paper-2'], ['--on-accent', '--accent'],
		['--on-panel', '--panel'], ['--cover-ink', '--cover-paper'],
		...['cmd', 'dim', 'ok', 'accent'].map((tone): [string, string] => [`--log-${tone}`, '--log']),
	]
	for (const theme of THEMES) for (const accent of ACCENTS) {
		describe(`${theme}, ${accent}`, () => {
			const get = page(theme, accent)
			const on = (name: string, under: string) => ratio(rgb(get(name), rgb(get(under))), rgb(get(under)))
			it.each(text)('%s reads on %s', (name, under) => expect(on(name, under)).toBeGreaterThanOrEqual(4.5))
			it('keeps the second line on the accent readable', () => {
				const under = rgb(get('--accent'))
				expect(ratio(fade(rgb(get('--on-accent')), under, Number(get('--soft'))), under)).toBeGreaterThanOrEqual(4.5)
			})
			it('shows the keyboard ring', () => expect(on('--focus', '--paper')).toBeGreaterThanOrEqual(3))
			it.each(['--paper', '--paper-2', '--paper-3'])('shows a container\'s outline on %s', (paper) => expect(on('--edge', paper)).toBeGreaterThanOrEqual(3))
		})
	}
	it('gives the browser the same paper', () => {
		for (const theme of THEMES) expect(page(theme, 'blue')('--paper')).toBe(THEME_COLORS[theme])
	})
})
