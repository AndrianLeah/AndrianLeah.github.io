// The page's grid as it is laid out now, for what measures against it: the redlines, the titles' dimension lines and the
// repaint that crosses the columns.
import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { columnLefts, columnsCovered, span } from '../lib/grid'

function tokens() {
	const root = getComputedStyle(document.documentElement)
	const px = (name: string, fallback: number) => parseFloat(root.getPropertyValue(name)) || fallback
	return { cols: px('--cols', 12), gutter: px('--gutter', 24), margin: px('--margin', 48), maxw: px('--maxw', 1440) }
}

/** The left edge of every column, from the left of the window */
export const pageColumns = (): number[] => columnLefts(document.documentElement.clientWidth, tokens())

/** The grid of the block an element is in */
function gridAround(el: HTMLElement) {
	const wrap = el.closest<HTMLElement>('.wrap')
	const margins = wrap ? 2 * parseFloat(getComputedStyle(wrap).paddingLeft) : 0
	return { ...tokens(), inner: (wrap?.clientWidth ?? innerWidth) - margins }
}

/** How many columns a width inside `el`'s block covers */
export const columnsUnder = (el: HTMLElement, width: number): number => columnsCovered(width, gridAround(el))

/** The columns an element covers from the first, and the px left beside it before column `next`; kept current, and
    nothing until it is measured */
export function useColumns(el: Ref<HTMLElement | undefined>, next: number): Readonly<Ref<{ columns: number; room: number } | undefined>> {
	const covered = ref<{ columns: number; room: number }>()
	const measure = () => {
		if (!el.value) return
		const [grid, width] = [gridAround(el.value), el.value.offsetWidth]
		covered.value = { columns: columnsCovered(width, grid), room: span(next - 1, grid) + grid.gutter - width }
	}
	let observer: ResizeObserver | undefined
	onMounted(() => {
		measure()
		observer = new ResizeObserver(measure)
		if (el.value) observer.observe(el.value)
	})
	onBeforeUnmount(() => observer?.disconnect())
	return covered
}
