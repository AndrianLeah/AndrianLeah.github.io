<script setup lang="ts">
// The launcher's start, on a canvas over the screen: it plays once, from being put there, and ends on the home
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createRun } from '../../lib/run'
import { confluenza, START_MS, startAt } from '../../tv/confluenza'

const props = defineProps<{ /** The home it opens onto, null when it can't be drawn */ home: () => Promise<HTMLImageElement | null> }>()
const emit = defineEmits<{ done: [] }>()

const canvas = ref<HTMLCanvasElement>()
const run = createRun()
let gone = false

onMounted(async () => {
	const home = await props.home()
	if (gone) return
	const el = canvas.value
	const ctx = el?.getContext('2d')
	if (!home || !el || !ctx || document.visibilityState !== 'visible') {
		emit('done')
		return
	}
	const scale = Math.min(devicePixelRatio || 1, 2)
	el.width = Math.round(el.clientWidth * scale)
	el.height = Math.round(el.clientHeight * scale)
	const draw = confluenza(ctx, home)
	run.start(START_MS, (ms) => startAt(draw, ms), () => emit('done'))
})
onBeforeUnmount(() => {
	gone = true
	run.stop()
})
</script>

<template><canvas ref="canvas" class="fill" aria-hidden="true" /></template>
