<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { GUIDES, MORE } from '../data/content'
import { live } from '../composables/github'
import SectionHeader from './SectionHeader.vue'
import BookCover from './BookCover.vue'

const flipped = reactive<Record<string, boolean>>({})
const shelf = ref<HTMLElement>()
let inView = false

const books = () => [...(shelf.value?.querySelectorAll<HTMLElement>('.book') ?? [])]

/** Focuses a book's visible control: its front, or the "↺ FRONT" button once turned over */
function focusBook(i: number) {
	const book = books()[i]
	const target = book?.querySelector<HTMLElement>(flipped[GUIDES[i].repo] ? '.b-turn' : '.face--front')
	if (!target) return
	target.focus({ preventScroll: true })
	target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

// 1–3 pick a book while the shelf is on screen; ← → move along it once a book has focus
function onKey(e: KeyboardEvent) {
	if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return
	const el = e.target as HTMLElement
	if (el.closest('input, textarea, select, [contenteditable]')) return
	const current = books().findIndex((b) => b.contains(document.activeElement))
	if (/^[1-9]$/.test(e.key) && Number(e.key) <= GUIDES.length && (inView || current >= 0)) {
		e.preventDefault()
		focusBook(Number(e.key) - 1)
	} else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && current >= 0) {
		e.preventDefault()
		focusBook((current + (e.key === 'ArrowRight' ? 1 : -1) + GUIDES.length) % GUIDES.length)
	}
}

let io: IntersectionObserver | undefined
onMounted(() => {
	io = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting }, { threshold: 0.25 })
	if (shelf.value) io.observe(shelf.value)
	window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
	io?.disconnect()
	window.removeEventListener('keydown', onKey)
})
</script>

<template>
	<section id="guides" class="wrap section">
		<SectionHeader num="03" title="Field guides" note="Small tools for my own work and hobbies, AI-heavy by design: I set the workflow and the architecture, agents write the code, I review every choice." />

		<div ref="shelf" class="grid12 shelf">
			<BookCover
				v-for="(g, i) in GUIDES" :key="g.repo" class="shelf__book" :guide="g" :index="i" :total="GUIDES.length"
				:flipped="!!flipped[g.repo]" @flip="flipped[g.repo] = !flipped[g.repo]"
			/>
			<aside class="shelf__card">
				<span class="label">HOW TO READ</span>
				<p>Click a book, or press <kbd>Enter</kbd> on it, to turn it over: the back cover has what it does, why I built it and its links.</p>
				<p><kbd>1</kbd>–<kbd>3</kbd> pick a book, <kbd>←</kbd> <kbd>→</kbd> move along the shelf.</p>
				<p class="shelf__live">Stars and editions are live from GitHub.</p>
				<p class="margin-note">NOTE — The covers are HTML: real, selectable text. Only the engraving is an image, 55 to 120 KB each.</p>
			</aside>
		</div>

		<div class="more">
			<div class="more__head"><span class="label">ALSO ON GITHUB</span></div>
			<a v-for="m in MORE" :key="m.repo" class="more__row" :href="m.href" target="_blank" rel="noopener">
				<span class="more__num">{{ m.number }}</span>
				<img :src="m.icon" alt="" width="36" height="36" loading="lazy" />
				<span class="more__name display">{{ m.name }}</span>
				<span class="more__text">{{ m.text }}</span>
				<span class="more__tags">{{ m.tags }}<template v-if="live[m.repo]?.stars"> · ★ {{ live[m.repo].stars }}</template></span>
				<span class="more__go">DEMO ↗</span>
			</a>
		</div>
	</section>
</template>

<style scoped>
.section { padding-top: var(--section-gap); }
.shelf { margin-top: 56px; row-gap: 40px; align-items: start; }
.shelf__book { grid-column: span 3; }
.shelf__card { grid-column: span 3; display: flex; flex-direction: column; gap: 12px; padding: 20px; border: 1.5px solid var(--ink); border-radius: var(--radius); font-size: 14px; line-height: 21px; }
.shelf__live { color: var(--accent-text); font: 600 11px var(--mono); letter-spacing: 0.04em; }
kbd { font: 600 11px var(--mono); padding: 1px 5px; border: 1px solid var(--ink); border-radius: 3px; }

.more { margin-top: 64px; }
.more__head { padding-bottom: 12px; border-bottom: 1.5px solid var(--ink); }
.more__row {
	display: grid; grid-template-columns: 40px 36px 260px 1fr 200px auto; gap: 24px; align-items: center;
	padding: 18px 16px; border-bottom: 1px solid var(--hair); text-decoration: none; border-radius: var(--radius);
	transition: background-color 140ms, color 140ms;
}
.more__row:hover, .more__row:focus-visible { background: var(--accent); color: var(--on-accent); }
.more__num { font: 400 12px var(--mono); color: var(--muted); }
.more__row:hover .more__num { color: inherit; }
.more__name { font-size: 40px; font-weight: 800; line-height: 1; }
.more__text { font-size: 15px; line-height: 22px; }
.more__tags { font: 400 11px var(--mono); letter-spacing: 0.06em; }
.more__go { font: 600 12px var(--mono); color: var(--accent-text); }
.more__row:hover .more__go { color: inherit; }

@media (max-width: 1023px) {
	.shelf { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: 16px; margin: 32px calc(var(--margin) * -1) 0; padding: 16px var(--margin) 20px; }
	.shelf__book { flex: 0 0 min(304px, 78vw); scroll-snap-align: center; }
	.shelf__card { display: none; }
	.more__row { grid-template-columns: 36px 1fr auto; gap: 4px 14px; }
	.more__num, .more__tags { display: none; }
	.more__name { font-size: 28px; }
	.more__text { grid-column: 1 / -1; font-size: 14px; }
	.more__row img { grid-row: 1; }
}
</style>
