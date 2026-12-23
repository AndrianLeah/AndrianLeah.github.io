<script setup lang="ts">
import type { Component } from 'vue'
import { useContent } from '../composables/content'
import type { CardId } from '../data/content'
import SectionBlock from './SectionBlock.vue'
import DesignSystemDrawing from './work/DesignSystemDrawing.vue'
import MigrationDrawing from './work/MigrationDrawing.vue'
import ModulesDrawing from './work/ModulesDrawing.vue'

const { work } = useContent()

/** The little drawing of On Page on top of each card, cut to a strip on phones */
const DRAWINGS: Record<CardId, Component> = { ds: DesignSystemDrawing, modules: ModulesDrawing, opmd: MigrationDrawing }
</script>

<template>
	<SectionBlock id="work" :title="work.title" :note="work.note" :short-note="work.shortNote">
		<div class="grid12 cards">
			<article v-for="card in work.cards" :key="card.id" class="card">
				<div class="card__visual" aria-hidden="true"><component :is="DRAWINGS[card.id]" /></div>
				<div class="card__body">
					<span class="label">{{ card.label }}</span>
					<h3 class="card__title display" data-redline>{{ card.title }}</h3>
					<p class="hide-m">{{ card.text }}</p>
					<p class="only-m">{{ card.short }}</p>
					<a v-if="card.href" class="card__meta card__link hide-m" :href="card.href" target="_blank" rel="noopener">{{ card.meta }}</a>
					<span v-else class="card__meta hide-m">{{ card.meta }}</span>
				</div>
			</article>
		</div>
	</SectionBlock>
</template>

<style scoped>
.cards { margin-top: var(--space-32); row-gap: var(--space-16); }
.card { grid-column: span 4; display: flex; flex-direction: column; background: var(--paper-2); border: var(--border) solid var(--edge); border-radius: var(--radius); overflow: hidden; }
.card__visual { height: 240px; background: var(--paper-3); border-bottom: var(--border) solid var(--edge); }
.card__body { padding: 20px 20px 22px; display: flex; flex-direction: column; gap: 10px; }
.card__title { font: var(--t-title); }
.card__body p { font: var(--t-text); color: var(--ink-85); }
.card__meta { font: var(--t-label); letter-spacing: var(--track-label); color: var(--accent-text); }
.card__link { font-weight: 600; text-decoration: none; }
@media (hover: hover) { .card__link:hover { text-decoration: underline; } }

/* Mobile · Light: a strip of the drawing, 16 padding and 8 gaps */
@media (max-width: 1023px) {
	.cards { margin-top: var(--space-16); }
	.card { grid-column: 1 / -1; }
	.card__visual { height: 128px; }
	.card__body { padding: var(--space-16); gap: var(--space-8); }
	.card__title { font: var(--t-m-card); }
}
@media print {
	.card { break-inside: avoid; }
}
</style>
