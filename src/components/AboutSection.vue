<script setup lang="ts">
import { ABOUT } from '../data/content'
import SectionHeader from './SectionHeader.vue'
</script>

<template>
	<section id="about" class="wrap section">
		<SectionHeader num="05" title="Off the grid" :note="ABOUT.note" />
		<div class="grid12 body">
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
.body { margin-top: 28px; row-gap: 24px; align-items: start; }
.text { grid-column: 1 / 7; display: flex; flex-direction: column; gap: 30px; font-size: 19px; line-height: 30px; color: color-mix(in srgb, var(--ink) 85%, transparent); }
.tiles { grid-column: 7 / -1; display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
.tile { display: flex; flex-direction: column; gap: 4px; padding: 14px; border: 1.5px solid var(--ink); border-radius: var(--radius); transition: background-color 140ms, color 140ms, border-color 140ms; }
.tile:hover { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
.tile__big { font: 900 64px/60px var(--display); }
.tile__big.is-glyph { font: 400 52px/60px var(--sans); }
.tile__label { font: 400 11px var(--mono); letter-spacing: 0.08em; }
@media (max-width: 1023px) {
	.text, .tiles { grid-column: 1 / -1; }
	.text { font-size: 16px; line-height: 25px; gap: 16px; }
	.tiles { grid-template-columns: repeat(2, 1fr); gap: 12px; }
}
</style>
