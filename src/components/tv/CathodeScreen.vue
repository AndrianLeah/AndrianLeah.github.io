<script setup lang="ts">
// Cathode, open: its Home under its opening, a line of light that parts two black curtains (tv/cathode-opening.ts)
import { computed, ref } from 'vue'
import glow from '../../assets/tv/cathode-glow.webp'
import home from '../../assets/tv/cathode-home.webp'
import { useOpening } from '../../composables/opening'
import { OPEN_MS, openingAt } from '../../tv/cathode-opening'

const app = ref<HTMLElement>()
const opening = useOpening(app, OPEN_MS)
const look = computed(() => (opening.on ? openingAt(opening.ms) : null))
</script>

<template>
	<div ref="app">
		<!-- The curtains are the TV's black behind it -->
		<img class="fill" :src="home" alt="" :style="look?.screen" />
		<template v-for="(edge, i) in look?.edges" :key="i">
			<img class="glow" :src="glow" alt="" :style="edge.glow" />
			<span class="line" :style="edge.line" />
		</template>
	</div>
</template>

<style scoped>
/* The light adds up with the screen under it, as light does */
.glow { position: absolute; max-width: none; mix-blend-mode: plus-lighter; }
@supports not (mix-blend-mode: plus-lighter) { .glow { mix-blend-mode: screen; } }
.line { position: absolute; border-radius: 999px; background: #fff8ed; }
</style>
