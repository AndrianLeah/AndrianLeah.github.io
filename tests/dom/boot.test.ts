// The scripts that run before the first paint repeat rules of the app in plain JavaScript: here they must agree.
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { ACCENTS, initParams, RADII, THEMES } from '../../src/composables/params'
import { QUERY } from '../../src/lib/media'
import { placeIn } from '../../src/lib/place'
import { place } from './dom'
import { stubMedia } from '../stubs'

/** Runs a script as <head> does, with what the test wants the browser to be; returns what the script then sees */
const run = <T extends object>(name: string, globals?: T) => {
	const world = Object.assign({ localStorage, document, matchMedia: globalThis.matchMedia }, globals)
	runInNewContext(readFileSync(`src/boot/${name}.js`, 'utf8'), world)
	return world
}

beforeEach(() => localStorage.clear())

describe('params.js', () => {
	const root = document.documentElement
	const state = () => ({ ...root.dataset, bar: document.querySelector('meta')?.content })
	beforeEach(() => { document.head.innerHTML = '<meta name="theme-color" content="">' })

	const saved = [
		undefined, 'null', '{broken', '[]', '7',
		...ACCENTS.map((accent) => JSON.stringify({ accent })), ...RADII.map((radius) => JSON.stringify({ radius })), ...THEMES.map((theme) => JSON.stringify({ theme })),
		'{"accent":"pink","radius":3,"theme":"sepia"}', '{"grid":false,"notes":false}', '{"grid":0,"notes":null}', '{"theme":null}',
	]
	for (const system of ['light', 'dark']) it.each(saved)(`sets what the app sets, on a ${system} system, for %s`, async (json) => {
		stubMedia(...(system === 'dark' ? [QUERY.dark] : []))
		if (json !== undefined) localStorage.setItem('al-params', json)
		run('params')
		const first = state()
		for (const key of Object.keys(root.dataset)) delete root.dataset[key]
		const stop = initParams()
		await nextTick()
		expect(first).toEqual(state())
		stop()
	})
	it('still follows a dark system when storage is blocked', () => {
		stubMedia(QUERY.dark)
		run('params', { localStorage: { getItem() { throw new Error('blocked') } } })
		expect(root.dataset.theme).toBe('dark')
	})
})

describe('language.js', () => {
	const visit = ({ languages = ['en-US'], saved, referrer = '', blocked = false, dataset = {} }: { languages?: string[]; saved?: string; referrer?: string; blocked?: boolean; dataset?: DOMStringMap }) => {
		let to: string | null = null
		if (saved) localStorage.setItem('al-lang', saved)
		const refuse = () => { throw new Error('blocked') }
		run('language', {
			...(blocked && { localStorage: { getItem: refuse, setItem: refuse } }),
			document: { referrer, documentElement: { dataset } }, navigator: { languages },
			location: { origin: 'https://x.io', search: '?ref=cv', hash: '#work', replace: (url: string) => { to = url } },
		})
		return to
	}
	it('opens /it/ for an Italian browser, keeping the query and the section', () => expect(visit({ languages: ['it-IT', 'en'] })).toBe('/it/?ref=cv#work'))
	it('stays for everyone else', () => expect(visit({ languages: ['fr'] })).toBeNull())
	it('does what was chosen before', () => {
		expect(visit({ saved: 'it' })).toBe('/it/?ref=cv#work')
		expect(visit({ languages: ['it'], saved: 'en' })).toBeNull()
	})
	it('takes the way from /it/ as choosing English, and remembers it', () => {
		expect(visit({ languages: ['it'], referrer: 'https://x.io/it/' })).toBeNull()
		expect(localStorage.getItem('al-lang')).toBe('en')
		expect(visit({ languages: ['it'], referrer: 'https://x.io/it/', blocked: true })).toBeNull()
	})
	it('works with storage blocked', () => expect(visit({ languages: ['it'], blocked: true })).toBe('/it/?ref=cv#work'))
	it('says when it is leaving, so the first drawing waits for the page you land on', () => {
		const [leaving, staying]: DOMStringMap[] = [{}, {}]
		visit({ languages: ['it'], dataset: leaving })
		visit({ dataset: staying })
		expect([leaving, staying]).toEqual([{ leaving: '' }, {}])
	})
})

describe('drawing.js', () => {
	beforeEach(() => sessionStorage.clear())
	/** Whether a page draws its grid; `dataset` is what the scripts before it left on <html> */
	const draws = ({ hash = '', type = 'navigate', media = [], dataset = {}, storage = sessionStorage }: { hash?: string; type?: string; media?: string[]; dataset?: DOMStringMap; storage?: unknown } = {}) => {
		stubMedia(...media)
		run('drawing', { sessionStorage: storage, location: { hash }, performance: { getEntriesByType: () => [{ type }] }, document: { documentElement: { dataset } } })
		return dataset.drawing !== undefined
	}
	it('draws once in a visit', () => expect([draws(), draws(), draws({ hash: '#top' })]).toEqual([true, false, false]))
	it('draws at the top only: not at a section, nor where a reload or the way back may put you', () => {
		for (const [at, drawn] of [[{ hash: '#top' }, true], [{ hash: '#stack' }, false], [{ type: 'reload' }, false], [{ type: 'back_forward' }, false]] as const) {
			sessionStorage.clear()
			expect(draws(at), JSON.stringify(at)).toBe(drawn)
			// Either way, that was the visit's first page
			expect(draws()).toBe(false)
		}
	})
	it('draws nothing with reduced motion, or with the grid off', () => {
		expect(draws({ media: [QUERY.reducedMotion] })).toBe(false)
		sessionStorage.clear()
		expect(draws({ dataset: { grid: 'off' } })).toBe(false)
	})
	it('leaves the first drawing to the page language.js is sending you to', () => {
		expect(draws({ dataset: { leaving: '' } })).toBe(false)
		expect(draws()).toBe(true)
	})
	it('draws nothing when storage can\'t keep that it did', () => {
		const refuse = () => { throw new Error('blocked') }
		expect(draws({ storage: { getItem: refuse, setItem: refuse } })).toBe(false)
		expect(draws({ storage: { getItem: () => null, setItem: refuse } })).toBe(false)
	})
})

describe('place.js', () => {
	const root = document.documentElement
	const FOOT = 56
	beforeEach(() => {
		sessionStorage.clear()
		document.head.innerHTML = ''
		document.body.innerHTML = '<nav class="lang"><a href="/">EN</a></nav><section id="work"><a href="#x">x</a></section>'
	})
	afterEach(() => {
		vi.useRealTimers()
		root.lang = ''
		document.body.innerHTML = ''
	})

	interface Visit { lang?: string; referrer?: string; section?: { top: number; height: number }; blocked?: boolean }
	/** The page as its first scripts find it, its section at `top` before any scrolling */
	const arrive = ({ lang = 'it', referrer = 'https://x.io/', section = { top: 2000, height: 1000 }, blocked = false }: Visit = {}) => {
		root.lang = lang
		const heard: Record<string, (e: object) => void> = {}
		/** What it hands to the app */
		const arrived = vi.fn()
		vi.spyOn(root, 'scrollHeight', 'get').mockReturnValue(6000)
		const to = (top: number, height = section.height) => {
			section = { top, height }
			place(document.getElementById('work')!, top - world.scrollY, height)
		}
		Object.defineProperty(document, 'referrer', { value: referrer, configurable: true })
		Object.defineProperty(document, 'fonts', { value: { ready: Promise.resolve() }, configurable: true })
		const refuse = () => { throw new Error('blocked') }
		const world = run('place', {
			sessionStorage: blocked ? { getItem: refuse } : sessionStorage,
			scrollY: 0, innerHeight: 900, setTimeout, CustomEvent, history: { state: null, replaceState: vi.fn() },
			location: { origin: 'https://x.io', pathname: '/it/', search: '?ref=cv' },
			addEventListener: (type: string, listener: (e: object) => void) => { heard[type] = listener },
			dispatchEvent: ({ type, detail }: CustomEvent) => { arrived(type, detail) },
			requestAnimationFrame: (frame: () => void) => { frame() },
			scrollTo: ({ top }: { top: number }) => { world.scrollY = top; to(section.top) },
		})
		to(section.top)
		const settled = async () => {
			document.dispatchEvent(new Event('DOMContentLoaded'))
			await new Promise((done) => { setTimeout(done) })
		}
		return {
			world, arrived, to, settled,
			whole: () => heard.whole!(new Event('whole')),
			/** The first frame, over the page left behind */
			reveal: () => {
				let finish = () => {}
				const transition = { ready: Promise.resolve(), finished: new Promise<void>((done) => { finish = done }), types: new Set<string>(), skipTransition: vi.fn() }
				heard.pagereveal!({ viewTransition: transition })
				return Object.assign(transition, { finish })
			},
		}
	}
	const leave = (kept: object = {}) => sessionStorage.setItem('al-place', JSON.stringify({ to: 'it', keys: false, id: 'work', through: 0.25, y: FOOT, ...kept }))

	it.each([-3000, -944, -444, 56, 300])('puts the line back where it stood, for a section that began at %i px', async (top) => {
		const height = 2000
		leave(placeIn({ top, height }, FOOT))
		const page = arrive({ section: { top: 3000, height: 1500 } })
		page.whole()
		/** Where that line is now on the screen */
		const line = (now: { top: number; height: number }) => now.top + placeIn({ top, height }, FOOT).through * now.height
		const box = () => document.getElementById('work')!.getBoundingClientRect()
		expect(line(box())).toBe(Math.max(top, FOOT))
		// And again when the fonts and the app have changed the heights
		page.to(2900, 1400)
		await page.settled()
		expect(line(box())).toBe(Math.max(top, FOOT))
		expect(page.world.history.replaceState).toHaveBeenCalledWith(null, '', '/it/?ref=cv')
	})
	it('leaves you where you have moved to meanwhile', async () => {
		leave()
		const page = arrive()
		page.whole()
		page.world.scrollY += 200
		page.to(1900)
		const { scrollY } = page.world
		await page.settled()
		expect(page.world.scrollY).toBe(scrollY)
	})
	it('is for one visit, by the switch, to the page it was left for', () => {
		const untouched = (visit?: Visit) => {
			const page = arrive(visit)
			page.whole()
			expect(sessionStorage.getItem('al-place')).toBeNull()
			return page.world.scrollY === 0 && page.reveal().skipTransition.mock.calls.length === 1
		}
		leave()
		arrive().whole()
		expect(untouched()).toBe(true)
		leave()
		expect(untouched({ lang: 'en' })).toBe(true)
		leave()
		expect(untouched({ referrer: '' })).toBe(true)
		for (const nonsense of [{ id: 'gone' }, { through: 7 }, { through: null, y: 'x' }]) {
			leave(nonsense)
			expect(untouched(), JSON.stringify(nonsense)).toBe(true)
		}
		for (const text of ['{oops', '7', '[]', 'null']) {
			sessionStorage.setItem('al-place', text)
			expect(untouched(), text).toBe(true)
		}
	})
	it('changes nothing with storage blocked', () => {
		const page = arrive({ blocked: true })
		page.whole()
		expect(page.world.scrollY).toBe(0)
	})
	it('leaves the link\'s section to a page that was shown before it had all come', () => {
		vi.useFakeTimers()
		leave()
		const page = arrive()
		expect(document.querySelector('link[rel="expect"][blocking="render"]')?.getAttribute('href')).toBe('#end')
		vi.advanceTimersByTime(1000)
		expect(document.querySelector('link[rel="expect"]')).toBeNull()
		expect(page.reveal().skipTransition).toHaveBeenCalled()
		page.whole()
		expect(page.world.scrollY).toBe(0)
		expect(page.world.history.replaceState).not.toHaveBeenCalled()
	})
	it('keeps the keyboard on the switch, and the mouse on nothing', () => {
		leave({ keys: true })
		arrive().whole()
		expect(document.activeElement).toBe(document.querySelector('.lang a'))
		leave()
		arrive().whole()
		expect(document.activeElement).toBe(document.body)
		expect(document.getElementById('work')!.hasAttribute('tabindex')).toBe(false)
	})

	it('hands the crossing to the app once the page has settled, and once', async () => {
		leave()
		const page = arrive()
		page.whole()
		const transition = page.reveal()
		expect([...transition.types]).toEqual(['language'])
		await Promise.resolve()
		expect(page.arrived).not.toHaveBeenCalled()
		await page.settled()
		expect(page.arrived.mock.calls).toEqual([['arrive', transition]])
		expect(transition.skipTransition).not.toHaveBeenCalled()
		// Back from the browser's memory, it is not the switch
		expect(page.reveal().skipTransition).toHaveBeenCalled()
	})
	it('leaves a page that was slow to settle as it is: the styles have shown it meanwhile', async () => {
		leave()
		const page = arrive()
		page.whole()
		page.reveal().finish()
		await page.settled()
		expect(page.arrived).not.toHaveBeenCalled()
	})
	it('says nothing when the browser gives up crossing to a slow page', async () => {
		const ready = Promise.reject(new Error('opt-in disabled'))
		Object.defineProperty(document, 'activeViewTransition', { value: { ready }, configurable: true })
		onTestFinished(() => { Reflect.deleteProperty(document, 'activeViewTransition') })
		const caught = vi.spyOn(ready, 'catch')
		arrive()
		expect(caught).toHaveBeenCalled()
		await expect(ready).rejects.toThrow()
	})
})
