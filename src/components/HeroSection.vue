<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { HERO, LINKEDIN, SECTIONS } from '../data/content'
import ParametersPanel from './ParametersPanel.vue'

const hero = ref<HTMLElement>()
const cols = ref<HTMLElement>()
const line1 = ref<HTMLElement>()

// The crosshair: follows the pointer over the hero and snaps to the column edges, with a live readout.
const cross = reactive({ x: 0, y: 230, on: false, col: 12, top: 0 })
const dim = reactive({ left: 0, top: 0, height: 0, cap: 0, fits: true })
const fine = typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine) and (min-width: 1024px)').matches

function edges(): number[] {
	const el = cols.value
	const box = hero.value?.getBoundingClientRect()
	if (!el || !box) return []
	return [...el.children].flatMap((c) => {
		const r = c.getBoundingClientRect()
		return [r.left - box.left, r.right - box.left]
	})
}

function move(e: PointerEvent) {
	if (!fine || !hero.value) return
	const box = hero.value.getBoundingClientRect()
	let x = e.clientX - box.left
	const y = e.clientY - box.top
	const list = edges()
	const near = list.find((ex) => Math.abs(ex - x) < 10)
	if (near !== undefined) x = near
	const starts = list.filter((_, i) => i % 2 === 0)
	cross.col = Math.max(1, starts.filter((s) => s <= x + 0.5).length)
	cross.x = Math.round(x)
	cross.y = Math.round(y)
	cross.on = true
}

// The readout gives page coordinates, as the mockup does: the hero starts below the top bar
const readout = computed(() => `X ${String(cross.x).padStart(4, '0')}  Y ${String(cross.y + cross.top).padStart(4, '0')}  ·  COL ${cross.col}`)
const readoutLeft = computed(() => (hero.value && cross.x > hero.value.clientWidth - 220 ? cross.x - 160 : cross.x + 16))

function measure() {
	const el = line1.value
	const box = hero.value?.getBoundingClientRect()
	if (!el || !box) return
	const size = parseFloat(getComputedStyle(el).fontSize)
	const range = document.createRange()
	range.selectNodeContents(el)
	// The range covers the font's content area: ascent 0.984 em, then descent. Big Shoulders Display's
	// capitals are 0.8 em tall, so they run from 0.184 em below the area's top down to the baseline.
	const text = range.getBoundingClientRect()
	cross.top = Math.round(box.top + window.scrollY)
	dim.cap = Math.round(size * 0.8)
	dim.height = dim.cap
	dim.top = Math.round(text.top - box.top + size * 0.184)
	// 8 px right of the last glyph (the range also holds the N's side bearing and the tracking)
	dim.left = Math.round(text.right - box.left - size * 0.041)
	// The measurement and its note sit right of the name, only where they fit
	dim.fits = dim.left + 280 <= box.width
	if (!cross.on) {
		const list = edges()
		cross.x = Math.round(list[list.length - 2] ?? 0)
		cross.y = Math.round(dim.top + dim.height * 0.54)
	}
}

let ro: ResizeObserver | undefined
onMounted(() => {
	measure()
	document.fonts?.ready.then(measure)
	ro = new ResizeObserver(measure)
	if (hero.value) ro.observe(hero.value)
})
onBeforeUnmount(() => ro?.disconnect())
</script>

<template>
	<section id="top" ref="hero" class="hero" @pointermove="move">
		<div class="wrap">
			<div ref="cols" class="grid12 hero__colnums hide-m" aria-hidden="true">
				<span v-for="i in 12" :key="i">{{ String(i).padStart(2, '0') }}</span>
			</div>
			<!-- Phones show the section counter here instead of the column numbers -->
			<p class="hero__counter only-m" aria-hidden="true">§ 01 {{ SECTIONS[0].label }} · P. 1/{{ SECTIONS.length }}</p>

			<div class="grid12 hero__name">
				<h1 class="sr-only">Andrian Leah, Lead UI Developer at On Page</h1>
				<span ref="line1" class="hero__l1 display" aria-hidden="true">ANDRIAN</span>
				<span class="hero__l2 display" aria-hidden="true">LEAH</span>
				<div class="hero__role">
					<p class="hero__role-title">{{ HERO.role[0] }}<br />{{ HERO.role[1] }}</p>
					<div class="hero__role-foot">
						<span class="hide-m">{{ HERO.numbers }}</span>
						<span class="only-m">{{ HERO.short.numbers[0] }}<br />{{ HERO.short.numbers[1] }}</span>
						<span class="hero__arrow" aria-hidden="true">↘</span>
					</div>
				</div>
			</div>

			<ul class="grid12 hero__info">
				<li v-for="item in HERO.info" :key="item.label" :class="{ 'hide-m': item.label === 'ROLE' }">
					<span class="label">{{ item.label }}</span>
					<p v-if="item.label === 'BASE'"><span class="hide-m">{{ item.text }}</span><span class="only-m">{{ HERO.short.base }}</span></p>
					<p v-else>{{ item.text }}</p>
					<a v-if="item.label === 'STATUS'" class="btn" :href="LINKEDIN" target="_blank" rel="noopener">Hire me on LinkedIn ↗</a>
				</li>
			</ul>

			<div class="grid12 hero__lower">
				<p class="hero__intro"><span class="hide-m">{{ HERO.intro }}</span><span class="only-m">{{ HERO.short.intro }}</span></p>
				<div class="hero__params hide-m"><ParametersPanel /></div>
			</div>
		</div>

		<!-- HUD: measurement of the name, crosshair and readout (desktop) -->
		<div class="hud no-print" aria-hidden="true">
			<div v-if="dim.fits" class="hud__dim" :style="{ left: `${dim.left}px`, top: `${dim.top}px`, height: `${dim.height}px` }">
				<span>CAP {{ dim.cap }}</span>
			</div>
			<p v-if="dim.fits" class="margin-note hud__note" :style="{ left: `${dim.left + 28}px`, top: `${dim.top + dim.height}px` }">
				NOTE — Big Shoulders Display, 900. Condensed, so the name fills ten of twelve columns without a break.
			</p>
			<template v-if="fine">
				<div class="hud__h" :style="{ top: `${cross.y}px` }" />
				<div class="hud__v" :style="{ left: `${cross.x}px` }" />
				<div class="hud__ring" :style="{ left: `${cross.x}px`, top: `${cross.y}px` }" />
				<div class="hud__readout" :style="{ left: `${readoutLeft}px`, top: `${cross.y + 16}px` }">{{ readout }}</div>
			</template>
		</div>
	</section>
</template>

<style scoped>
/* Measured on the 1440 mockup, where the name is 340 px: lengths tied to the name scale with it */
.hero { position: relative; overflow: hidden; --name: min(23.6vw, 340px); }
.hero__colnums { padding-top: 10px; font: var(--t-label); color: var(--muted); }
.hero__colnums span { padding-left: 6px; }

.hero__name { margin-top: 4px; }
.hero__l1, .hero__l2 { font: var(--t-name); font-size: var(--name); line-height: calc(280 / 340); letter-spacing: var(--track-display); margin-left: -0.035em; white-space: nowrap; }
.hero__l1 { grid-column: 1 / -1; grid-row: 1; }
/* The lines are set solid on the capitals: 276 px apart */
.hero__l2 { grid-column: 1 / 7; grid-row: 2; margin-top: calc(var(--name) * -4 / 340); }
.hero__role {
	grid-column: 7 / -1; grid-row: 2; align-self: start; margin-top: calc(var(--name) * 28 / 340);
	min-height: calc(var(--name) * 232 / 340);
	display: flex; flex-direction: column; justify-content: space-between; gap: var(--space-24);
	padding: 28px 28px 24px; background: var(--accent); color: var(--on-accent); border-radius: var(--radius);
	position: relative; z-index: 2;
}
.hero__role-title { font: var(--t-role); font-size: clamp(17px, 1.8vw, 26px); line-height: calc(34 / 26); }
.hero__role-foot { display: flex; justify-content: space-between; align-items: flex-end; gap: var(--space-16); font: var(--t-ui); }
.hero__role-foot > span:not(.hero__arrow) { opacity: 0.8; }
.hero__arrow { font: 300 64px/56px var(--sans); }

.hero__info { margin-top: var(--space-40); row-gap: 20px; }
.hero__info li { grid-column: span 4; display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding-top: 14px; border-top: var(--rule) solid var(--ink); }
.hero__info p { font: var(--t-info); }

.hero__lower { margin-top: var(--space-40); align-items: start; }
.hero__intro { grid-column: 1 / 7; font: var(--t-lead); color: var(--ink-85); }
.hero__params { grid-column: 9 / -1; position: relative; z-index: 2; }

/* The measuring layer draws over the role block and the panel, as in the mockup; it never takes the pointer */
.hud { position: absolute; inset: 0; pointer-events: none; z-index: 3; }
.hud__dim { position: absolute; width: 16px; border-top: 1px solid var(--red); border-bottom: 1px solid var(--red); }
.hud__dim::before { content: ''; position: absolute; left: 7.5px; top: 0; bottom: 0; border-left: 1px solid var(--red); }
.hud__dim span { position: absolute; left: 20px; top: 50%; transform: translateY(-50%); font: var(--t-label-strong); letter-spacing: var(--track-label); color: var(--red); white-space: nowrap; }
.hud__note { position: absolute; width: 236px; transform: translateY(-100%); }
.hud__h, .hud__v { position: absolute; opacity: 0.8; }
.hud__h { left: 0; right: 0; border-top: 1px dashed var(--red); }
.hud__v { top: 0; bottom: 0; border-left: 1px dashed var(--red); }
.hud__ring { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border: var(--border) solid var(--red); border-radius: 50%; }
.hud__readout { position: absolute; padding: 6px 8px; background: var(--ink); color: var(--paper); font: var(--t-label); letter-spacing: var(--track-label); white-space: pre; }

/* Mobile · Light: 24 / 40 padding and 20 between the blocks; the name is 102/88 at 390 px */
@media (max-width: 1023px) {
	/* The 40 px to 01 comes from the next section's own gap */
	.hero { --name: calc(100vw * 102 / 390); padding: 24px 0 0; }
	.hero__counter { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
	.hero__name { margin-top: 20px; }
	.hero__l1, .hero__l2 { font: var(--t-m-name); font-size: var(--name); line-height: calc(88 / 102); }
	.hero__l2 { grid-column: 1 / -1; margin-top: 0; }
	.hero__role { grid-column: 1 / -1; grid-row: 3; margin-top: 20px; min-height: 0; gap: var(--space-16); padding: 20px 20px 18px; }
	.hero__role-title { font: var(--t-m-role); }
	.hero__role-foot { font: var(--t-m-numbers); }
	.hero__arrow { display: none; }
	.hero__info { margin-top: 20px; row-gap: 0; }
	.hero__info li { grid-column: 1 / -1; gap: var(--space-8); padding: 12px 0; }
	.hero__info p { font: var(--t-m-body); }
	.hero__info .btn { align-self: stretch; justify-content: center; padding: calc(12px - var(--border)) calc(14px - var(--border)); }
	.hero__lower { margin-top: 20px; }
	.hero__intro { grid-column: 1 / -1; font: var(--t-m-lead); }
	.hud { display: none; }
}
</style>
