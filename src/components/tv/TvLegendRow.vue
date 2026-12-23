<script setup lang="ts">
import { useContent } from '../../composables/content'
import { live } from '../../composables/github'
import type { TvApp } from '../../data/content'
import TvTag from './TvTag.vue'

defineProps<{ app: TvApp; /** It is the one on the TV */ on: boolean }>()
const { tv: t } = useContent()
</script>

<template>
	<div class="row" :class="{ 'is-on': on }">
		<p class="row__head">
			<TvTag :on="on">{{ app.number }}</TvTag>
			<span class="row__name display">{{ app.name }}</span>
		</p>
		<p class="row__text">{{ app.text }}</p>
		<p class="row__meta">
			<span class="row__tags">{{ app.tags }}</span>
			<span class="row__links">
				<span v-if="live[app.repo].version" class="row__version">{{ live[app.repo].version }}</span>
				<a :href="app.apkHref" :aria-label="`${app.name}: ${t.apk}`">{{ t.apk }}</a>
				<a :href="app.siteHref" target="_blank" rel="noopener" :aria-label="`${app.name}: ${t.site}`">{{ t.site }}</a>
			</span>
		</p>
	</div>
</template>

<style scoped>
.row { display: flex; flex-direction: column; gap: var(--space-8); padding: var(--space-16) 0; border-bottom: 1px solid var(--hair); }
.row__head { display: flex; align-items: center; gap: var(--space-12); }
.row__name { font: var(--t-title); }
.is-on .row__name { color: var(--accent-text); }
.row__text { font: var(--t-text); color: var(--ink-85); }
.row__meta { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px var(--space-16); }
.row__tags { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
.row__links { display: flex; align-items: center; gap: var(--space-16); }
.row__version { font: var(--t-ui); }
.row__links a { font: var(--t-ui-strong); color: var(--accent-text); text-decoration: none; text-transform: uppercase; }
@media (hover: hover) {
	.row__links a:hover { text-decoration: underline; text-underline-offset: 3px; }
}
/* Phones and tablets: a finger's worth of button for each link, on columns 3 and 4, and the version on 1–2 */
@media (max-width: 1023px) {
	.row__name { font: var(--t-m-page); }
	.row__meta { flex-direction: column; align-items: stretch; gap: var(--space-8); }
	.row__links { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); column-gap: var(--gutter); }
	.row__version { grid-column: 1 / span 2; }
	.row__links a { display: flex; align-items: center; justify-content: center; height: 40px; border: var(--border) solid var(--ink); border-radius: var(--radius); color: var(--ink); }
	.row__links a:first-of-type { grid-column: 3; }
}
</style>
