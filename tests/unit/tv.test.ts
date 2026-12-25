import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { STAY, useTv } from '../../src/composables/tv'
import { frameAt, LINE_MS, OPEN_MS, openingAt } from '../../src/tv/cathode-opening'
import { DOCK_APPS, dockNote, dockTiles, LAUNCHER_NOTE, tileCentre, type DockId } from '../../src/tv/layout'
import { stubMedia } from '../stubs'

beforeEach(() => { stubMedia() })
const atHome = () => {
	const tv = useTv()
	tv.power()
	tv.ready()
	return tv
}

describe('the TV', () => {
	it('starts off, plays the start, then shows the home', () => {
		const tv = useTv()
		expect([tv.state, tv.current]).toEqual(['off', 'launcher'])
		tv.power()
		expect([tv.state, tv.starts, tv.current]).toEqual(['start', 1, 'launcher'])
		tv.ready()
		expect([tv.state, tv.current]).toEqual(['home', 'xtra'])
	})
	it('starts by itself once, when it stays in view', () => {
		vi.useFakeTimers()
		onTestFinished(() => { vi.useRealTimers() })
		const tv = useTv()
		const show = (half: boolean, ms: number) => { tv.show(half); vi.advanceTimersByTime(ms); return tv.starts }
		expect([show(true, STAY - 1), show(false, 9999), show(true, STAY)]).toEqual([0, 0, 1])
		tv.ready()
		expect([show(false, 9999), show(true, 9999), tv.state]).toEqual([1, 1, 'home'])
	})
	it('starts once with ⏻ pressed while it waits', () => {
		vi.useFakeTimers()
		onTestFinished(() => { vi.useRealTimers() })
		const tv = useTv()
		tv.show(true)
		tv.power()
		vi.advanceTimersByTime(9999)
		expect(tv.starts).toBe(1)
	})
	it('begins the start again on ⏻, whatever was on', () => {
		const tv = atHome()
		tv.open('pack')
		tv.power()
		tv.power()
		expect([tv.state, tv.starts, tv.app]).toEqual(['start', 3, null])
	})
	it('goes straight home with reduced motion', () => {
		stubMedia('(prefers-reduced-motion: reduce)')
		const tv = useTv()
		tv.power()
		expect(tv.state).toBe('home')
	})
	it('moves along the dock and stops at its ends', () => {
		const tv = atHome()
		const go = (by: -1 | 1) => { tv.move(by); return tv.focus }
		expect([go(-1), go(1), go(1), go(1), go(-1)]).toEqual(['xtra', 'cathode', 'pack', 'pack', 'cathode'])
	})
	it('opens the focused app with OK and leaves it with OK or BACK', () => {
		const tv = atHome()
		tv.move(1)
		tv.ok()
		expect([tv.state, tv.app, tv.current]).toEqual(['cathode', 'cathode', 'cathode'])
		tv.ok()
		expect([tv.state, tv.focus]).toEqual(['home', 'cathode'])
		tv.open('xtra')
		tv.back()
		expect([tv.state, tv.focus]).toEqual(['home', 'xtra'])
	})
	it('takes no key while it is off, starting or in an app', () => {
		const tv = useTv()
		const poke = () => { tv.move(1); tv.back(); tv.point('pack') }
		poke(); tv.ok()
		expect([tv.state, tv.focus]).toEqual(['off', 'xtra'])
		tv.power()
		poke(); tv.ok()
		expect([tv.state, tv.focus]).toEqual(['start', 'xtra'])
		tv.ready()
		tv.ok()
		tv.move(1)
		tv.point('pack')
		expect([tv.state, tv.focus]).toEqual(['xtra', 'xtra'])
	})
})

describe('its layout', () => {
	const px = (box: object, w: number, h: number) => Object.fromEntries(Object.entries(box).map(([k, v]) => [k, Math.round((parseFloat(v as string) / 100) * (k === 'left' || k === 'width' ? w : h))]))
	it('grows the focused tile into a pill and pushes the ones after it', () => {
		const row = (focus: DockId) => Object.values(dockTiles(focus)).map((tile) => { const { left, width } = px(tile, 1920, 1080); return [left, width] })
		expect(row('xtra')).toEqual([[96, 232], [344, 132], [492, 132]])
		expect(row('cathode')).toEqual([[96, 132], [244, 232], [492, 132]])
		expect(row('pack')).toEqual([[96, 132], [244, 132], [392, 232]])
		for (const tile of Object.values(dockTiles('cathode'))) expect(px(tile, 1920, 1080)).toMatchObject({ top: 852, height: 132 })
	})
	it('closes an app into the middle of its own pill', () => {
		for (const app of DOCK_APPS) {
			const { left, top, width, height } = dockTiles(app)[app]
			const [x, y] = tileCentre(app).split(' ').map(parseFloat)
			expect(x).toBeCloseTo(parseFloat(left) + parseFloat(width!) / 2)
			expect(y).toBeCloseTo(parseFloat(top) + parseFloat(height!) / 2)
		}
	})
	it('pins the numbers where the mockup has them', () => {
		const note = (box: object) => { const { left, top } = px(box, 864, 486); return [left, top] }
		expect(note(LAUNCHER_NOTE)).toEqual([52, 88])
		expect(DOCK_APPS.map((app) => note(dockNote(app, 'xtra')))).toEqual([[43, 356], [166, 452], [233, 452]])
	})
	it('keeps each number over its pill or under its tile, wherever the focus is', () => {
		for (const focus of DOCK_APPS) {
			const tiles = dockTiles(focus)
			for (const app of DOCK_APPS) {
				const [note, tile] = [dockNote(app, focus), tiles[app]].map((box) => parseFloat(box.left))
				// Shares of the screen: a tile is 6.9 wide, a number about 3
				if (app === focus) expect(note).toBeCloseTo(tile!)
				else expect(note! - tile!).toBeCloseTo(1.3, 1)
			}
		}
	})
})

describe('Cathode\'s opening', () => {
	// As the app's own OpeningTest.kt
	it('starts at the point, and the line reaches both sides before it opens', () => {
		expect([0, LINE_MS, OPEN_MS].map(frameAt)).toEqual([{ stretch: 0, reveal: 0, light: 1 }, { stretch: 1, reveal: 0, light: 1 }, { stretch: 1, reveal: 1, light: 0 }])
		expect(frameAt(92.5).stretch).toBeCloseTo(0.5)
		expect(frameAt(352.5).reveal).toBeCloseTo(0.5)
	})
	it('only ever goes forward', () => {
		let before = frameAt(0)
		for (let ms = 1; ms <= OPEN_MS; ms++) {
			const { stretch, reveal, light } = frameAt(ms)
			expect(stretch >= before.stretch && reveal >= before.reveal && light <= before.light, `${ms} ms`).toBe(true)
			before = { stretch, reveal, light }
		}
	})
	it('is a point in the middle, then a line, then one on each curtain\'s edge', () => {
		const numbers = (box: object) => Object.fromEntries(Object.entries(box).map(([k, v]) => [k, Math.round(parseFloat(v as string) * 100) / 100]))
		const [point] = openingAt(0).edges
		// 10 and 64 dp across on a 960 × 540 dp screen
		expect(numbers(point!.line)).toEqual({ left: 49.48, top: 49.07, width: 1.04, height: 1.85, opacity: 1 })
		expect(numbers(point!.glow)).toEqual({ left: 46.67, top: 44.07, width: 6.67, height: 11.85, opacity: 0.71 })
		expect([0, LINE_MS, LINE_MS + 20, OPEN_MS].map((ms) => openingAt(ms).edges.length)).toEqual([1, 1, 2, 2])
		expect([0, 352.5, OPEN_MS].map((ms) => openingAt(ms).screen.clipPath)).toEqual(['inset(50% 0)', 'inset(25% 0)', 'inset(0% 0)'])
		const [top, bottom] = openingAt(352.5).edges.map(({ line }) => parseFloat(line.top) + parseFloat(line.height) / 2)
		expect([top, bottom]).toEqual([expect.closeTo(25), expect.closeTo(75)])
	})
})
