<script setup lang="ts">
// A project's number as printed on the TV and in the legend: paper with an ink edge, the accent when it is the one on
defineProps<{ on?: boolean }>()
</script>

<template><span class="tag" :class="{ 'is-on': on }"><slot /></span></template>

<style scoped>
.tag {
	display: inline-block; padding: 1.5px 4.5px; border: var(--border) solid var(--cover-ink); background: var(--cover-paper); color: var(--cover-ink);
	font: var(--t-label-strong); letter-spacing: var(--track-label); white-space: nowrap;
}
.is-on { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
</style>
