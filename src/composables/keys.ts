// The page's keys go to the part most on screen as it scrolls, with no click or Tab first: the workflow's chapters,
// the shelf, the TV. Scrolling doesn't move focus (Space would then press whatever it landed on): the first key a
// part takes brings focus onto it, ring and all, and from there its own keys work as they always did. A part takes
// only its own keys, never those that scroll the page (↑ ↓, Space, Page Up/Down, Home, End) while focus is elsewhere,
// and one scrolled out of sight takes none, even with focus still in it: the page scrolls on from where you are. Only
// Enter and Space still press the button in focus, wherever it is, as in any page.
import { onBeforeUnmount, onMounted, type Ref } from 'vue'

export interface KeyPart {
	/** What is measured on screen */
	el: Readonly<Ref<HTMLElement | undefined>>
	/** Where its focus lives, if wider than what is measured (the TV's remote sits beside its screen) */
	root?: Readonly<Ref<HTMLElement | undefined>>
	/**
	 * A key for the part while it is the most on screen and focus is elsewhere; true when it took the key.
	 * `idle` says focus is on nothing that answers Enter itself, such as a link.
	 */
	take(e: KeyboardEvent, idle: boolean): boolean
}

const parts = new Set<KeyPart>()

/** A key by itself, not already taken: a shortcut such as Alt+← stays the browser's, Shift+→ extends a selection. Shift
    with a character is how some keyboards type it: the digits of a French one */
export const isPlainKey = (e: KeyboardEvent): boolean => !(e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || (e.shiftKey && e.key.length > 1) || e.isComposing)

/** The top bar's height, which hides what scrolls under it */
const barHeight = () => parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0

/** How much of a part is on screen under the top bar, in px; 0 until half of it, or half the screen, is */
function seen(el: HTMLElement, bar: number) {
	const r = el.getBoundingClientRect()
	const px = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, bar))
	return px >= Math.min(r.height, innerHeight - bar) / 2 ? px : 0
}

function owner() {
	const bar = barHeight()
	let best: KeyPart | undefined
	let most = 0
	for (const part of parts) {
		const px = part.el.value ? seen(part.el.value, bar) : 0
		if (px > most) { most = px; best = part }
	}
	return best
}

const rootOf = (part: KeyPart) => (part.root ?? part.el).value

/** Whether a part is wholly off the screen */
function away(part: KeyPart) {
	const r = rootOf(part)?.getBoundingClientRect()
	return !!r && (r.bottom <= barHeight() || r.top >= innerHeight)
}

const ANSWERS_ENTER = 'a[href], button, summary, [role="button"], [role="tab"], [tabindex]:not([tabindex="-1"])'

function onKey(e: KeyboardEvent) {
	if (!isPlainKey(e)) return
	if (document.querySelector('dialog[open]')) return
	const active = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null
	if (active?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return
	const focused = active ? [...parts].find((part) => rootOf(part)?.contains(active)) : undefined
	const part = owner()
	// Focus already in the part on screen: its own keys
	if (part && part === focused) return
	const taken = part?.take(e, !active?.matches(ANSWERS_ENTER)) ?? false
	if (taken) e.preventDefault()
	// A part mustn't act on a key another one took, nor on any once it is out of sight
	if (taken || (focused && away(focused))) e.stopImmediatePropagation()
}

/** Joins the page's key routing while the component is mounted */
export function useKeyPart(part: KeyPart) {
	onMounted(() => {
		if (!parts.size) window.addEventListener('keydown', onKey, true)
		parts.add(part)
	})
	onBeforeUnmount(() => {
		parts.delete(part)
		if (!parts.size) window.removeEventListener('keydown', onKey, true)
	})
}
