<script setup lang="ts">
// Xtra TV, open: its Following screen under its opening, whose lights part and go out (tv/xtra-opening.ts)
import { computed, ref } from 'vue'
import following from '../../assets/tv/xtra-following.webp'
import lightCross from '../../assets/tv/xtra-light-cross.webp'
import lightFlat from '../../assets/tv/xtra-light-flat.webp'
import lightSteep from '../../assets/tv/xtra-light-steep.webp'
import xtraName from '../../assets/tv/xtra-name.svg'
import { useOpening } from '../../composables/opening'
import { LEAVE_MS, LIGHT_BOX, NAME_BOX, openingAt } from '../../tv/xtra-opening'

const app = ref<HTMLElement>()
const opening = useOpening(app, LEAVE_MS)
const look = computed(() => openingAt(opening.ms / LEAVE_MS))
</script>

<template>
	<div ref="app">
		<img class="fill" :src="following" alt="" />
		<div v-if="opening.on" class="fill">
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
