<script setup lang="ts">
// One field guide: a book that turns over in place, by hand or with a click. Its front is one button; the back carries
// the facts and the links.
import { computed, nextTick, ref, watch } from 'vue'
import { useContent } from '../../composables/content'
import { live } from '../../composables/github'
import { useTurn } from '../../composables/turn'
import type { Book } from '../../data/content'
import { GITHUB } from '../../data/projects'
import { edition } from '../../lib/format'
import { reducedMotion } from '../../lib/media'

const props = defineProps<{ book: Book; flipped: boolean; /** Its place on the shelf, "01/04" */ place: string }>()
const emit = defineEmits<{ flip: [] }>()
const { book: t } = useContent()

const info = computed(() => live[props.book.repo])
const printed = computed(() => edition(info.value.version))
const name = props.book.title.join(' ')
/** Measured on the 304 px cover, and sized with it */
const px = (v: number) => `${(v / 304) * 100}cqw`
const { x, y, size } = props.book.artBox
const art = { left: px(x), top: px(y), width: px(size) }
/** A barcode from the repository's name: the same stripes on every visit */
const bars = [...props.book.repo].map((c) => 1 + (c.charCodeAt(0) % 3))

const root = ref<HTMLElement>()
const leaf = ref<HTMLElement>()
const { clickCapture, ...hand } = useTurn(leaf, () => props.flipped, () => emit('flip'))
const front = ref<HTMLButtonElement>()
const turn = ref<HTMLButtonElement>()
/** Focus on the visible side's control: the front itself, or "↺ FRONT" once turned over */
const focusSide = () => (props.flipped ? turn : front).value?.focus({ preventScroll: true })

function focus() {
	focusSide()
	root.value?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' })
}
defineExpose({ root, focus })

// Turning the book over makes the side you were on inactive: focus follows to the visible one
watch(() => props.flipped, async () => {
	const active = document.activeElement
	if (active && active !== document.body && !root.value?.contains(active)) return
	await nextTick()
	focusSide()
})
</script>

<template>
	<div ref="root" class="book" :class="{ 'is-flipped': flipped }" :style="{ '--c': book.colour }" role="group" :aria-label="`${name}, ${t.guide} ${book.number}`">
		<span class="book__tag" aria-hidden="true">SEL {{ place }} · {{ t.enter }} → {{ t.tag(flipped) }}</span>
		<div class="book__lift" v-on="hand" @click.capture="clickCapture">
			<div ref="leaf" class="book__inner">
				<button ref="front" class="face face--front" :class="{ 'is-ink': book.ink }" type="button" :inert="flipped" @click="emit('flip')">
					<span class="f-strip" />
					<span class="f-tagline">{{ book.tagline }}</span>
					<span class="f-band" />
					<img class="f-art" :src="book.art" alt="" :style="art" loading="lazy" decoding="async" />
					<span class="f-title">{{ book.title[0] }}<br />{{ book.title[1] }}</span>
					<span class="f-series">{{ t.series }} Nº {{ book.number }}<template v-if="printed"> · ED. {{ printed }}</template></span>
					<span class="f-author">Andrian Leah</span>
					<span class="sr-only">: {{ t.showBack }}</span>
				</button>

				<!-- Seen while the book turns -->
				<div class="face face--spine" aria-hidden="true">
					<span>{{ book.number }}</span>
					<b>{{ name }}</b>
					<span>AL</span>
				</div>

				<div class="face face--back" :inert="!flipped">
					<span class="f-strip" />
					<div class="b-body">
						<div class="b-top">
							<span class="b-series">{{ t.series }} Nº {{ book.number }}</span>
							<button ref="turn" type="button" class="b-turn" @click="emit('flip')">{{ t.front }}<span class="sr-only">, {{ name }}: {{ t.showFront }}</span></button>
						</div>
						<h4 class="b-title">{{ name }}</h4>
						<p class="b-blurb">{{ book.blurb }}</p>
						<p class="b-why">{{ book.why }}</p>
						<dl class="b-facts">
							<div><dt>{{ t.stars }}</dt><dd>★ {{ info.stars }}</dd></div>
							<div><dt>{{ t.builtWith }}</dt><dd>{{ book.built }}</dd></div>
							<div><dt>{{ t.latest }}</dt><dd>{{ info.version || '—' }}</dd></div>
						</dl>
						<div class="b-links">
							<a v-for="(link, i) in book.links" :key="link.href" :href="link.href" target="_blank" rel="noopener" :class="{ 'is-main': i === 0 }">{{ link.label }} ↗</a>
						</div>
					</div>
					<div class="b-foot">
						<span>{{ GITHUB.replace('https://', '') }}<br />/{{ book.repo }}</span>
						<span class="b-code" aria-hidden="true"><i v-for="(w, i) in bars" :key="i" :style="{ width: `${w * 1.3}px` }" /></span>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
.book { position: relative; --t: 26px; perspective: 1600px; }
/* On the ring's top edge, in the 24 px between the cover and the rule over the shelf */
.book__tag {
	position: absolute; left: 0; bottom: 100%; z-index: 2;
	padding: 4px 8px; background: var(--accent); color: var(--on-accent); font: var(--t-label-strong); letter-spacing: var(--track-label); white-space: nowrap;
	opacity: 0; transform: translateY(4px); transition: opacity 140ms, transform 140ms; pointer-events: none;
}
.book__lift { transition: transform 220ms cubic-bezier(0.2, 0.7, 0.2, 1); }
/* Turned by hand: the open hand says so, and a drag selects nothing. On a touch screen a sideways drag is the book's */
@media (pointer: fine) {
	.book__lift { user-select: none; }
	.book__lift, .face--front { cursor: grab; }
	.book__lift:active, .face--front:active { cursor: grabbing; }
}
@media (min-width: 1024px) { .book__lift { touch-action: pan-y; } }
.book:focus-within .book__lift { transform: translateY(-6px); }
.book:focus-within .book__tag { opacity: 1; transform: none; }
.book:focus-within :is(.face--front, .face--back) { --cover-edge: transparent; outline: 3px solid var(--focus); outline-offset: 2px; }
@media (hover: hover) {
	.book:hover .book__lift { transform: translateY(-6px); }
	.book:hover .book__tag { opacity: 1; transform: none; }
	.book:hover :is(.face--front, .face--back) { --cover-edge: transparent; outline: 3px solid var(--focus); outline-offset: 2px; }
}

.book__inner { position: relative; aspect-ratio: 304 / 400; transform-style: preserve-3d; }
.is-flipped .book__inner { transform: rotateY(180deg); }

.face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; container-type: inline-size; background: var(--cover-paper); color: var(--cover-ink); text-align: left; overflow: clip; overflow-clip-margin: 1px; }
/* Its line is drawn inside, over the print, so a cover is exactly as wide as its columns; in the dark it needs none.
   The cover is cut 1 px further out: cut on the line, whose foot falls between two pixels, Chrome now and then drops it */
.face::after { content: ''; position: absolute; inset: 0; border: var(--border) solid var(--cover-edge); pointer-events: none; }
.face--front { transform: translateZ(calc(var(--t) / 2)); display: block; padding: 0; }
.face--back { transform: rotateY(180deg) translateZ(calc(var(--t) / 2)); display: flex; flex-direction: column; }
.face--spine {
	inset: 0 auto 0 0; width: var(--t); transform-origin: left center; transform: translateZ(calc(var(--t) / -2)) rotateY(-90deg);
	background: var(--c); container-type: normal; display: flex; flex-direction: column; justify-content: space-between; align-items: center; padding: 12px 0;
	font: 600 10px var(--mono); color: var(--cover-ink);
}
.face--spine b { writing-mode: vertical-rl; transform: rotate(180deg); font: 400 18px var(--serif); white-space: nowrap; }

/* Front cover, measured on the 304 × 400 mockup */
.f-strip { position: absolute; left: 0; right: 0; top: 0; height: 1.645cqw; background: var(--c); }
.f-tagline { position: absolute; left: 5.92cqw; right: 5.92cqw; top: 4.6cqw; text-align: center; font: italic 400 4.28cqw/1.3 var(--serif); color: var(--cover-ink-75); }
.f-band { position: absolute; left: 0; top: 13.82cqw; width: 88.16%; height: 38.82cqw; background: var(--c); }
.f-art { position: absolute; max-width: none; }
.f-title { position: absolute; left: 5.92cqw; top: 16.45cqw; font: 400 15.13cqw/0.957 var(--serif); color: #fff; letter-spacing: -0.01em; }
.is-ink .f-title { color: var(--cover-ink); }
.f-series { position: absolute; left: 5.92cqw; top: 125cqw; font: 400 2.47cqw var(--mono); letter-spacing: 0.16em; }
/* Longer than in English: closer set, it keeps off the signature */
.f-series:lang(it) { letter-spacing: 0.1em; }
.f-author { position: absolute; right: 5.92cqw; top: 122.2cqw; font: italic 400 5.59cqw var(--serif); }

/* Back cover */
.face--back :focus-visible { --focus: var(--cover-ink); }
.b-body { flex: 1; display: flex; flex-direction: column; gap: 3.6cqw; padding: 5.6cqw 6.58cqw 0; }
.b-top { display: flex; justify-content: space-between; align-items: center; }
.b-series { font: 400 2.6cqw var(--mono); letter-spacing: 0.16em; }
.b-turn { font: 600 2.9cqw var(--mono); padding: 1cqw 2cqw; border: 1px solid var(--cover-ink); }
.b-title { font: 400 9.9cqw/1 var(--serif); }
.b-blurb { font: 400 3.95cqw/1.5 var(--sans); color: var(--cover-ink-80); }
.b-why { font: italic 400 4.6cqw/1.25 var(--serif); }
.b-facts { margin: 0; border-top: 1px solid var(--cover-ink); }
.b-facts div { display: flex; justify-content: space-between; gap: 3cqw; padding: 2.3cqw 0; border-bottom: 1px solid var(--cover-ink-20); }
.b-facts dt { font: 400 2.75cqw var(--mono); letter-spacing: 0.12em; color: var(--cover-ink-60); }
.b-facts dd { margin: 0; font: 400 3.05cqw var(--mono); text-align: right; }
.b-links { display: flex; gap: 2.6cqw; }
.b-links a { flex: 1; text-align: center; padding: 2.6cqw 0; font: 600 3.3cqw var(--sans); text-decoration: none; border: 1px solid var(--cover-ink); color: var(--cover-ink); }
/* Ink on every cover colour: white on the blue and the green fell under 4.5:1 at this size */
.b-links a.is-main { background: var(--c); border-color: var(--c); color: var(--cover-ink); }
@media (hover: hover) {
	.b-links a:hover { background: var(--cover-ink); border-color: var(--cover-ink); color: #fff; }
}
.b-foot { display: flex; justify-content: space-between; align-items: flex-end; padding: 0 6.58cqw 5.2cqw; font: 400 2.47cqw/1.45 var(--mono); color: var(--cover-ink-60); }
.b-code { display: flex; gap: 1.5px; align-items: stretch; height: 10cqw; padding: 2cqw; background: #fff; }
.b-code i { display: block; background: var(--cover-ink); }

/* Phones: no selection tag (the carousel's pager says which book is shown), as in Mobile · Light */
@media (max-width: 1023px) {
	.book__tag { display: none; }
}
/* On paper only the front: the back would print through it, mirrored */
@media print {
	.face--back, .face--spine { display: none; }
	.book__inner, .face--front { transform: none !important; }
}
</style>
