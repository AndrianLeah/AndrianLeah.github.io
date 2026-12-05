<script setup lang="ts">
defineProps<{ num: string; title: string; note?: string }>()
</script>

<template>
	<header class="sh">
		<h2 v-decode class="sh__title display" data-redline>{{ num }} / {{ title }}</h2>
		<p v-if="note" class="sh__note">{{ note }}</p>
	</header>
</template>

<style scoped>
.sh {
	display: flex; justify-content: space-between; align-items: flex-end; gap: 24px;
	padding-top: 16px; border-top: 2px solid var(--ink);
}
.sh__title { font-size: clamp(56px, 6.7vw, 96px); line-height: 0.92; letter-spacing: -0.005em; }
.sh__note { flex: 0 0 auto; width: min(432px, 32%); font-size: 15px; line-height: 23px; color: color-mix(in srgb, var(--ink) 85%, transparent); }
@media (max-width: 1023px) {
	.sh { flex-direction: column; align-items: flex-start; gap: 10px; padding-top: 12px; }
	.sh__title { font-size: 56px; }
	.sh__note { width: auto; }
}
</style>
