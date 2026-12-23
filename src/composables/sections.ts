// Which section you are reading: the top bar's counter, its marked link and the language switch all follow it.
import { readonly, ref } from 'vue'
import type { Content, SectionId } from '../data/content'

const current = ref<SectionId>('top')

export const currentSection = readonly(current)

/** From when the page has loaded, its fonts too, a link glides to its section. Before, it goes there at once: a page still
    growing would end the glide beside it */
export async function smoothLinks(): Promise<void> {
	if (document.readyState !== 'complete') await new Promise((done) => { addEventListener('load', done, { once: true }) })
	await document.fonts?.ready
	document.documentElement.dataset.smooth = ''
}

/** Follows the section across the middle of the window; returns how to stop */
export function watchSections(sections: Content['sections']): () => void {
	if (!('IntersectionObserver' in window)) return () => {}
	const found = sections.flatMap(({ id }) => {
		const el = document.getElementById(id)
		return el ? [{ id, el }] : []
	})
	const last = found.at(-1)
	if (!last) return () => {}

	// Around an edge two sections cross the middle at once: the lower one counts, in both directions
	const crossing = new Set<Element>()
	// The last section can be too short for its top to reach the middle: seen whole, the page is at its end. Whole is 99 %,
	// as heights have fractions of a pixel and the last one may stay cut off
	const WHOLE = 0.99
	let atEnd = false
	// The one a link took you to counts while it starts at the top of the window: a short one ends above the middle
	const asked = () => found.find(({ id, el }) => {
		if (location.hash !== `#${id}`) return false
		const { top } = el.getBoundingClientRect()
		return top >= 0 && top < innerHeight / 4
	})
	const update = () => {
		const section = atEnd ? last : asked() ?? found.findLast(({ el }) => crossing.has(el))
		if (section) current.value = section.id
	}
	document.addEventListener('scrollend', update)

	const middle = new IntersectionObserver((entries) => {
		for (const { target, isIntersecting } of entries) crossing[isIntersecting ? 'add' : 'delete'](target)
		update()
	}, { rootMargin: '-45% 0px -50% 0px' })
	for (const { el } of found) middle.observe(el)
	const end = new IntersectionObserver((entries) => {
		atEnd = (entries.at(-1)?.intersectionRatio ?? 0) >= WHOLE
		update()
	}, { threshold: [0, WHOLE] })
	end.observe(last.el)
	return () => {
		middle.disconnect()
		end.disconnect()
		document.removeEventListener('scrollend', update)
	}
}
