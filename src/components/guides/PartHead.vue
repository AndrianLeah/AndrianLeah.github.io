<script setup lang="ts">
// A group of projects announces itself: its name, the numbers it holds and, on desktop, what is live in it
import { range } from '../../lib/format'

defineProps<{ title: string; projects: readonly { number: string }[]; note: string }>()
</script>

<template>
	<div class="part-head">
		<div class="head">
			<h3 class="head__title display">{{ title }}</h3>
			<span class="label head__range">{{ range(projects.map(({ number }) => number)) }}</span>
		</div>
		<span class="label hide-m">{{ note }}</span>
	</div>
</template>

<style scoped>
.head { display: flex; align-items: baseline; gap: var(--space-16); }
/* A hair to the left, so the first letter stands on the column and not the space before it */
.head__title { font: var(--t-head); letter-spacing: var(--track-display); margin-left: -0.02em; }
/* On one line, however long the name beside it */
.head__range { flex: none; white-space: nowrap; }
/* Phones: the numbers at the rule's right end */
@media (max-width: 1023px) {
	.head { flex: 1; justify-content: space-between; }
	.head__title { font: var(--t-m-head); letter-spacing: normal; }
}
</style>
