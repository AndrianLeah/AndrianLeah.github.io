<script setup lang="ts">
// The Icon Pack, open: its icons. It has no opening of its own, so it is Android's plain one: the screen grows out of
// the app's tile
import { onMounted, ref } from 'vue'
import packIcons from '../../assets/tv/pack-icons.webp'
import { reducedMotion } from '../../lib/media'

const screen = ref<HTMLElement>()
onMounted(() => {
	if (reducedMotion()) return
	screen.value?.animate(
		[{ transform: 'scale(0.12)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
		{ duration: 280, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
	)
})
</script>

<template><div ref="screen" class="pack"><img class="fill" :src="packIcons" alt="" /></div></template>

<style scoped>
.pack { transform-origin: var(--tile); }
</style>
