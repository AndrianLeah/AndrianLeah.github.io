// The workflow's chapters taking each other's place. The block that marks the open one, what it opens and, on phones, all
// that makes room for it are one movement: they set off in the same frame, on the page's spring, and land together. From
// the keyboard and with reduced motion the next chapter is simply there.
import { nextTick, onBeforeUnmount, ref, type Ref } from 'vue'
import { blockWay, strides, uncover, type Box } from '../lib/chapters'
import { reducedMotion } from '../lib/media'
import { createRun } from '../lib/run'

/** How long the block takes, in ms, and with it everything else */
const SLIDE = 340
/** Their first frame may come this late on a slow phone. They hold their last one meanwhile, so nobody sees the wait */
const LATE = 160

export interface ChapterParts {
	/** Whether each chapter unfolds under its row, instead of beside the list */
	phone: Ref<boolean>
	rows: Ref<HTMLElement[]>
	/** The chapters in the panel, one over the other */
	pages: Ref<HTMLElement[]>
	/** The block, with the rows drawn again in its colours; its styles say the easing everything takes */
	block: Ref<HTMLElement | undefined>
}

/** What moves, and through which frames */
type Move = [el: Element, frames: Keyframe[]]

/** Everything beside an element, and beside what holds it, up to the page: what a change of its height moves */
function around(el: Element): Element[] {
	const all: Element[] = []
	for (let at = el; at.parentElement && at !== document.body && at.tagName !== 'MAIN'; at = at.parentElement) all.push(...[...at.parentElement.children].filter((other) => other !== at))
	return all
}

const place = (el: Element): Box => el.getBoundingClientRect()
const down = (from: number, to = 0): Keyframe[] => [from, to].map((y) => ({ transform: `translateY(${y}px)` }))
const cut = (frames: string[]): Keyframe[] => frames.map((clipPath) => ({ clipPath }))

export function useChapters(count: number, start: number, { phone, rows, pages, block }: ChapterParts) {
	const open = ref(start)
	/** The chapter that was open, still there under the new one until it is covered */
	const under = ref<number>()
	const run = createRun()
	let moving: Animation[] = []

	/** Cuts to the end: everything at its place, and the chapter underneath gone */
	function land() {
		run.stop()
		for (const move of moving.splice(0)) move.cancel()
		under.value = undefined
	}
	onBeforeUnmount(land)

	/** Beside the list: the block slides to its row and the panel uncovers the chapter the same way. Measured before the
	    change; what it returns, after it */
	function pass(from: number, to: number): () => Move[] {
		const mark = block.value!
		const before = getComputedStyle(mark).clipPath
		return () => [[mark, cut([before, getComputedStyle(mark).clipPath])], [pages.value[to]!, cut(uncover(to > from))]]
	}

	/** Under the rows: what the change has moved on screen comes from where it was, the rows closing over the old text as
	    they come down and uncovering the new */
	function unfold(from: number, to: number): () => Move[] {
		const [mark, row] = [block.value!, rows.value]
		const text = (i: number) => row[i]!.nextElementSibling!
		const old = text(from)
		const movable = [...row, old, ...around(mark.parentElement!)]
		const before = movable.map(place)
		return () => {
			const after = movable.map(place)
			const way = blockWay(before.slice(0, count), after.slice(0, count), from, to)
			const top = place(mark.parentElement!).top
			return [
				...strides(before, after, innerHeight).flatMap((by, i): Move[] => (by ? [[movable[i]!, down(by)]] : [])),
				[old, cut(uncover(false).reverse())],
				[text(to), cut(uncover(true))],
				[mark, down(way.block[0]! - top, way.block[1]! - top)],
				...way.rows.map(([a, b], i): Move => [mark.children[i]!, down(a!, b)]),
			]
		}
	}

	/** Opens a chapter, round from the last to the first. `slide` is off for the keyboard */
	async function select(i: number, slide = true) {
		const [from, to] = [open.value, (i + count) % count]
		if (to === from) return
		// On phones the row pressed stays under the finger, even one caught on its way: the page scrolls by what the change
		// above it takes or gives, at once
		const row = phone.value && slide ? rows.value[to] : undefined
		const y = row && place(row).top
		const hold = () => {
			const by = row ? place(row).top - y! : 0
			if (by) scrollBy({ top: by, behavior: 'instant' })
		}
		land()
		hold()
		const moves = slide && !reducedMotion() ? (phone.value ? unfold : pass)(from, to) : undefined
		if (moves) under.value = from
		open.value = to
		await nextTick()
		if (open.value !== to) return
		hold()
		if (!moves) return
		run.start(SLIDE + LATE, () => {}, land)
		const easing = getComputedStyle(block.value!).transitionTimingFunction
		moving = moves().map(([el, frames]) => el.animate(frames, { duration: SLIDE, easing, fill: 'both' }))
	}

	return { open, under, select }
}
