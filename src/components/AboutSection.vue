<script setup lang="ts">
import { ABOUT } from '../data/content'
import SectionHeader from './SectionHeader.vue'
</script>

<template>
	<section id="about" class="wrap section">
		<SectionHeader num="05" :title="'Off\nthe grid'" :note="ABOUT.note" />
		<!-- Phones: one short paragraph, no tiles -->
		<p class="short only-m">{{ ABOUT.short }}</p>
		<div class="grid12 body hide-m">
			<div class="text">
				<p v-for="p in ABOUT.text" :key="p">{{ p }}</p>
			</div>
			<ul class="tiles">
				<li v-for="t in ABOUT.tiles" :key="t.label" class="tile">
					<span class="tile__big" :class="{ 'is-glyph': !/\d/.test(t.big) }" aria-hidden="true">{{ t.big }}</span>
					<span class="tile__label">{{ t.label }}</span>
				</li>
			</ul>
		</div>
	</section>
</template>

<style scoped>
.section { padding-top: var(--section-gap); }
.body { margin-top: var(--space-32); row-gap: var(--space-24); align-items: start; }
/* One empty Lead line between paragraphs, as in the mockup's single text block */
.text { grid-column: 1 / 7; display: flex; flex-direction: column; gap: 30px; font: var(--t-lead); color: var(--ink-85); }
.tiles { grid-column: 7 / -1; display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--space-16); }
/* Tile component: 14 px padding inside a 1.5 px border */
.tile { display: flex; flex-direction: column; gap: var(--space-4); padding: 14px; border: var(--border) solid var(--ink); border-radius: var(--radius); transition: background-color 140ms, color 140ms, border-color 140ms; }
.tile:hover { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
.tile__big { font: var(--t-tile); }
.tile__big.is-glyph { font: 400 52px/60px var(--sans); }
.tile__label { font: var(--t-label); letter-spacing: var(--track-label); }
/* Mobile · Light: the short paragraph in Mobile/Lead 17, 16 below the title */
@media (max-width: 1023px) {
	.short { margin-top: var(--space-16); font: var(--t-m-lead); color: var(--ink-85); }
}
</style>
