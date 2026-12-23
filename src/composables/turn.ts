// A book turned by hand (States S4): it follows the pointer, half a turn for its own width, and let go it swings to the
// side it was heading for with the speed it had. Caught on its way it stops in the hand. A click, Enter or anything else
// that turns it over swings it the same way.
import { onBeforeUnmount, watch, type Ref } from 'vue'
import { matches, QUERY, reducedMotion } from '../lib/media'
import { createRun } from '../lib/run'
import { SPRING_MS, springAt } from '../lib/spring'

const HALF = 180
/** Below this many px it is a click, not a drag */
const SLACK = 6
/** How far past flat it may be pulled, in degrees */
const GIVE = 12
/** Let go, it ends on the side its speed would take it to in this long, in seconds */
const AHEAD = 0.14
/** Held still this long before letting go, in ms, it has no speed left */
const HELD = 80

export function useTurn(leaf: Ref<HTMLElement | undefined>, isFlipped: () => boolean, flip: () => void) {
	const run = createRun()
	const rest = () => (isFlipped() ? HALF : 0)
	let angle = rest()
	/** Degrees a second */
	let speed = 0
	let hand: { x: number; from: number; width: number; moved: boolean; at: number } | undefined
	/** The drag that has just ended isn't also a click */
	let dragged = false

	const paint = () => { if (leaf.value) leaf.value.style.transform = `rotateY(${angle.toFixed(2)}deg)` }
	/** At rest the styles hold it, so the page is right without this too */
	function settle() {
		angle = rest()
		speed = 0
		if (leaf.value) leaf.value.style.transform = ''
	}
	function swing() {
		if (reducedMotion()) {
			run.stop()
			settle()
			return
		}
		const launch = { from: angle, to: rest(), speed }
		paint()
		run.start(SPRING_MS, (ms) => {
			;({ at: angle, speed } = springAt(launch, ms))
			paint()
		}, settle)
	}
	watch(isFlipped, swing, { flush: 'post' })
	onBeforeUnmount(() => run.stop())

	function release(e: PointerEvent) {
		if (!hand) return
		const { moved, at } = hand
		hand = undefined
		if (moved) {
			dragged = true
			setTimeout(() => { dragged = false })
			if (e.timeStamp - at > HELD) speed = 0
			// Turned over, the watcher swings it
			if (angle + speed * AHEAD > HALF / 2 !== isFlipped()) {
				flip()
				return
			}
		}
		if (angle !== rest()) swing()
	}

	return {
		pointerdown(e: PointerEvent) {
			// A finger on the phone's shelf slides the shelf; a link on the back stays a link
			if (e.button || (e.pointerType === 'touch' && matches(QUERY.phone)) || (e.target instanceof Element && e.target.closest('a'))) return
			const width = (e.currentTarget as HTMLElement).clientWidth
			if (!width) return
			run.stop()
			hand = { x: e.clientX, from: angle, width, moved: false, at: e.timeStamp }
		},
		pointermove(e: PointerEvent) {
			if (!hand) return
			if (!hand.moved) {
				if (Math.abs(e.clientX - hand.x) < SLACK) return
				hand = { ...hand, x: e.clientX, moved: true, at: e.timeStamp }
				speed = 0
				;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
				return
			}
			const next = Math.min(HALF + GIVE, Math.max(-GIVE, hand.from + ((hand.x - e.clientX) / hand.width) * HALF))
			const seconds = (e.timeStamp - hand.at) / 1000
			if (seconds > 0) speed = speed / 2 + (next - angle) / seconds / 2
			hand.at = e.timeStamp
			angle = next
			paint()
		},
		pointerup: release,
		pointercancel: release,
		/** The browser's own drag of the picture would take the pointer away */
		dragstart: (e: DragEvent) => e.preventDefault(),
		/** Before the buttons see it: the click a drag ends with turns nothing */
		clickCapture(e: MouseEvent) {
			if (!dragged) return
			e.stopPropagation()
			e.preventDefault()
		},
	}
}
