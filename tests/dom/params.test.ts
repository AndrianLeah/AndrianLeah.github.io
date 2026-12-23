import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { currentTheme, DEFAULTS, initParams, params, parseParams, THEME_COLORS } from '../../src/composables/params'
import { watchCrossings } from '../../src/composables/repaint'
import { QUERY } from '../../src/lib/media'
import { blockStorage, stubMedia } from '../stubs'

let stop = () => {}
const start = () => {
	const stops = [initParams(), watchCrossings()]
	stop = () => stops.forEach((one) => one())
}
const root = document.documentElement
afterEach(() => {
	stop()
	stop = () => {}
	Object.assign(params, DEFAULTS)
})
beforeEach(() => localStorage.clear())

describe('parseParams', () => {
	it.each([null, 'x', 3, [], {}])('gives the defaults for %j', (saved) => expect(parseParams(saved)).toEqual(DEFAULTS))
	it('keeps what is valid and drops the rest', () => {
		expect(parseParams({ accent: 'red', radius: '99', grid: false, notes: 'no', theme: 'sepia', extra: 1 })).toEqual({ ...DEFAULTS, accent: 'red', grid: false })
	})
})

describe('the parameters', () => {
	it('answer a click even when the browser blocks storage', async () => {
		stubMedia()
		blockStorage()
		start()
		params.accent = 'lime'
		await nextTick()
		expect(root.dataset.accent).toBe('lime')
	})
	it('follow the system until the visitor picks a theme', async () => {
		const change = stubMedia(QUERY.dark)
		start()
		expect(root.dataset.theme).toBe('dark')
		params.accent = 'red'
		await nextTick()
		change(QUERY.dark, false)
		await nextTick()
		expect(root.dataset.theme).toBe('light')
		params.theme = 'dark'
		await nextTick()
		expect([currentTheme(), root.dataset.theme]).toEqual(['dark', 'dark'])
		change(QUERY.dark, true)
		change(QUERY.dark, false)
		await nextTick()
		expect(root.dataset.theme).toBe('dark')
	})
	it("colour the browser's bars with the page", async () => {
		stubMedia()
		document.head.innerHTML = '<meta name="theme-color" content="">'
		start()
		params.theme = 'dark'
		await nextTick()
		expect(document.querySelector('meta')?.content).toBe(THEME_COLORS.dark)
	})
	it('are saved and loaded', async () => {
		stubMedia()
		start()
		Object.assign(params, { radius: '8', notes: false })
		await nextTick()
		stop()
		Object.assign(params, DEFAULTS)
		start()
		expect(params).toMatchObject({ radius: '8', notes: false, theme: null })
	})
})

describe('a new colour', () => {
	/** The page's cross-over, ready at once, and what crosses it */
	const cross = () => {
		const animate = vi.fn()
		const skipTransition = vi.fn()
		const startViewTransition = vi.fn((change: () => void) => {
			change()
			return { ready: Promise.resolve(), skipTransition }
		})
		Object.assign(document, { startViewTransition })
		Object.assign(root, { animate })
		return { animate, startViewTransition, skipTransition }
	}
	afterEach(() => {
		root.lang = ''
		Reflect.deleteProperty(document, 'startViewTransition')
		Reflect.deleteProperty(root, 'animate')
	})
	const settled = async () => {
		await nextTick()
		await Promise.resolve()
		await Promise.resolve()
	}

	/** A window of the mockup's width, and something to press over its last column */
	const press = () => {
		vi.stubGlobal('innerWidth', 1440)
		vi.spyOn(root, 'clientWidth', 'get').mockReturnValue(1440)
		document.body.innerHTML = '<button><i></i></button>'
		document.querySelector('button')!.getBoundingClientRect = () => new DOMRect(1310, 0, 40, 40)
		document.querySelector('i')!.click()
	}
	/** How far down each column of the outline reaches at a step, in %; the empty ones say 100 too when it goes sideways */
	const fallen = (animate: ReturnType<typeof vi.fn>, step: number) => {
		const [{ clipPath }] = animate.mock.lastCall as [{ clipPath: string[] }]
		return [...clipPath[step]!.matchAll(/px ([\d.]+)%, [\d.]+px [\d.]+%/g)].map((m) => Number(m[1]))
	}

	it('leaves from the control pressed', async () => {
		stubMedia()
		const { animate } = cross()
		start()
		press()
		params.accent = 'red'
		await settled()
		expect(root.dataset.accent).toBe('red')
		const [{ clipPath }, options] = animate.mock.calls[0] as [{ clipPath: string[] }, KeyframeAnimationOptions]
		expect(options).toEqual({ duration: 260 + 11 * 26, pseudoElement: '::view-transition-new(root)' })
		// After a moment only the right end has it
		const lefts = [...clipPath[2]!.matchAll(/([\d.]+)px 0/g)].map((m) => Number(m[1]))
		expect(lefts.at(-1)).toBeGreaterThan(lefts.at(-2)!)
		expect(lefts[0]).toBe(lefts[1])
	})
	it('falls from the top with a new theme, whatever else changes with it', async () => {
		stubMedia()
		const { animate } = cross()
		start()
		press()
		Object.assign(params, { theme: 'dark', accent: 'lime' })
		await settled()
		const early = fallen(animate, 2)
		expect(early.at(-1)).toBeGreaterThan(early.at(-2)!)
		expect(early.at(-1)).toBeLessThan(100)
		expect(early[0]).toBe(0)
	})
	it('starts from the first column when the system changes the theme, long after a press', async () => {
		const change = stubMedia()
		const { animate } = cross()
		start()
		press()
		await new Promise((done) => { setTimeout(done) })
		change(QUERY.dark, true)
		await settled()
		const early = fallen(animate, 2)
		expect(early[0]).toBeGreaterThan(early[1]!)
		expect(early.at(-1)).toBe(0)
	})
	it('is there at once with reduced motion, and any other parameter always', async () => {
		stubMedia(QUERY.reducedMotion)
		const { startViewTransition } = cross()
		start()
		params.accent = 'red'
		await settled()
		stubMedia()
		params.radius = '8'
		await settled()
		expect([root.dataset.accent, root.dataset.radius]).toEqual(['red', '8'])
		expect(startViewTransition).not.toHaveBeenCalled()
	})
	it('gives way to a press, and hands it on to what is really under it', async () => {
		stubMedia()
		vi.stubGlobal('requestAnimationFrame', (frame: () => void) => { frame() })
		const { skipTransition } = cross()
		start()
		press()
		params.accent = 'red'
		await settled()
		document.body.innerHTML = '<button><i></i></button>'
		const [button, inside] = [document.querySelector('button')!, document.querySelector('i')!]
		const pressed = vi.fn()
		button.addEventListener('click', ({ detail, clientX, ctrlKey }) => { pressed(detail, clientX, ctrlKey) })
		Object.assign(document, { elementFromPoint: () => inside })
		onTestFinished(() => { Reflect.deleteProperty(document, 'elementFromPoint') })
		// The picture of the page takes the press: the browser says <html>
		root.dispatchEvent(new Event('pointerdown', { bubbles: true }))
		expect(skipTransition).toHaveBeenCalled()
		root.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1, clientX: 40, ctrlKey: true }))
		expect(pressed.mock.calls).toEqual([[1, 40, true]])
		expect(document.activeElement).toBe(button)
		// Any other press is the button's own
		inside.click()
		expect(pressed).toHaveBeenCalledTimes(2)
	})
	it.each([['it', 0], ['en', 11]] as const)('opens the %s page from its own end once it has settled', (lang, first) => {
		stubMedia()
		vi.stubGlobal('innerWidth', 1440)
		vi.spyOn(root, 'clientWidth', 'get').mockReturnValue(1440)
		const { animate } = cross()
		start()
		root.lang = lang
		const types = new Set(['language'])
		dispatchEvent(new CustomEvent('arrive', { detail: { types } }))
		expect([...types]).toEqual(['language', 'crossing'])
		const [{ clipPath }] = animate.mock.calls[0] as [{ clipPath: string[] }]
		const x = [...clipPath[2]!.matchAll(/([\d.]+)px (?:0|100)/g)].map((m) => Number(m[1]))
		const open = Array.from({ length: 12 }, (_, i) => x[i * 4 + 2]! - x[i * 4]!)
		expect(open.indexOf(Math.max(...open))).toBe(first)
		expect(open[11 - first]).toBe(0)
	})
})
