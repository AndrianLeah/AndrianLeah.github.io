// The first drawing of a visit. src/boot/drawing.js decides on it before the first paint, and the grid's lines come down
// by CSS alone (GridOverlay.vue): here is what is left for the app, the hero's red layer after them, and the end.
import { onBeforeUnmount, onMounted, readonly, ref } from 'vue'
import { createRun } from '../lib/run'

/** A line takes this long, as in GridOverlay.vue and HeroHud.vue */
const LINE = 420

/** How long until every line of the grid is down, in ms: the app may arrive before, during or after */
function linesLeft(): number {
	const lines = [...document.querySelectorAll('.overlay__col')].flatMap((column) => column.getAnimations?.({ subtree: true }) ?? [])
	return Math.max(0, ...lines.map((line) => Number(line.effect?.getComputedTiming().endTime ?? 0) - Number(line.currentTime ?? 0)))
}

export function useFirstDrawing() {
	/** The red layer sets off after this long, in ms; undefined when it is simply there */
	const wait = ref<number>()
	const cut = () => { wait.value = undefined }
	const run = createRun()
	let first = 0
	onMounted(() => {
		const root = document.documentElement.dataset
		if (root.drawing === undefined) return
		wait.value = Math.round(linesLeft())
		// Over, the lines go back to being plain ones: a column shown later, in a wider window, doesn't draw itself again.
		// The app may be here before anything is painted, and the drawing starts with the first frame
		const whole = wait.value + LINE
		first = requestAnimationFrame(() => run.start(whole, () => {}, () => {
			delete root.drawing
			cut()
		}))
	})
	onBeforeUnmount(() => {
		cancelAnimationFrame(first)
		run.stop()
	})
	return { wait: readonly(wait), cut }
}
