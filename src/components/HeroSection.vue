<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from 'vue'
import { HERO, LINKEDIN } from '../data/content'
import ParametersPanel from './ParametersPanel.vue'

const hero = ref<HTMLElement>()
const cols = ref<HTMLElement>()
const line1 = ref<HTMLElement>()

// The crosshair: follows the pointer over the hero and snaps to the column edges, with a live readout.
const cross = reactive({ x: 0, y: 230, on: false, col: 12 })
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

const readout = computed(() => `X ${String(cross.x).padStart(4, '0')}  Y ${String(cross.y).padStart(4, '0')}  ·  COL ${cross.col}`)
const readoutLeft = computed(() => (hero.value && cross.x > hero.value.clientWidth - 200 ? cross.x - 170 : cross.x + 14))

function measure() {
	const el = line1.value
	const box = hero.value?.getBoundingClientRect()
	if (!el || !box) return
	const size = parseFloat(getComputedStyle(el).fontSize)
	const range = document.createRange()
	range.selectNodeContents(el)
	const text = range.getBoundingClientRect()
	dim.cap = Math.round(size * 0.653)
	dim.height = dim.cap
	dim.left = Math.round(text.right - box.left + 40)
	dim.top = Math.round(text.top - box.top + size * 0.115)
	// The measurement and its note sit right of the name, only where they fit
	dim.fits = dim.left + 280 <= box.width
	if (!cross.on) {
		const list = edges()
		cross.x = Math.round(list[list.length - 2] ?? 0)
		cross.y = Math.round(dim.top + dim.height * 0.42)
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
			<div ref="cols" class="grid12 hero__colnums" aria-hidden="true">
				<span v-for="i in 12" :key="i">{{ String(i).padStart(2, '0') }}</span>
			</div>

			<div class="grid12 hero__name">
				<h1 class="sr-only">Andrian Leah, Lead UI Developer at On Page</h1>
				<span ref="line1" class="hero__l1 display" aria-hidden="true">ANDRIAN</span>
				<span class="hero__l2 display" aria-hidden="true">LEAH</span>
				<div class="hero__role">
					<p class="hero__role-title">{{ HERO.role[0] }}<br />{{ HERO.role[1] }}</p>
					<div class="hero__role-foot">
						<span>{{ HERO.numbers }}</span>
						<span class="hero__arrow" aria-hidden="true">↘</span>
					</div>
				</div>
			</div>

			<ul class="grid12 hero__info">
				<li v-for="item in HERO.info" :key="item.label">
					<span class="label">{{ item.label }}</span>
					<p>{{ item.text }}</p>
					<a v-if="item.label === 'STATUS'" class="btn" :href="LINKEDIN" target="_blank" rel="noopener">Hire me on LinkedIn ↗</a>
				</li>
			</ul>

			<div class="grid12 hero__lower">
				<p class="hero__intro">{{ HERO.intro }}</p>
				<div class="hero__params hide-m"><ParametersPanel /></div>
			</div>
		</div>

		<!-- HUD: measurement of the name, crosshair and readout (desktop) -->
		<div class="hud no-print" aria-hidden="true">
			<div v-if="dim.fits" class="hud__dim" :style="{ left: `${dim.left}px`, top: `${dim.top}px`, height: `${dim.height}px` }">
				<span>CAP {{ dim.cap }}</span>
			</div>
			<p v-if="dim.fits" class="margin-note hud__note" :style="{ left: `${dim.left + 20}px`, top: `${dim.top + dim.height + 24}px` }">
				NOTE — Big Shoulders Display, 900. Condensed, so the name fills ten of twelve columns without a break.
			</p>
			<template v-if="fine">
				<div class="hud__h" :style="{ top: `${cross.y}px` }" />
				<div class="hud__v" :style="{ left: `${cross.x}px` }" />
				<div class="hud__ring" :style="{ left: `${cross.x}px`, top: `${cross.y}px` }" />
				<div class="hud__readout" :style="{ left: `${readoutLeft}px`, top: `${cross.y + 14}px` }">{{ readout }}</div>
			</template>
		</div>
	</section>
</template>

<style scoped>
.hero { position: relative; padding-bottom: 72px; overflow: hidden; --name: min(23.6vw, 340px); }
.hero__colnums { padding-top: 10px; font: 400 11px var(--mono); color: var(--muted); }
.hero__colnums span { padding-left: 6px; }

.hero__name { margin-top: 4px; }
.hero__l1, .hero__l2 { font-size: var(--name); line-height: 0.824; letter-spacing: -0.01em; margin-left: -0.035em; white-space: nowrap; }
.hero__l1 { grid-column: 1 / -1; grid-row: 1; }
.hero__l2 { grid-column: 1 / 7; grid-row: 2; }
.hero__role {
	grid-column: 7 / -1; grid-row: 2; align-self: center; margin-top: calc(var(--name) * 0.09);
	min-height: calc(var(--name) * 0.68);
	display: flex; flex-direction: column; justify-content: space-between; gap: 24px;
	padding: 28px 28px 24px; background: var(--accent); color: var(--on-accent); border-radius: var(--radius);
	position: relative; z-index: 2;
}
.hero__role-title { font: 600 clamp(17px, 1.8vw, 26px) / 1.3 var(--mono); }
.hero__role-foot { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; font: 400 13px var(--mono); opacity: 0.85; }
.hero__arrow { font: 300 64px/0.9 var(--sans); opacity: 1; }

.hero__info { margin-top: 52px; row-gap: 20px; }
.hero__info li { grid-column: span 4; display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding-top: 14px; border-top: 2px solid var(--ink); }
.hero__info p { font: 500 20px/28px var(--sans); }

.hero__lower { margin-top: 64px; align-items: start; }
.hero__intro { grid-column: 1 / 7; font-size: 19px; line-height: 30px; color: color-mix(in srgb, var(--ink) 85%, transparent); }
.hero__params { grid-column: 9 / -1; position: relative; z-index: 2; }

.hud { position: absolute; inset: 0; pointer-events: none; z-index: 1; }
.hud__dim { position: absolute; width: 16px; border-top: 1px solid var(--red); border-bottom: 1px solid var(--red); }
.hud__dim::before { content: ''; position: absolute; left: 7.5px; top: 0; bottom: 0; border-left: 1px solid var(--red); }
.hud__dim span { position: absolute; left: 22px; top: 50%; transform: translateY(-50%); font: 600 11px var(--mono); color: var(--red); white-space: nowrap; }
.hud__note { position: absolute; width: 236px; }
.hud__h, .hud__v { position: absolute; opacity: 0.8; }
.hud__h { left: 0; right: 0; border-top: 1px dashed var(--red); }
.hud__v { top: 0; bottom: 0; border-left: 1px dashed var(--red); }
.hud__ring { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border: 1.5px solid var(--red); border-radius: 50%; }
.hud__readout { position: absolute; padding: 6px 8px; background: var(--ink); color: var(--paper); font: 400 11px var(--mono); white-space: pre; }

.hide-m { display: block; }
@media (max-width: 1023px) {
	.hero { --name: 26vw; padding-bottom: 40px; }
	.hero__colnums span:nth-child(n + 5) { display: none; }
	.hero__l2 { grid-column: 1 / -1; }
	.hero__role { grid-column: 1 / -1; grid-row: 3; margin-top: 20px; min-height: 0; padding: 20px; }
	.hero__role-foot { font-size: 11px; }
	.hero__arrow { display: none; }
	.hero__info { margin-top: 24px; }
	.hero__info li { grid-column: 1 / -1; }
	.hero__info p { font-size: 17px; line-height: 24px; }
	.hero__info .btn { align-self: stretch; justify-content: center; }
	.hero__lower { margin-top: 28px; }
	.hero__intro { grid-column: 1 / -1; font-size: 17px; line-height: 27px; }
	.hide-m, .hud { display: none; }
}
</style>
