<script setup lang="ts">
import { useContent } from '../composables/content'
import SectionBlock from './SectionBlock.vue'

const { about } = useContent()
const isGlyph = (big: string) => !/\d/.test(big)
</script>

<template>
	<SectionBlock id="about" :title="about.title" :note="about.note">
		<!-- Phones: one short paragraph, no tiles -->
		<p class="short only-m">{{ about.short }}</p>
		<div class="grid12 body hide-m">
			<div class="text">
				<p v-for="p in about.text" :key="p">{{ p }}</p>
			</div>
			<ul class="tiles">
				<li v-for="tile in about.tiles" :key="tile.id" class="tile">
					<span class="tile__big" :class="{ 'is-glyph': isGlyph(tile.big) }" aria-hidden="true">{{ tile.big }}</span>
					<span class="tile__label">{{ tile.label }}</span>
				</li>
			</ul>
		</div>
	</SectionBlock>
</template>

<style scoped>
.body { margin-top: var(--space-32); row-gap: var(--space-24); align-items: start; }
/* One empty Lead line between paragraphs, as in the mockup's single text block */
.text { grid-column: 1 / 7; display: flex; flex-direction: column; gap: 30px; font: var(--t-lead); color: var(--ink-85); }
.tiles { grid-column: 7 / -1; display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--gutter); }
/* Tile component: two columns each. Less padding at the right, or the longest labels would take two lines at 1280 */
.tile { display: flex; flex-direction: column; gap: var(--space-4); min-height: 92px; padding: 13px 8px 13px 14px; background: var(--tile-paper); border: var(--border) solid var(--edge); border-radius: var(--radius); transition: background-color 140ms, color 140ms, border-color 140ms; }
@media (hover: hover) { .tile:hover { background: var(--accent); border-color: var(--accent); color: var(--on-accent); } }
.tile__big { font: var(--t-head); }
.tile__big.is-glyph { font: 400 40px/44px var(--sans); }
.tile__label { font: var(--t-label); letter-spacing: var(--track-label); }
@media (max-width: 1023px) {
	.short { margin-top: var(--space-16); font: var(--t-m-lead); color: var(--ink-85); }
}
</style>
