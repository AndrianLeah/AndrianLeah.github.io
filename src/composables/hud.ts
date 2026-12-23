// The hero's measuring layer: the name's height on a dimension line, in the two columns the name leaves free, and a
// crosshair that follows the pointer and snaps to the columns. Measured when the hero changes size, so a move of the
// pointer only reads the hero's own place.
import { computed, onBeforeUnmount, onMounted, reactive, ref, type Ref } from 'vue'
import { columnAt, snap, type Column } from '../lib/grid'
import { useFirstDrawing } from './drawing'

// Big Shoulders Display, in em: the capitals run from 0.184 below the text's box (its ascent is 0.984) down to the
// baseline, 0.8 tall; after the last letter come its side bearing and the tracking (--track-name)
const CAP_TOP = 0.184
const CAP_HEIGHT = 0.8
const LAST_BEARING = 0.0555
/** From one line of the name to the next, in em (HeroSection.vue) */
const LINE = 276 / 340
/** The name fills ten columns: the measurements stand in the ones from here, and the dimension in the gutter before */
const FREE = 10
const DIMENSION_ROOM = 20
/** The readout on one line; where the free columns are narrower it takes two */
const READOUT = 203
/** From the crosshair to its readout, and from the middle of the name to the crosshair's resting place, clear of CAP */
const READOUT_GAP = 16
const REST = 11
/** How far under the name, and the block beside it, the crosshair's upright ends at rest: above the hero's words */
const PAST = 26

export function useHud(hero: Ref<HTMLElement | undefined>, columnRow: Ref<HTMLElement | undefined>, name: Ref<HTMLElement | undefined>) {
	/** The name's capitals, in the hero's own px; `fits` when the name ends before the free columns */
	const cap = reactive({ top: 0, height: 0, fits: false })
	/** The columns the name leaves free */
	const free = reactive({ left: 0, width: 0 })
	const cross = reactive({ x: 0, y: 230, foot: 0, column: FREE + 1 })
	/** The hero's own place: `top` from the top of the page, and where the readout stops, at the page's margin */
	const box = reactive({ top: 0, stop: 0 })
	let columns: Column[] = []
	const pointed = ref(false)

	function measure() {
		const el = name.value
		const row = columnRow.value
		const outer = hero.value?.getBoundingClientRect()
		if (!el || !row || !outer) return
		columns = [...row.children].map((column) => {
			const { left, right } = column.getBoundingClientRect()
			return { left: left - outer.left, right: right - outer.left }
		})
		const size = parseFloat(getComputedStyle(el).fontSize)
		const range = document.createRange()
		range.selectNodeContents(el)
		const text = range.getBoundingClientRect()
		free.left = columns[FREE]?.left ?? 0
		free.width = (columns.at(-1)?.right ?? 0) - free.left
		box.top = Math.round(outer.top + window.scrollY)
		box.stop = outer.width - parseFloat(getComputedStyle(row.parentElement ?? row).paddingRight) - free.width
		cap.height = Math.round(size * CAP_HEIGHT)
		cap.top = Math.round(text.top - outer.top + size * CAP_TOP)
		cap.fits = text.right - outer.left - size * LAST_BEARING <= free.left - DIMENSION_ROOM
		// Until the pointer comes, the crosshair waits on the first free column, a line that is already drawn
		if (!pointed.value) {
			cross.x = Math.round(free.left)
			cross.y = Math.round(cap.top + cap.height / 2 + REST)
			cross.foot = Math.round(cap.top + size * LINE + cap.height + PAST)
		}
	}

	const drawing = useFirstDrawing()

	function follow(e: PointerEvent) {
		const outer = hero.value?.getBoundingClientRect()
		if (!outer) return
		const x = snap(e.clientX - outer.left, columns)
		cross.column = columnAt(x, columns)
		cross.x = Math.round(x)
		cross.y = Math.round(e.clientY - outer.top)
		pointed.value = true
		drawing.cut()
	}

	let observer: ResizeObserver | undefined
	onMounted(() => {
		measure()
		void document.fonts?.ready.then(measure)
		observer = new ResizeObserver(measure)
		if (hero.value) observer.observe(hero.value)
	})
	onBeforeUnmount(() => observer?.disconnect())

	const four = (n: number) => String(n).padStart(4, '0')
	return {
		cap,
		free,
		cross,
		/** Coordinates on the page, as the mockup gives them: the hero starts below the top bar */
		readout: computed(() => `X ${four(cross.x)}  Y ${four(cross.y + box.top)}${free.width < READOUT ? '\n' : '  ·  '}COL ${cross.column}`),
		/** Where the upright ends: at rest above the words, after the pointer at the hero's own foot */
		upright: computed(() => (pointed.value ? undefined : `${cross.foot}px`)),
		/** The readout goes right of the crosshair, and slides to a stop at the margin; at rest it is in the free columns */
		readoutLeft: computed(() => (pointed.value ? Math.min(cross.x + READOUT_GAP, box.stop) : free.left)),
		wait: drawing.wait,
		follow,
	}
}

export type Hud = ReturnType<typeof useHud>
