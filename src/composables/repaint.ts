// The page changing as a whole crosses the grid column by column: a new accent or theme from the control that was pressed
// (States S1), the other language, which is another page, from one of its ends. Without View Transitions, or with reduced
// motion, it changes at once.
import { reducedMotion } from '../lib/media'
import { repaintFrames, type Way } from '../lib/repaint'
import { pageColumns } from './columns'

/** The middle of what is being pressed, by the pointer or a key */
let pressed: number | undefined
/** The last crossing, for browsers that don't keep it themselves: over or not, it can be told to end */
let crossing: ViewTransition | undefined

/** Opens the new page over the old one, along its columns */
function open(from: number, way: Way) {
	const { frames, duration } = repaintFrames(innerWidth, pageColumns(), from, way)
	document.documentElement.animate({ clipPath: frames }, { duration, pseudoElement: '::view-transition-new(root)' })
}

/** `apply` changes the colours; the page crosses over to them, sideways or down */
export function repaint(apply: () => void, way: Extract<Way, 'aside' | 'down'>): void {
	// A theme that follows the system has no control: it starts from the first column
	const from = pressed ?? 0
	if (!('startViewTransition' in document) || reducedMotion()) {
		apply()
		return
	}
	crossing = document.startViewTransition(apply)
	crossing.ready.then(() => open(from, way), () => { /* Cut short: the page already has the new colours */ })
}

function note(e: MouseEvent) {
	const control = e.target instanceof Element ? e.target.closest('button, a') : null
	if (!control) return
	const { left, right } = control.getBoundingClientRect()
	pressed = (left + right) / 2
	// What it changes, it changes now: whatever comes later is not its doing
	setTimeout(() => { pressed = undefined })
}

/** The other language's page has settled (src/boot/place.js): Italian opens from the first column, English from the last */
function arrive({ detail }: CustomEvent<ViewTransition>) {
	crossing = detail
	crossing.types.add('crossing')
	if (document.documentElement.lang === 'it') open(0, 'forward')
	else open(innerWidth, 'back')
}

// A page on its way is a picture, and the browser gives every press on it to <html>. So a press ends the crossing, and
// the click goes to what is really there: nobody waits for an animation.
const cut = () => (document.activeViewTransition ?? crossing)?.skipTransition()
function passOn(e: MouseEvent) {
	if (e.target !== document.documentElement) return
	requestAnimationFrame(() => {
		const under = document.elementFromPoint(e.clientX, e.clientY)
		if (!under || under === document.documentElement) return
		under.closest<HTMLElement>('a, button')?.focus({ preventScroll: true })
		under.dispatchEvent(new MouseEvent('click', e))
	})
}

/** Listens for what sets a crossing off, and for what is pressed during one; returns how to stop */
export function watchCrossings(): () => void {
	const listening = new AbortController()
	const { signal } = listening
	document.addEventListener('click', note, { capture: true, signal })
	document.addEventListener('pointerdown', cut, { capture: true, signal })
	document.addEventListener('click', passOn, { capture: true, signal })
	addEventListener('arrive', arrive, { signal })
	return () => listening.abort()
}
