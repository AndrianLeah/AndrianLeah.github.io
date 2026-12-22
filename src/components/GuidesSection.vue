<script setup lang="ts">
import { onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { GUIDES, GUIDES_TEXT as G, MORE } from '../data/content'
import { live } from '../composables/github'
import { useKeyPart } from '../composables/keys'
import SectionHeader from './SectionHeader.vue'
import BookCover from './BookCover.vue'
import TvSet from './TvSet.vue'

const flipped = reactive<Record<string, boolean>>({})
const shelf = ref<HTMLElement>()

const books = () => [...(shelf.value?.querySelectorAll<HTMLElement>('.book') ?? [])]

/** Focuses a book's visible control: its front, or the "↺ FRONT" button once turned over */
function focusBook(i: number) {
	const book = books()[i]
	const target = book?.querySelector<HTMLElement>(flipped[GUIDES[i].repo] ? '.b-turn' : '.face--front')
	if (!target) return
	target.focus({ preventScroll: true })
	target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
}

const pick = (key: string) => (/^[1-9]$/.test(key) && Number(key) <= GUIDES.length ? Number(key) - 1 : -1)

// Once a book has focus: 1–4 pick a book, ← → move along the shelf
function onKey(e: KeyboardEvent) {
	if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return
	const current = books().findIndex((b) => b.contains(document.activeElement))
	if (current < 0) return
	if (pick(e.key) >= 0) {
		e.preventDefault()
		focusBook(pick(e.key))
	} else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
		e.preventDefault()
		focusBook((current + (e.key === 'ArrowRight' ? 1 : -1) + GUIDES.length) % GUIDES.length)
	}
}

// The carousel's page: on phones the book nearest the shelf's centre; from 600 px, where the covers snap to the
// margin, the book nearest the margin, and the last one once the shelf is scrolled to its end
const inViewBook = ref(0)
function onScroll() {
	const el = shelf.value
	if (!el) return
	const list = books()
	if (!list.length) return
	if (getComputedStyle(list[0]).scrollSnapAlign.includes('start')) {
		if (el.scrollLeft >= el.scrollWidth - el.clientWidth - 1) { inViewBook.value = list.length - 1; return }
		const edge = el.scrollLeft + parseFloat(getComputedStyle(el).paddingLeft)
		let best = 0
		list.forEach((b, i) => { if (Math.abs(b.offsetLeft - edge) < Math.abs(list[best].offsetLeft - edge)) best = i })
		inViewBook.value = best
		return
	}
	const mid = el.scrollLeft + el.clientWidth / 2
	let best = 0
	list.forEach((b, i) => {
		if (Math.abs(b.offsetLeft + b.offsetWidth / 2 - mid) < Math.abs(list[best].offsetLeft + list[best].offsetWidth / 2 - mid)) best = i
	})
	inViewBook.value = best
}

// While the shelf is the most on screen and no book has focus: 1–4 pick a book, ← → bring focus onto the one in view
useKeyPart({
	el: shelf,
	take(e) {
		if (pick(e.key) >= 0) focusBook(pick(e.key))
		else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') focusBook(inViewBook.value)
		else return false
		return true
	},
})

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
	<section id="guides" class="wrap section">
		<SectionHeader num="03" :title="G.title" :note="G.note" />

		<div ref="shelf" class="grid12 shelf" @scroll.passive="onScroll">
			<BookCover
				v-for="(g, i) in GUIDES" :key="g.repo" class="shelf__book" :guide="g" :index="i" :total="GUIDES.length"
				:flipped="!!flipped[g.repo]" @flip="flipped[g.repo] = !flipped[g.repo]"
			/>
		</div>
		<p class="shelf__hint hide-m">{{ G.hint }}</p>
		<!-- Phones: which book is in view, and how to use the carousel -->
		<p class="pager only-m" aria-hidden="true">
			<span>{{ GUIDES.map((_, i) => (i === inViewBook ? '■' : '□')).join(' ') + '   ' + G.pager }}</span>
			<span class="pager__count">{{ String(inViewBook + 1).padStart(2, '0') }} / {{ String(GUIDES.length).padStart(2, '0') }}</span>
		</p>

		<!-- My Android TV apps, on the TV they live on -->
		<TvSet />

		<div class="more hide-m">
			<div class="more__head"><span class="label">{{ G.also }}</span><span class="label hide-m">{{ G.live }}</span></div>
			<a v-for="m in MORE" :key="m.repo" class="more__row" :href="m.href" target="_blank" rel="noopener">
				<span class="more__num">{{ m.number }}</span>
				<img :src="m.icon" alt="" width="36" height="36" loading="lazy" />
				<span class="more__name display">{{ m.name }}</span>
				<span class="more__text">{{ m.text }}</span>
				<span class="more__tags">{{ m.tags }}<template v-if="live[m.repo]?.stars"> · ★ {{ live[m.repo].stars }}</template></span>
				<span class="more__go">{{ G.demo }}</span>
			</a>
		</div>
	</section>
</template>

<style scoped>
.section { padding-top: var(--section-gap); }
/* The covers keep their 304 × 400 size and start on columns 1, 4, 7 and 10 */
.shelf { margin-top: var(--space-64); align-items: start; }
.shelf__book { grid-column: span 3; width: calc(100% * 304 / 318); }
.shelf__hint { margin-top: var(--space-32); font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); white-space: pre; }

.more { margin-top: var(--space-40); }
.more__head { display: flex; justify-content: space-between; gap: var(--space-24); padding-bottom: 12px; border-bottom: var(--border) solid var(--ink); }
/* Project row component: 18/16 padding, 24 gaps, the text takes what is left */
.more__row {
	display: grid; grid-template-columns: auto 36px 260px 1fr 200px auto; gap: var(--space-24); align-items: center;
	padding: 18px 16px; border-bottom: 1px solid var(--hair); text-decoration: none; border-radius: var(--radius);
	transition: background-color 140ms, color 140ms;
}
.more__row:hover, .more__row:focus-visible { background: var(--accent); color: var(--on-accent); }
.more__num { font: var(--t-ui); color: var(--muted); }
.more__row:hover .more__num, .more__row:focus-visible .more__num { color: inherit; opacity: 0.8; }
.more__name { font: var(--t-title); }
.more__text { font: var(--t-text); color: var(--ink-85); }
.more__row:hover .more__text, .more__row:focus-visible .more__text { color: inherit; opacity: 0.9; }
.more__tags { font: var(--t-label); letter-spacing: var(--track-label); }
.more__go { font: var(--t-button); color: var(--accent-text); }
.more__row:hover .more__go, .more__row:focus-visible .more__go { color: inherit; }

/* Mobile · Light: a carousel of 304 px covers, 44 px in from the edges, 16 apart; the pager 16 below */
@media (max-width: 1023px) {
	/* A scrolling row clips what sticks out above and below it: 12 px of padding hold a selected book's 6 px lift
	   and its 3 px outline, and the margins take them back so the covers stay 16 from the title and the pager */
	.shelf { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: var(--space-16); margin: calc(var(--space-16) - 12px) calc(var(--margin) * -1) -12px; padding: 12px calc((100vw - min(304px, 78vw)) / 2); scrollbar-width: none; }
	.shelf::-webkit-scrollbar { display: none; }
	.shelf__book { flex: 0 0 min(304px, 78vw); width: auto; scroll-snap-align: center; }
	.pager { display: flex; justify-content: space-between; margin-top: var(--space-16); font: var(--t-label); letter-spacing: var(--track-label); white-space: pre; }
	.pager__count { color: var(--muted); }
}
/* Tablets (S7 in the mockup): the first cover sits on the margin and the covers snap to it, so the second one
   shows whole instead of a centred cover with an empty strip on its left */
@media (min-width: 600px) and (max-width: 1023px) {
	.shelf { padding-inline: var(--margin); scroll-padding-inline: var(--margin); }
	.shelf__book { scroll-snap-align: start; }
}
</style>
