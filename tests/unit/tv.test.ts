import { beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { STAY, useTv } from '../../src/composables/tv'
import { DOCK_APPS, dockNote, dockTiles, LAUNCHER_NOTE, tileCentre } from '../../src/tv/layout'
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
		expect([go(-1), go(1), go(1), go(-1)]).toEqual(['xtra', 'pack', 'pack', 'xtra'])
	})
	it('opens the focused app with OK and leaves it with OK or BACK', () => {
		const tv = atHome()
		tv.move(1)
		tv.ok()
		expect([tv.state, tv.app, tv.current]).toEqual(['pack', 'pack', 'pack'])
		tv.ok()
		expect([tv.state, tv.focus]).toEqual(['home', 'pack'])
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
	it('grows the focused tile into a pill and pushes the next', () => {
		const tiles = dockTiles('xtra'), other = dockTiles('pack')
		expect(px(tiles.xtra, 1920, 1080)).toEqual({ left: 96, top: 852, width: 232, height: 132 })
		expect(px(tiles.pack, 1920, 1080)).toEqual({ left: 344, top: 852, width: 132, height: 132 })
		expect(px(other.pack, 1920, 1080)).toEqual({ left: 244, top: 852, width: 232, height: 132 })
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
		expect(DOCK_APPS.flatMap((app) => [note(dockNote(app, true)), note(dockNote(app, false))])).toEqual([[43, 356], [50, 452], [110, 356], [166, 452]])
	})
})
