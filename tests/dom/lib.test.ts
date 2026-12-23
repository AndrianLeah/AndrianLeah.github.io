import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { shownItem, wholeItem } from '../../src/lib/carousel'
import { blockWay, strides, uncover } from '../../src/lib/chapters'
import { edition, pad2, range } from '../../src/lib/format'
import { columnLefts, columnAt, columnsCovered, snap } from '../../src/lib/grid'
import { placeIn } from '../../src/lib/place'
import { repaintFrames } from '../../src/lib/repaint'
import { SPRING_MS, springAt } from '../../src/lib/spring'
import { onMediaChange, reducedMotion } from '../../src/lib/media'
import { createRun } from '../../src/lib/run'
import { readStored, writeStored, writeStoredText } from '../../src/lib/storage'
import { blockStorage, stubMedia } from '../stubs'

describe('format', () => {
	it('numbers with two digits', () => expect([0, 3, 12].map(pad2)).toEqual(['00', '03', '12']))
	it('the first and the last of a group', () => expect([range(['01', '02', '03', '04']), range(['05']), range([])]).toEqual(['01–04', '05', '']))
	it.each([['v0.4.4', '0.4'], ['1.12.0', '1.12'], ['v2', ''], ['nightly', ''], [undefined, '']])('prints the edition of %s', (version, printed) => {
		expect(edition(version)).toBe(printed)
	})
})

describe('storage', () => {
	it('reads back what it wrote', () => {
		expect(writeStored('k', { a: 1 })).toBe(true)
		expect(readStored('k')).toEqual({ a: 1 })
	})
	it('keeps for this tab alone when asked', () => {
		writeStored('tab', { a: 1 }, 'sessionStorage')
		expect(sessionStorage.getItem('tab')).toBe('{"a":1}')
		expect(readStored('tab')).toBeNull()
	})
	it('says null for nothing and for text that is not JSON', () => {
		expect(readStored('nothing')).toBeNull()
		writeStoredText('text', '{oops')
		expect(readStored('text')).toBeNull()
	})
	it('never throws when the browser blocks it', () => {
		blockStorage()
		expect(readStored('k')).toBeNull()
		expect(writeStored('k', 1)).toBe(false)
	})
})

describe('grid', () => {
	it('puts the columns where the mockup has them, and centres the page on a wider window', () => {
		const grid = { cols: 12, gutter: 24, margin: 48, maxw: 1440 }
		expect(columnLefts(1440, grid).slice(0, 3)).toEqual([48, 162, 276])
		expect(columnLefts(1440, grid).at(-1)).toBe(1302)
		expect(columnLefts(1920, grid)[0]).toBe(288)
	})
	const columns = [{ left: 0, right: 100 }, { left: 120, right: 220 }, { left: 240, right: 340 }]
	it('snaps to an edge within 10 px and leaves the rest', () => {
		expect(snap(112, columns)).toBe(120)
		expect(snap(109, columns)).toBe(100)
		expect(snap(60, columns)).toBe(60)
		expect(snap(60, [])).toBe(60)
	})
	it('counts a gutter with the column before it, and never below 1', () => {
		expect([-20, 0, 110, 120, 999].map((x) => columnAt(x, columns))).toEqual([1, 1, 1, 2, 3])
	})
	it('says how many columns a width covers', () => {
		const grid = { inner: 1344, cols: 12, gutter: 24 }
		expect([90, 204, 660, 1344, 10].map((w) => columnsCovered(w, grid))).toEqual([1, 2, 6, 12, 1])
	})
})

describe('the place kept', () => {
	it('is the line at the top bar\'s foot, as a share of its section', () => {
		expect(placeIn({ top: -744, height: 1600 }, 56)).toEqual({ through: 0.5, y: 56 })
		expect(placeIn({ top: -1544, height: 1600 }, 56)).toEqual({ through: 1, y: 56 })
	})
	it('is the section\'s first line where it stands, while that is still on screen', () => {
		expect(placeIn({ top: 56, height: 1600 }, 56)).toEqual({ through: 0, y: 56 })
		expect(placeIn({ top: 320, height: 1600 }, 56)).toEqual({ through: 0, y: 320 })
	})
})

describe('carousel', () => {
	const starts = [20, 340, 660, 980]
	it('finds the item at the starting edge, and the last at the end of the row', () => {
		expect([0, 150, 305, 640].map((left) => shownItem(starts, { left, width: 390, content: 1304, padding: 20 }))).toEqual([0, 0, 1, 2])
		expect(shownItem(starts, { left: 914, width: 390, content: 1304, padding: 20 })).toBe(3)
		expect(shownItem(starts, { left: 604, width: 700, content: 1304, padding: 20 })).toBe(3)
	})
	it('brings in whole an item the edge cuts, and leaves the others alone', () => {
		const row = { left: 0, width: 720, content: 1304, padding: 20 }
		expect([20, 340, 660, 980].map((start) => wholeItem({ start, width: 304 }, row))).toEqual([undefined, undefined, 640, 960])
		expect(wholeItem({ start: 340, width: 304 }, { ...row, left: 400 })).toBe(320)
	})
	it('answers 0 for an empty row', () => expect(shownItem([], { left: 0, width: 1, content: 1, padding: 0 })).toBe(0))
})

describe('media', () => {
	it('asks the system at every use', () => {
		const change = stubMedia()
		expect(reducedMotion()).toBe(false)
		change('(prefers-reduced-motion: reduce)', true)
		expect(reducedMotion()).toBe(true)
	})
	it('calls back until stopped', () => {
		const change = stubMedia()
		const heard: boolean[] = []
		const stop = onMediaChange('(q)', (on) => heard.push(on))
		change('(q)', true)
		stop()
		change('(q)', false)
		expect(heard).toEqual([true])
	})
	it('works without matchMedia', () => {
		vi.stubGlobal('matchMedia', undefined)
		expect(reducedMotion()).toBe(false)
		expect(() => onMediaChange('(q)', () => {})()).not.toThrow()
	})
})

describe('run', () => {
	beforeEach(() => { vi.useFakeTimers() })
	afterEach(() => { vi.useRealTimers() })

	it('gives frames up to the duration, then ends once', () => {
		const frames: number[] = []
		const done = vi.fn()
		createRun().start(100, (ms) => frames.push(ms), done)
		vi.advanceTimersByTime(2000)
		expect(frames.at(-1)).toBe(100)
		expect(frames).toEqual([...frames].sort((a, b) => a - b))
		expect(done).toHaveBeenCalledTimes(1)
	})
	it('ends by the timer when no frame comes, as in a hidden tab', () => {
		vi.stubGlobal('requestAnimationFrame', () => 1)
		const done = vi.fn()
		createRun().start(100, () => {}, done)
		vi.advanceTimersByTime(499)
		expect(done).not.toHaveBeenCalled()
		vi.advanceTimersByTime(1)
		expect(done).toHaveBeenCalledTimes(1)
	})
	it('drops a run that is stopped or started again', () => {
		const run = createRun()
		const [first, second] = [vi.fn(), vi.fn()]
		run.start(100, () => {}, first)
		run.start(100, () => {}, second)
		vi.advanceTimersByTime(1000)
		expect([first, second].map((f) => f.mock.calls.length)).toEqual([0, 1])
		run.start(100, () => {}, first)
		run.stop()
		vi.advanceTimersByTime(1000)
		expect(first).not.toHaveBeenCalled()
	})
})

describe('spring', () => {
	it('sets off from where it is, with the speed it has, and settles on its goal', () => {
		expect(springAt({ from: 40, to: 180, speed: 300 }, 0)).toEqual({ at: 40, speed: 300 })
		const end = springAt({ from: 0, to: 180 }, SPRING_MS)
		expect(end.at).toBeCloseTo(180, 0)
		expect(Math.abs(end.speed)).toBeLessThan(5)
	})
	it('gives the speed its places have', () => {
		const launch = { from: 0, to: 180, speed: -200 }
		for (const ms of [40, 120, 300]) {
			const between = (springAt(launch, ms + 0.5).at - springAt(launch, ms - 0.5).at) / 0.001
			expect(springAt(launch, ms).speed).toBeCloseTo(between, 0)
		}
	})
	it('hardly bounces', () => {
		const places = Array.from({ length: 64 }, (_, i) => springAt({ from: 0, to: 180 }, i * 10).at)
		expect(Math.max(...places)).toBeLessThan(181)
	})
})

describe('a chapter taking another\'s place', () => {
	/** Five rows of 58 px from `top`, with the open one's text under it */
	const rows = (top: number, open: number, text: number) => Array.from({ length: 5 }, (_, i) => ({ top: top + i * 58 + (i > open ? text : 0), height: 58 }))
	it('is uncovered from its top going down the list, from its bottom going up', () => {
		expect(uncover(true)[0]).toBe('inset(0 0 100% 0)')
		expect(uncover(false)[0]).toBe('inset(100% 0 0 0)')
		expect(uncover(true)[1]).toBe(uncover(false)[1])
	})
	it('brings down the rows above the one pressed by what closes, and those below by what opens', () => {
		// From the third to the fourth, which the scroll has put back where it was
		expect(strides(rows(200, 2, 170), rows(370, 3, 147), 844)).toEqual([-170, -170, -170, 0, -147])
		// Back up to the first: nothing above it moves
		expect(strides(rows(200, 2, 170), rows(200, 0, 147), 844)).toEqual([0, -147, -147, 23, 23])
	})
	it('leaves alone what never comes on screen, and what is a hair off', () => {
		expect(strides([{ top: -900, height: 300 }, { top: 900, height: 300 }, { top: -900, height: 1000 }], [{ top: -700, height: 300 }, { top: 1100, height: 300 }, { top: -700, height: 1000 }], 844)).toEqual([0, 0, -200])
		expect(strides([{ top: 100.4, height: 58 }], [{ top: 100, height: 58 }], 844)).toEqual([0])
	})
	it('has a block that carries its words along with the rows\' own', () => {
		const [before, after] = [rows(200, 2, 170), rows(370, 3, 147)]
		const way = blockWay(before, after, 2, 3)
		expect(way.block).toEqual([before[2]!.top, after[3]!.top])
		way.rows.forEach((row, i) => expect(row.map((y, k) => y + way.block[k]!)).toEqual([before[i]!.top, after[i]!.top]))
	})
})

describe('the repaint', () => {
	const lefts = columnLefts(1440, { cols: 12, gutter: 24, margin: 48, maxw: 1440 })
	/** The outline's boxes at a step, each as its left and right edge */
	const boxes = (frame: string) => {
		const x = [...frame.matchAll(/([\d.-]+)px [\d.]+/g)].map((m) => Number(m[1]))
		return Array.from({ length: x.length / 4 }, (_, i) => [x[i * 4]!, x[i * 4 + 2]!] as const)
	}
	const widths = (frame: string) => boxes(frame).map(([l, r]) => r - l)
	it('leaves from the column pressed and ends over the whole page', () => {
		const { frames, duration } = repaintFrames(1440, lefts, 1100, 'aside')
		expect(duration).toBe(260 + 9 * 26)
		expect(boxes(frames[0]!).every(([l, r]) => l === r)).toBe(true)
		const early = widths(frames[3]!)
		expect(early.indexOf(Math.max(...early))).toBe(9)
		const last = boxes(frames.at(-1)!)
		expect([last[0]![0], last.at(-1)![1]]).toEqual([0, 1440])
		last.slice(1).forEach(([l], i) => expect(l).toBeCloseTo(last[i]![1], 1))
	})
	it('falls from the top for a new theme, whole columns at a time, the one pressed first', () => {
		const { frames, duration } = repaintFrames(1440, lefts, 1100, 'down')
		expect(duration).toBe(260 + 9 * 26)
		for (const frame of frames) expect(boxes(frame)).toEqual(boxes(frames.at(-1)!))
		/** How far down each column is, in % */
		const fallen = (frame: string) => [...frame.matchAll(/px ([\d.]+)%, [\d.]+px [\d.]+%/g)].map((m) => Number(m[1]))
		expect(fallen(frames[0]!)).toEqual(Array(12).fill(0))
		expect(fallen(frames[3]!).indexOf(Math.max(...fallen(frames[3]!)))).toBe(9)
		expect(fallen(frames.at(-1)!)).toEqual(Array(12).fill(100))
	})
	it('opens from the left edges forward and from the right ones back, for the other language', () => {
		const [forward, back] = [repaintFrames(1440, lefts, 0, 'forward'), repaintFrames(1440, lefts, 1440, 'back')]
		expect([forward.duration, back.duration]).toEqual([546, 546])
		const whole = boxes(forward.frames.at(-1)!)
		for (const frame of forward.frames) expect(boxes(frame).map(([l]) => l)).toEqual(whole.map(([l]) => l))
		for (const frame of back.frames) boxes(frame).forEach(([, r], i) => expect(r).toBeCloseTo(whole[i]![1], 0))
		const falling = (all: number[]) => all.every((w, i) => i === 0 || w <= all[i - 1]!)
		expect(falling(widths(forward.frames[14]!).map((w, i) => w / (whole[i]![1] - whole[i]![0])))).toBe(true)
		expect(falling(widths(back.frames[14]!).map((w, i) => w / (whole[i]![1] - whole[i]![0])).reverse())).toBe(true)
	})
	it('has the same number of points at every step, so the browser can go from one to the next', () => {
		const { frames } = repaintFrames(390, columnLefts(390, { cols: 4, gutter: 16, margin: 20, maxw: 1440 }), 200, 'aside')
		expect(new Set(frames.map((frame) => boxes(frame).length))).toEqual(new Set([4]))
	})
})
