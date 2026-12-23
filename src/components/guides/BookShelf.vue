<script setup lang="ts">
// The field guides: four across on desktop, a carousel on phones and tablets. ← → move along the shelf, a digit picks
// a book, Enter turns it over.
import { computed, reactive, ref } from 'vue'
import { useContent } from '../../composables/content'
import { isPlainKey, useKeyPart } from '../../composables/keys'
import type { Book } from '../../data/content'
import { shownItem, wholeItem, type Scroll } from '../../lib/carousel'
import { pad2 } from '../../lib/format'
import { reducedMotion } from '../../lib/media'
import BookCover from './BookCover.vue'
import PartHead from './PartHead.vue'

const { books, guides } = useContent()

const shelf = ref<HTMLElement>()
const covers = reactive<InstanceType<typeof BookCover>[]>([])
const flipped = reactive<Partial<Record<Book['repo'], boolean>>>({})

/** The key's book, by its place on the shelf: "1" is the first */
const pick = (key: string) => (/^[1-9]$/.test(key) && Number(key) <= books.length ? Number(key) - 1 : null)
const STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }

function onKey(e: KeyboardEvent) {
	if (!isPlainKey(e)) return
	const current = covers.findIndex((cover) => e.target instanceof Node && cover.root?.contains(e.target))
	const step = STEPS[e.key]
	const to = step ? (current + step + books.length) % books.length : pick(e.key)
	if (to === null) return
	e.preventDefault()
	covers[to]?.focus()
}

/** The carousel's page: the book the phone or the tablet is showing */
const shown = ref(0)
const dots = computed(() => books.map((_, i) => (i === shown.value ? '■' : '□')).join(' '))
const scroll = (row: HTMLElement): Scroll => ({ left: row.scrollLeft, width: row.clientWidth, content: row.scrollWidth, padding: parseFloat(getComputedStyle(row).paddingLeft) })
function onScroll() {
	const starts = covers.flatMap(({ root }) => (root ? [root.offsetLeft] : []))
	if (shelf.value) shown.value = shownItem(starts, scroll(shelf.value))
}

/** Turns a book over. One cut by the carousel's edge comes in whole: a mouse has no other way to the last ones */
function flip(i: number, repo: Book['repo']) {
	flipped[repo] = !flipped[repo]
	const [row, book] = [shelf.value, covers[i]?.root]
	if (!row || !book || row.scrollWidth <= row.clientWidth) return
	const left = wholeItem({ start: book.offsetLeft, width: book.offsetWidth }, scroll(row))
	if (left !== undefined) row.scrollTo({ left, behavior: reducedMotion() ? 'auto' : 'smooth' })
}

// While the shelf is the most on screen and no book has focus: a digit picks a book, ← → bring focus onto the one shown
useKeyPart({
	el: shelf,
	take(e) {
		const to = e.key in STEPS ? shown.value : pick(e.key)
		if (to === null) return false
		covers[to]?.focus()
		return true
	},
})
</script>

<template>
	<div class="books">
		<PartHead :title="guides.head" :projects="books" :note="guides.editions" />
		<div ref="shelf" class="grid12 shelf" @scroll.passive="onScroll" @keydown="onKey">
			<BookCover
				v-for="(book, i) in books" :key="book.repo" :ref="(cover) => { if (cover) covers[i] = cover as InstanceType<typeof BookCover> }"
				class="shelf__book" :book="book" :place="`${pad2(i + 1)}/${pad2(books.length)}`"
				:flipped="flipped[book.repo] ?? false" @flip="flip(i, book.repo)"
			/>
		</div>
		<p class="shelf__hint hide-m">{{ guides.hint(books.length) }}</p>
		<!-- Phones: which book is in view, and how to use the carousel -->
		<p class="pager only-m" aria-hidden="true">
			<span>{{ `${dots}   ${guides.pager}` }}</span>
			<span class="pager__count">{{ pad2(shown + 1) }} / {{ pad2(books.length) }}</span>
		</p>
	</div>
</template>

<style scoped>
/* As far under the section's title as the page's margin, on phones too */
.books { margin-top: var(--margin); }
/* A cover every three columns, edge to edge with the rule over them */
.shelf { margin-top: var(--space-24); }
.shelf__book { grid-column: span 3; }
.shelf__hint { margin-top: var(--space-32); font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); white-space: pre; }

/* Phones and tablets: a carousel of 304 px covers, 16 apart, that snap to the page's margin, so the next one shows
   beside the one you are on; the margin again over and under them */
@media (max-width: 1023px) {
	/* A scrolling row clips what sticks out above and below it: 12 px of padding hold a selected book's 6 px lift
	   and its ring, and the margins take them back */
	.shelf { display: flex; overflow-x: auto; scroll-snap-type: x mandatory; gap: var(--space-16); margin: calc(var(--margin) - 12px) calc(var(--margin) * -1) -12px; padding: 12px var(--margin); scroll-padding-inline: var(--margin); scrollbar-width: none; }
	.shelf::-webkit-scrollbar { display: none; }
	.shelf__book { flex: 0 0 min(304px, 78vw); scroll-snap-align: start; }
	/* On the narrowest phones the count goes under the hint */
	.pager { display: flex; flex-wrap: wrap; justify-content: space-between; margin-top: var(--margin); font: var(--t-label); letter-spacing: var(--track-label); white-space: pre; }
	.pager__count { color: var(--muted); }
}
@media print {
	.shelf__book { break-inside: avoid; }
}
</style>
