<script setup lang="ts">
// Chapter row component, its words: the chapter, its name, a dotted leader and its page. It takes the colour of what holds it.
import { useContent } from '../../composables/content'
import { pad2 } from '../../lib/format'

defineProps<{ title: string, number: number, marked?: boolean }>()
const { workflow } = useContent()
</script>

<template>
	<span class="row__ch" :class="{ 'is-marked': marked }">{{ workflow.ch }} {{ number }}</span>
	<span class="row__name">{{ title }}</span>
	<span class="row__dots" :class="{ 'is-marked': marked }" aria-hidden="true" />
	<span class="row__page">{{ pad2(number) }}</span>
</template>

<style scoped>
.row__ch { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); flex: none; }
.row__ch.is-marked { color: inherit; opacity: var(--soft); }
.row__name { font: var(--t-info); flex: none; }
/* Leader dots in Geist Mono, longer than any row and aligned right: the box clips them on the left, so they
   always run up to the page number and line up from row to row (the Chapter row's Leader frame in the mockup) */
.row__dots { flex: 1; min-width: 0; display: flex; justify-content: flex-end; overflow: hidden; white-space: nowrap; font: var(--t-ui); opacity: 0.33; }
.row__dots::before { flex: none; content: '· · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · ·'; }
.row__dots.is-marked { opacity: 0.47; }
.row__page { font: var(--t-page); flex: none; margin-left: auto; }

@media (max-width: 1023px) {
	.row__name { font: var(--t-m-body); flex: 1; }
	.row__page { font: var(--t-m-page); }
	.row__ch, .row__dots { display: none; }
}
</style>
