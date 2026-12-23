<script setup lang="ts">
import { ref } from 'vue'
import { useContent, useSection } from '../composables/content'
import { useHud } from '../composables/hud'
import { LINKEDIN } from '../data/content'
import { pad2 } from '../lib/format'
import HeroHud from './hero/HeroHud.vue'
import ParametersPanel from './ParametersPanel.vue'

const { hero: t, sections } = useContent()
const { number, label } = useSection('top')

const hero = ref<HTMLElement>()
const columns = ref<HTMLElement>()
const name = ref<HTMLElement>()
const hud = useHud(hero, columns, name)
</script>

<template>
	<section id="top" ref="hero" class="hero" @pointermove="hud.follow">
		<div class="wrap">
			<div ref="columns" class="grid12 hero__colnums hide-m" aria-hidden="true">
				<span v-for="i in 12" :key="i">{{ pad2(i) }}</span>
			</div>
			<!-- Phones show the section counter here instead of the column numbers -->
			<p class="hero__counter only-m" aria-hidden="true">§ {{ number }} {{ label }} · P. 1/{{ sections.length }}</p>

			<div class="grid12 hero__name">
				<h1 class="sr-only">{{ t.heading }}</h1>
				<span ref="name" class="hero__l1 display" aria-hidden="true">ANDRIAN</span>
				<span class="hero__l2 display" aria-hidden="true">LEAH</span>
				<div class="hero__role">
					<p class="hero__role-title">{{ t.role[0] }}<br />{{ t.role[1] }}</p>
					<span class="hero__arrow" aria-hidden="true">↘</span>
					<ul class="hero__figures">
						<li v-for="figure in t.figures" :key="figure.label"><b>{{ figure.value }}</b> <span>{{ figure.label }}</span></li>
					</ul>
				</div>
			</div>

			<ul class="grid12 hero__info">
				<li v-for="item in t.info" :key="item.id" :class="{ 'hide-m': item.id === 'role' }">
					<span class="label">{{ item.label }}</span>
					<p v-if="item.id === 'base'"><span class="hide-m">{{ item.text }}</span><span class="only-m">{{ t.short.base }}</span></p>
					<p v-else>{{ item.text }}</p>
					<a v-if="item.id === 'status'" class="btn" :href="LINKEDIN" target="_blank" rel="noopener">{{ t.hire }}</a>
				</li>
			</ul>

			<div class="grid12 hero__lower">
				<p class="hero__intro"><span class="hide-m">{{ t.intro }}</span><span class="only-m">{{ t.short.intro }}</span></p>
				<div class="hero__params hide-m"><ParametersPanel /></div>
			</div>
		</div>
		<HeroHud :hud="hud" :note="t.note" />
	</section>
</template>

<style scoped>
/* Measured on the 1440 mockup, where the name is 340 px: lengths tied to the name scale with it */
.hero { position: relative; overflow: hidden; }
.hero__colnums { padding-top: 10px; font: var(--t-label); color: var(--muted); }
.hero__colnums span { padding-left: 6px; }

/* As wide as the grid, which the name is measured by */
.hero__name { margin-top: 4px; container-type: inline-size; }
/* Each line's first letter has its ink on the margin: its own side bearing goes outside */
.hero__l1, .hero__l2 { font: var(--t-name); letter-spacing: var(--track-name); white-space: nowrap; }
.hero__l1 { grid-column: 1 / -1; grid-row: 1; margin-left: -0.0115em; }
/* Windows' contrast themes put a plate behind every text, and one line's would cut the other */
@media (forced-colors: active) {
	.hero__l1, .hero__l2 { forced-color-adjust: none; color: CanvasText; }
}
/* The lines are set solid on the capitals: 276 px apart */
.hero__l2 { grid-column: 1 / 7; grid-row: 2; margin: calc(var(--name) * -4 / 340) 0 0 -0.0405em; }
/* From the top of LEAH's capitals to their foot */
.hero__role {
	/* 28 px here, 24 at 1280, 16 at 1024: with more, "10,000+" leaves its cell */
	--side: min(2.5cqw - 5.6px, 3.125cqw - 13px);
	grid-column: 7 / -1; grid-row: 2; align-self: start; margin-top: calc(var(--name) * -6 / 340);
	min-height: calc(var(--name) * 272 / 340);
	display: flex; flex-direction: column; justify-content: space-between; gap: var(--space-16);
	background: var(--accent); color: var(--on-accent); border-radius: var(--radius);
	position: relative; z-index: 2;
}
.hero__role-title { padding: calc(var(--name) * 24 / 340) var(--side) 0; font: var(--t-role); }
.hero__arrow { position: absolute; right: var(--side); top: calc(var(--name) * 19 / 340); font: 400 calc(var(--name) * 64 / 340) / calc(56 / 64) var(--sans); }
/* Two columns each, and the lines between them are the grid's own */
.hero__figures { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); column-gap: var(--gutter); }
.hero__figures li { min-height: calc(var(--name) * 104 / 340); padding: calc(var(--name) * 20 / 340) 0 0 var(--side); }
.hero__figures li + li { padding-left: calc(var(--side) - 1px); border-left: 1px solid color-mix(in srgb, var(--on-accent) 40%, transparent); }
.hero__figures b { display: block; font: var(--t-figure); letter-spacing: var(--track-display); }
.hero__figures span { display: block; margin-top: var(--space-8); font: var(--t-label); letter-spacing: var(--track-label); opacity: var(--soft); }

.hero__info { margin-top: var(--space-40); row-gap: 20px; }
.hero__info li { grid-column: span 4; display: flex; flex-direction: column; align-items: flex-start; gap: 10px; padding-top: 14px; border-top: var(--rule) solid var(--ink); }
.hero__info p { font: var(--t-info); }

.hero__lower { margin-top: var(--space-40); align-items: start; }
/* A statement as tall as the panel beside it, its capitals level with the panel's top */
.hero__intro { grid-column: 1 / 9; margin-top: -9px; font: var(--t-statement); letter-spacing: var(--track-statement); }
.hero__params { grid-column: 9 / -1; position: relative; z-index: 2; }
/* Over the panel the crosshair keeps quiet: its readout would cover the next values to press */
@media (hover: hover) {
	.hero:has(.hero__params:hover) :deep(.hud__readout) { visibility: hidden; }
}

@media (max-width: 1279px) { .hero__intro { margin-top: -8px; font: var(--t-statement-medium); } }

/* Mobile · Light: 24 px above, 20 between the blocks; the space below comes from the next section's own gap */
@media (max-width: 1023px) {
	.hero { padding-top: 24px; }
	.hero__counter { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
	.hero__name { margin-top: 20px; }
	.hero__l1, .hero__l2 { font: var(--t-m-name); letter-spacing: var(--track-display); }
	.hero__l2 { grid-column: 1 / -1; margin-top: 0; }
	.hero__role { --side: 20px; grid-column: 1 / -1; grid-row: 3; margin-top: 20px; min-height: 0; }
	.hero__role-title { padding-top: 20px; font: var(--t-m-role); }
	.hero__arrow { display: none; }
	.hero__figures { column-gap: 0; }
	.hero__figures li { min-height: 0; padding-block: 4px 16px; }
	.hero__figures li + li { padding-left: 13px; }
	.hero__figures b { font: var(--t-m-head); }
	.hero__figures span { margin-top: 6px; }
	.hero__info { margin-top: 20px; row-gap: 0; }
	.hero__info li { grid-column: 1 / -1; gap: var(--space-8); padding: 12px 0; }
	.hero__info p { font: var(--t-m-body); }
	.hero__info .btn { align-self: stretch; justify-content: center; padding-block: calc(12px - var(--border)); }
	.hero__lower { margin-top: 20px; }
	.hero__intro { grid-column: 1 / -1; margin-top: 0; font: var(--t-m-lead); letter-spacing: normal; color: var(--ink-85); }
}
/* A third of the smallest phones is too narrow for the figures at their full size */
@media (max-width: 359px) {
	.hero__figures b { font: var(--t-m-page); font-weight: 900; }
	.hero__figures li + li { padding-left: 9px; }
}
</style>
