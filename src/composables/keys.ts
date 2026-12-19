// The page's keys go to the part most on screen as it scrolls, with no click or Tab first: the workflow's chapters,
// the shelf, the TV. Scrolling doesn't move focus (Space would then press whatever it landed on): the first key a
// part takes brings focus onto it, ring and all, and from there its own keys work as they always did. A part takes
// only its own keys, never those that scroll the page (↑ ↓, Space, Page Up/Down, Home, End) while focus is elsewhere.
import { onBeforeUnmount, onMounted, type Ref } from 'vue'

export interface KeyPart {
	/** What is measured on screen */
	el: Ref<HTMLElement | undefined>
	/** Where its focus lives, if wider than what is measured (the TV's remote sits beside its screen) */
	root?: Ref<HTMLElement | undefined>
	/**
	 * A key for the part while it is the most on screen and focus is elsewhere; true when it took the key.
	 * `idle` says focus is on nothing that answers Enter itself, such as a link.
	 */
	take(e: KeyboardEvent, idle: boolean): boolean
}

const parts = new Set<KeyPart>()

/** How much of a part is on screen under the top bar, in px; 0 until half of it, or half the screen, is */
function seen(el: HTMLElement) {
	const bar = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
	const r = el.getBoundingClientRect()
	const px = Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, bar))
	return px >= Math.min(r.height, innerHeight - bar) / 2 ? px : 0
}

function owner() {
	let best: KeyPart | undefined
	let most = 0
	for (const part of parts) {
		const px = part.el.value ? seen(part.el.value) : 0
		if (px > most) { most = px; best = part }
	}
	return best
}

const ANSWERS_ENTER = 'a[href], button, summary, [role="button"], [role="tab"], [tabindex]:not([tabindex="-1"])'

function onKey(e: KeyboardEvent) {
	if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return
	if (document.querySelector('dialog[open]')) return
	const active = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null
	if (active?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return
	const part = owner()
	if (!part) return
	// Focus already in the part on screen: its own keys
	if (active && (part.root ?? part.el).value?.contains(active)) return
	if (part.take(e, !active?.matches(ANSWERS_ENTER))) {
		e.preventDefault()
		// Focus may still be in a part scrolled away: that part mustn't act on the same key
		e.stopImmediatePropagation()
	}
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
