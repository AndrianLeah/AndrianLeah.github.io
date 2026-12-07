<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { BOOK, type Guide } from '../data/content'
import { edition, live } from '../composables/github'

const props = defineProps<{ guide: Guide; flipped: boolean; index: number; total: number }>()
const emit = defineEmits<{ flip: [] }>()

// Turning the book over makes the side you were on inactive: focus follows to the visible side's control
const root = ref<HTMLElement>()
watch(() => props.flipped, async (now) => {
	const active = document.activeElement
	if (!root.value || (active && active !== document.body && !root.value.contains(active))) return
	await nextTick()
	root.value.querySelector<HTMLElement>(now ? '.b-turn' : '.face--front')?.focus({ preventScroll: true })
})

const info = computed(() => live[props.guide.repo] ?? { stars: 0 })
const ed = computed(() => edition(info.value.version))
const name = computed(() => props.guide.title.join(' '))
const px = (v: number) => `${(v / 304) * 100}cqw`
const art = computed(() => ({ left: px(props.guide.artBox.x), top: px(props.guide.artBox.y), width: px(props.guide.artBox.size) }))
// A barcode from the repository's name: the same stripes on every visit
const bars = computed(() => [...props.guide.repo].map((c) => 1 + (c.charCodeAt(0) % 3)))
</script>

<template>
	<div ref="root" class="book" :class="{ 'is-flipped': flipped }" :style="{ '--c': guide.colour }" role="group" :aria-label="`${name}, ${BOOK.guide} ${guide.number}`">
		<span class="book__tag" aria-hidden="true">SEL {{ String(index + 1).padStart(2, '0') }}/{{ String(total).padStart(2, '0') }} · ENTER → {{ BOOK.tag(flipped) }}</span>
		<div class="book__lift">
			<div class="book__inner">
				<!-- Front -->
				<button class="face face--front" :class="{ 'is-ink': guide.ink }" type="button" :inert="flipped" :aria-label="`${name}: ${BOOK.showBack}`" @click="emit('flip')">
					<span class="f-strip" />
					<span class="f-tagline">{{ guide.tagline }}</span>
					<span class="f-band" />
					<img class="f-art" :src="guide.art" alt="" :style="art" loading="lazy" decoding="async" />
					<span class="f-title">{{ guide.title[0] }}<br />{{ guide.title[1] }}</span>
					<span class="f-series">{{ BOOK.series }} Nº {{ guide.number }}<template v-if="ed"> · ED. {{ ed }}</template></span>
					<span class="f-author">Andrian Leah</span>
				</button>

				<!-- Spine: seen while the book turns -->
				<div class="face face--spine" aria-hidden="true">
					<span>{{ guide.number }}</span>
					<b>{{ name }}</b>
					<span>AL</span>
				</div>

				<!-- Back -->
				<div class="face face--back" :inert="!flipped">
					<span class="f-strip" />
					<div class="b-body">
						<div class="b-top">
							<span class="b-series">{{ BOOK.series }} Nº {{ guide.number }}</span>
							<button type="button" class="b-turn" :aria-label="`${name}: ${BOOK.showFront}`" @click="emit('flip')">{{ BOOK.front }}</button>
						</div>
						<h3 class="b-title">{{ name }}</h3>
						<p class="b-blurb">{{ guide.blurb }}</p>
						<p class="b-why">{{ guide.why }}</p>
						<dl class="b-facts">
							<div><dt>{{ BOOK.stars }}</dt><dd>★ {{ info.stars }}</dd></div>
							<div><dt>{{ BOOK.builtWith }}</dt><dd>{{ guide.built }}</dd></div>
							<div><dt>{{ BOOK.latest }}</dt><dd>{{ info.version || '—' }}</dd></div>
						</dl>
						<div class="b-links">
							<a v-for="(l, i) in guide.links" :key="l.href" :href="l.href" target="_blank" rel="noopener" :class="{ 'is-main': i === 0 }">{{ l.label }} ↗</a>
						</div>
					</div>
					<div class="b-foot">
						<span>github.com/AndrianLeah<br />/{{ guide.repo }}</span>
						<span class="b-code" aria-hidden="true"><i v-for="(w, i) in bars" :key="i" :style="{ width: `${w * 1.3}px` }" /></span>
					</div>
				</div>
			</div>
		</div>
	</div>
</template>

<style scoped>
.book { position: relative; --t: 26px; perspective: 1600px; }
.book__tag {
	position: absolute; left: 0; bottom: calc(100% + 6px); z-index: 2;
	padding: 4px 8px; background: var(--accent); color: var(--on-accent); font: var(--t-label-strong); letter-spacing: var(--track-label); white-space: nowrap;
	opacity: 0; transform: translateY(4px); transition: opacity 140ms, transform 140ms; pointer-events: none;
}
.book__lift { transition: transform 220ms cubic-bezier(0.2, 0.7, 0.2, 1); }
.book:hover .book__lift, .book:focus-within .book__lift { transform: translateY(-6px); }
.book:hover .book__tag, .book:focus-within .book__tag { opacity: 1; transform: none; }
.book:hover .face--front, .book:hover .face--back, .book:focus-within .face--front, .book:focus-within .face--back { outline: 3px solid var(--accent); outline-offset: 2px; }

.book__inner { position: relative; aspect-ratio: 304 / 400; transform-style: preserve-3d; transition: transform 450ms cubic-bezier(0.3, 0.7, 0.2, 1); }
.is-flipped .book__inner { transform: rotateY(180deg); }

.face { position: absolute; inset: 0; backface-visibility: hidden; -webkit-backface-visibility: hidden; container-type: inline-size; background: var(--cover-paper); color: #0b0b0c; outline: 1.5px solid var(--ink); text-align: left; overflow: hidden; }
.face--front { transform: translateZ(calc(var(--t) / 2)); display: block; padding: 0; }
.face--back { transform: rotateY(180deg) translateZ(calc(var(--t) / 2)); display: flex; flex-direction: column; }
.face--spine {
	inset: 0 auto 0 0; width: var(--t); transform-origin: left center; transform: translateZ(calc(var(--t) / -2)) rotateY(-90deg);
	background: var(--c); container-type: normal; display: flex; flex-direction: column; justify-content: space-between; align-items: center; padding: 12px 0;
	font: 600 10px var(--mono); color: #0b0b0c; outline: 1.5px solid var(--ink);
}
.face--spine b { writing-mode: vertical-rl; transform: rotate(180deg); font: 400 18px var(--serif); white-space: nowrap; }

/* Front cover, measured on the 304 × 400 mockup */
.f-strip { position: absolute; left: 0; right: 0; top: 0; height: 1.645cqw; background: var(--c); }
.f-tagline { position: absolute; left: 5.92cqw; right: 5.92cqw; top: 4.6cqw; text-align: center; font: italic 400 4.28cqw/1.3 var(--serif); color: #0b0b0cbf; }
.f-band { position: absolute; left: 0; top: 13.82cqw; width: 88.16%; height: 38.82cqw; background: var(--c); }
.f-art { position: absolute; max-width: none; }
.f-title { position: absolute; left: 5.92cqw; top: 16.45cqw; font: 400 15.13cqw/0.957 var(--serif); color: #fff; letter-spacing: -0.01em; }
.is-ink .f-title { color: #0b0b0c; }
.f-series { position: absolute; left: 5.92cqw; top: 125cqw; font: 500 2.47cqw var(--mono); letter-spacing: 0.16em; }
.f-author { position: absolute; right: 5.92cqw; top: 122.2cqw; font: italic 400 5.59cqw var(--serif); }

/* Back cover */
.b-body { flex: 1; display: flex; flex-direction: column; gap: 3.6cqw; padding: 5.6cqw 6.58cqw 0; }
.b-top { display: flex; justify-content: space-between; align-items: center; }
.b-series { font: 500 2.6cqw var(--mono); letter-spacing: 0.16em; }
.b-turn { font: 600 2.9cqw var(--mono); padding: 1cqw 2cqw; border: 1px solid #0b0b0c; }
.b-title { font: 400 9.9cqw/1 var(--serif); }
.b-blurb { font: 400 3.95cqw/1.5 var(--sans); color: #0b0b0ccc; }
.b-why { font: italic 400 4.6cqw/1.25 var(--serif); }
.b-facts { margin: 0; border-top: 1px solid #0b0b0c; }
.b-facts div { display: flex; justify-content: space-between; gap: 3cqw; padding: 2.3cqw 0; border-bottom: 1px solid #0b0b0c33; }
.b-facts dt { font: 400 2.75cqw var(--mono); letter-spacing: 0.12em; color: #0b0b0c99; }
.b-facts dd { margin: 0; font: 500 3.05cqw var(--mono); text-align: right; }
.b-links { display: flex; gap: 2.6cqw; }
.b-links a { flex: 1; text-align: center; padding: 2.6cqw 0; font: 600 3.3cqw var(--sans); text-decoration: none; border: 1px solid #0b0b0c; color: #0b0b0c; }
/* Ink on every cover colour: white on the blue and the green fell under 4.5:1 at this size */
.b-links a.is-main { background: var(--c); border-color: var(--c); color: #0b0b0c; }
.b-links a:hover { background: #0b0b0c; border-color: #0b0b0c; color: #fff; }
.b-foot { display: flex; justify-content: space-between; align-items: flex-end; padding: 0 6.58cqw 5.2cqw; font: 400 2.47cqw/1.45 var(--mono); color: #0b0b0c99; }
.b-code { display: flex; gap: 1.5px; align-items: stretch; height: 10cqw; padding: 2cqw; background: #fff; }
.b-code i { display: block; background: #0b0b0c; }

@media (prefers-reduced-motion: reduce) {
	.book__inner { transition: none; }
}
/* Phones: no selection tag (the carousel's pager says which book is shown), as in Mobile · Light */
@media (max-width: 1023px) {
	.book__tag { display: none; }
}
</style>
