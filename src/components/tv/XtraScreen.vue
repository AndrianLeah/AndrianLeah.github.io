<script setup lang="ts">
// Xtra TV, open: its Following screen under its opening, whose lights part and go out (tv/xtra-opening.ts)
import { computed, onBeforeUnmount, onMounted, reactive } from 'vue'
import following from '../../assets/tv/xtra-following.webp'
import lightCross from '../../assets/tv/xtra-light-cross.webp'
import lightFlat from '../../assets/tv/xtra-light-flat.webp'
import lightSteep from '../../assets/tv/xtra-light-steep.webp'
import xtraName from '../../assets/tv/xtra-name.svg'
import { reducedMotion } from '../../lib/media'
import { createRun } from '../../lib/run'
import { LEAVE_MS, LIGHT_BOX, NAME_BOX, openingAt } from '../../tv/xtra-opening'

/** The window comes at once, the app takes a moment to start, then its lights go out */
const WINDOW_MS = 150
const LAUNCH_MS = 350

const opening = reactive({ on: false, window: 0, done: 0 })
const look = computed(() => openingAt(opening.done))
const run = createRun()

onMounted(() => {
	if (reducedMotion()) return
	opening.on = true
	run.start(WINDOW_MS + LAUNCH_MS + LEAVE_MS, (ms) => {
		opening.window = Math.min(1, ms / WINDOW_MS)
		opening.done = Math.max(0, (ms - WINDOW_MS - LAUNCH_MS) / LEAVE_MS)
	}, () => { opening.on = false })
})
onBeforeUnmount(() => run.stop())
</script>

<template>
	<div>
		<img class="fill" :src="following" alt="" />
		<div v-if="opening.on" class="fill" :style="{ opacity: opening.window }">
			<div class="fill room" :style="{ opacity: look.room }" />
			<img class="light" :src="lightSteep" alt="" :style="{ ...LIGHT_BOX.steep, ...look.steep }" />
			<img class="light" :src="lightFlat" alt="" :style="{ ...LIGHT_BOX.flat, ...look.flat }" />
			<img class="light" :src="lightCross" alt="" :style="{ ...LIGHT_BOX.cross, opacity: look.cross }" />
			<img class="name" :src="xtraName" alt="" :style="{ ...NAME_BOX, opacity: look.name }" />
		</div>
	</div>
</template>

<style scoped>
.room { background: #000; }
/* The lights add up, as light does */
.light { position: absolute; max-width: none; mix-blend-mode: plus-lighter; }
@supports not (mix-blend-mode: plus-lighter) { .light { mix-blend-mode: screen; } }
.name { position: absolute; height: auto; }
</style>
