// Motion that has a job: titles decode once when they enter, and the top bar knows which section you are reading.

import { ref, type Directive } from 'vue'
import { SECTIONS } from '../data/content'

const GLYPHS = '#%@&$0123456789/█'
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** v-decode: the title resolves from scrambled characters, left to right, once (300 ms). Screen readers get the real text. */
export const vDecode: Directive<HTMLElement> = {
	mounted(el) {
		const text = el.textContent ?? ''
		el.setAttribute('aria-label', text)
		if (reduced()) return
		const io = new IntersectionObserver(([entry]) => {
			if (!entry.isIntersecting) return
			io.disconnect()
			if (document.visibilityState !== 'visible') return
			// Frames stop in a hidden tab: the real title comes back regardless
			setTimeout(() => { el.textContent = text }, 450)
			const start = performance.now()
			const frame = (now: number) => {
				const t = Math.min(1, (now - start) / 300)
				const solved = Math.floor(text.length * t)
				el.textContent = [...text]
					.map((ch, i) => (i < solved || ch === ' ' || ch === '/' || ch === '\n' ? ch : GLYPHS[(i * 7 + Math.floor(now / 40)) % GLYPHS.length]))
					.join('')
				if (t < 1) requestAnimationFrame(frame)
				else el.textContent = text
			}
			requestAnimationFrame(frame)
		}, { threshold: 0.6 })
		io.observe(el)
	},
}

/** Index of the section in view, for the "§ NN NAME · P. n/7" counter */
export const currentSection = ref(0)

export function watchSections() {
	const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[]
	const io = new IntersectionObserver(
		(entries) => {
			for (const e of entries) if (e.isIntersecting) currentSection.value = els.indexOf(e.target as HTMLElement)
		},
		{ rootMargin: '-45% 0px -50% 0px' },
	)
	els.forEach((el) => io.observe(el))
}
