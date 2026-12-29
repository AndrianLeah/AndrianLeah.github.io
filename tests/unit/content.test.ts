import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { headTags, preloads } from '../../build/page-head'
import { createContent, isLang, LANGS } from '../../src/data/content'
import github from '../../src/data/github.json'
import { BOOKS, TV_APPS, WEB } from '../../src/data/projects'
import { DOCK_APPS } from '../../src/tv/layout'

/** Every string a text shows, functions called with a sample */
const words = (value: unknown): string[] => {
	if (typeof value === 'string') return [value]
	if (typeof value === 'function') return words((value as (x: string) => unknown)('x'))
	return typeof value === 'object' && value !== null ? Object.values(value).flatMap(words) : []
}
/** The names of every field, whatever the order */
const shape = (value: unknown): unknown => (typeof value === 'object' && value !== null && !Array.isArray(value) ? Object.fromEntries(Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => [k, shape(v)])) : typeof value)

describe.each(LANGS)('the content in $lang', ({ lang, path }) => {
	const content = createContent(lang)

	it('numbers the projects without gaps, books first', () => {
		const numbers = [...content.books, ...content.tvApps, ...content.web].map(({ number }) => number)
		expect(numbers).toEqual(numbers.map((_, i) => String(i + 1).padStart(2, '0')))
	})
	it('keeps the numbers of every repository it shows', () => {
		const repos = [...content.books, ...content.tvApps, ...content.web].map(({ repo }) => repo)
		expect(repos.sort()).toEqual(Object.keys(github.repos).sort())
	})
	it('says where every technology was used', () => {
		for (const { items } of content.stack.groups) for (const { name, where } of items) expect(where, name).toBeTruthy()
	})
	it('sets what the terminal prints in columns', () => {
		for (const { id, log } of content.workflow.chapters) {
			const columns = log.flatMap(([line]) => { const second = /^.*?\S {2,}(?=\S)/.exec(line); return second ? [second[0].length] : [] })
			expect(new Set(columns).size, `${id}: ${columns.join()}`).toBeLessThan(2)
		}
	})
	it('never starts a line with the dot between two languages', () => {
		for (const text of words(content)) expect(text).not.toMatch(/\b(RO|IT) ·|· (IT|EN)\b/)
	})
	it('starts and ends the Gantt\'s bars on its weeks, or half way through one', () => {
		const { bars, weeks } = content.work.visual
		for (const { from, to } of bars) {
			expect([from * 2, to * 2].every(Number.isInteger), `${from}-${to}`).toBe(true)
			expect(from >= 0 && from < to && to <= weeks.length, `${from}-${to}`).toBe(true)
		}
	})
	it('has no unfinished text', () => {
		for (const text of words(content)) expect(text).not.toMatch(/undefined|\bTODO\b|lorem/i)
	})
	it('points the nav at sections that exist', () => {
		const ids = content.sections.map(({ id }) => id)
		for (const { id } of content.nav) expect(ids).toContain(id)
	})
	it('links CVs that are in the repository', () => {
		const files = JSON.stringify(content).match(/\/cv\/[\w]+\.pdf/g) ?? []
		expect(files.length).toBeGreaterThan(1)
		for (const file of files) expect(existsSync(`public${file}`), file).toBe(true)
	})
	it('writes its own head', () => {
		const tags = headTags(lang)
		const find = (attr: string, value: string) => tags.find(({ attrs }) => attrs?.[attr] === value)?.attrs
		expect(find('rel', 'canonical')?.href).toBe(`https://andrianleah.github.io${path}`)
		expect(tags.filter(({ attrs }) => attrs?.rel === 'alternate').map(({ attrs }) => attrs?.hreflang)).toEqual(['en', 'it', 'x-default'])
		// Only / may send a visitor to the other language
		const scripts = tags.filter(({ tag }) => tag === 'script')
		expect(scripts.filter(({ injectTo }) => injectTo === 'head').some(({ children }) => JSON.stringify(children).includes('location.replace'))).toBe(lang === 'en')
		// They go in the page as they are, but for my notes
		for (const { children } of scripts) expect(children).not.toMatch(/^\s*(\/\/|\/\*)/m)
		// What the first ones wait for closes the page
		expect(scripts.filter(({ injectTo }) => injectTo === 'body').map(({ attrs }) => attrs?.id)).toEqual(['end'])
	})
})

it('preloads the first fonts by their built names, and fails if one is gone', () => {
	const files = ['big-shoulders-display-latin-900-normal', 'geist-latin-500-normal', 'geist-mono-latin-400-normal'].flatMap((font) => [`assets/${font}-X1.woff`, `assets/${font}-X1.woff2`])
	expect(preloads(files).map(({ attrs }) => attrs?.href)).toContain('/assets/geist-latin-500-normal-X1.woff2')
	expect(() => preloads(files.slice(2))).toThrow(/900/)
})
it('has the same fields in every language', () => expect(shape(createContent('it'))).toEqual(shape(createContent('en'))))
it('gives the same figures in every language', () => {
	const [en, it] = LANGS.map(({ lang }) => createContent(lang).hero.figures.map(({ value }) => value.replace(/[.,]/g, '')))
	expect(it).toEqual(en)
})
it('knows its languages', () => expect(['en', 'it', 'fr', 'toString'].map(isLang)).toEqual([true, true, false, false]))
it('gives every TV app but the launcher a place on the dock', () => expect([...DOCK_APPS, 'launcher'].sort()).toEqual(Object.keys(TV_APPS).sort()))
it('lists every project once', () => expect(new Set([...Object.keys(BOOKS), ...Object.values(TV_APPS).map(({ repo }) => repo), ...Object.keys(WEB)]).size).toBe(11))
it('says demo only where the link opens the app itself', () => expect(createContent('en').web.map(({ repo, opens }) => [repo, opens])).toEqual([
	['meshboard', 'DEMO ↗'],
	['String-Tuner', 'DEMO ↗'],
	['potsy', 'SITE ↗'],
]))
it('links each TV app to the file its release has', () => expect(createContent('en').tvApps.map(({ apkHref }) => apkHref.split('/').slice(4).join('/'))).toEqual([
	'lanternfish-launcher/releases/latest/download/lanternfish-launcher.apk',
	'lanternfish-icon-pack/releases/latest/download/lanternfish-icon-pack.apk',
	'xtra-tv/releases/latest/download/xtra-tv.apk',
	'cathode/releases/latest/download/cathode-armeabi-v7a.apk',
]))
