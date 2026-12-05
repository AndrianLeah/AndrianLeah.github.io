<script setup lang="ts">
// A "\n" in the title is a space on desktop and the mockup's line break on phones.
// Phones show only `mnote`, the short note; without it the header is the title alone.
defineProps<{ num: string; title: string; note?: string; mnote?: string }>()
</script>

<template>
	<header class="sh">
		<h2 v-decode class="sh__title display" data-redline>{{ num }} / {{ title }}</h2>
		<p v-if="note" class="sh__note hide-m">{{ note }}</p>
		<p v-if="mnote" class="sh__note only-m">{{ mnote }}</p>
	</header>
</template>

<style scoped>
.sh {
	display: flex; justify-content: space-between; align-items: flex-end; gap: 24px;
	padding-top: var(--space-16); border-top: var(--rule) solid var(--ink);
}
/* Display/Section 96 on desktop, scaled down between tablet and desktop widths */
.sh__title { font: var(--t-section); font-size: clamp(56px, 6.7vw, 96px); line-height: calc(88 / 96); }
.sh__note { flex: 0 0 auto; width: min(432px, 32%); font: var(--t-text); color: var(--ink-85); }
@media (max-width: 1023px) {
	.sh { flex-direction: column; align-items: flex-start; gap: 10px; padding-top: 12px; }
	.sh__title { font: var(--t-m-section); white-space: pre-line; }
	.sh__note { width: auto; }
}
</style>
