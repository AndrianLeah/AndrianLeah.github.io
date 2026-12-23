<script setup lang="ts">
// The words of a big title, their ink on the margin. A "\n" is a space on desktop and the mockup's line break on phones,
// where each line has its own first letter to pull.
import { blankBefore } from '../lib/ink'

defineProps<{ text: string }>()
</script>

<template><span v-for="line in text.match(/.+\n?/g)" :key="line" class="line" :style="{ '--blank': `${blankBefore(line)}em` }">{{ line }}</span></template>

<style scoped>
.line:first-child { margin-left: calc(-1 * var(--blank)); }
@media (max-width: 1023px) {
	.line { display: block; margin-left: calc(-1 * var(--blank)); }
}
</style>
