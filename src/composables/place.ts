// Leaving through the top bar's language switch: the place you are at goes with you, for this tab and this time only.
// src/boot/place.js puts it back on the other page.
import { onBeforeUnmount, onMounted } from 'vue'
import type { Lang } from '../data/content'
import { placeIn } from '../lib/place'
import { STORAGE, writeStored, writeStoredText } from '../lib/storage'
import { currentSection } from './sections'

export function useLeaving() {
	/** The language you are leaving for, once its link is followed in this tab, and whether a key did it */
	let to: Lang | undefined
	let keys = false

	const keepPlace = () => {
		const section = document.getElementById(currentSection.value)
		const foot = document.querySelector('.bar')?.getBoundingClientRect().bottom ?? 0
		if (section) writeStored(STORAGE.place, { to, keys, id: section.id, ...placeIn(section.getBoundingClientRect(), foot) }, 'sessionStorage')
	}
	/** The switch is followed: the choice is kept however it opens, the place only where this page gives way to the other */
	const follow = (e: MouseEvent, lang: Lang) => {
		writeStoredText(STORAGE.lang, lang)
		if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
		to = lang
		keys = e.detail === 0
		keepPlace()
	}
	/** This page gives way to another. Only the switch crosses over; you may have scrolled on since you pressed it */
	const leave = ({ viewTransition }: PageSwapEvent) => {
		viewTransition?.ready.catch(() => { /* Skipped: the other page is simply there */ })
		if (to && viewTransition) {
			keepPlace()
			viewTransition.types.add('language')
		} else viewTransition?.skipTransition()
		to = undefined
	}
	onMounted(() => addEventListener('pageswap', leave))
	onBeforeUnmount(() => removeEventListener('pageswap', leave))
	return follow
}
