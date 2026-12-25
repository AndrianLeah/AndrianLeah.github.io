<script setup lang="ts">
// The launcher's home, drawn live by tv/stage.ts: its shapes turn while it is on screen and a new focus springs in.
// Over the drawing go the dock's real buttons and, as margin notes, the apps' numbers. The drawing's code comes in its
// own file once the TV is near; without it the buttons say their names and everything else still works.
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useContent } from '../../composables/content'
import { useMedia } from '../../composables/media'
import type { Tv } from '../../composables/tv'
import { QUERY } from '../../lib/media'
import { DOCK_APPS, dockNote, dockTiles, LAUNCHER_NOTE, type DockId } from '../../tv/layout'
import type { Stage } from '../../tv/stage'
import TvTag from './TvTag.vue'

const props = defineProps<{ tv: Tv; inView: boolean; awake: boolean }>()
const { tv: t, tvApps } = useContent()
const app = (id: string) => tvApps.find((a) => a.id === id)

const tiles = computed(() => dockTiles(props.tv.focus))
const notes = computed(() => [
	{ id: 'launcher', text: app('launcher')?.number, on: false, box: LAUNCHER_NOTE },
	...DOCK_APPS.map((id) => {
		const on = props.tv.focus === id
		return { id, text: `${app(id)?.number}${on ? ` · ${t.open}` : ''}`, on, box: dockNote(id, props.tv.focus) }
	}),
])

const svg = ref<SVGSVGElement>()
const missing = ref(false)
let stage: Stage | undefined
let loading: Promise<Stage | null> | undefined

/** The drawing, once its code is here; null, and asked again the next time, when it can't be had */
function load(): Promise<Stage | null> {
	loading ??= import('../../tv/stage').then(({ Stage }) => {
		if (!svg.value) return null
		stage = new Stage(svg.value, props.tv.focus)
		missing.value = false
		animate()
		return stage
	}).catch(() => {
		loading = undefined
		missing.value = true
		return null
	})
	return loading
}

const still = useMedia(QUERY.reducedMotion)
/** Going to rest, the turning slows to a stop in this long, in seconds; by then every spring has settled */
const SLOWING = 0.8
let pace = 1
const running = () => props.inView && props.tv.state === 'home' && !still.value && (props.awake || pace > 0)
let frame = 0
let last = 0
function tick(now: number) {
	const seconds = Math.min(0.05, Math.max(0, now - last) / 1000)
	pace = props.awake ? 1 : Math.max(0, pace - seconds / SLOWING)
	stage?.step(seconds * pace)
	stage?.draw()
	last = now
	frame = running() ? requestAnimationFrame(tick) : 0
}
function animate() {
	if (!stage || frame || !running()) return
	last = performance.now()
	frame = requestAnimationFrame(tick)
}
watch([() => props.inView, () => props.tv.state, () => props.awake, still], () => {
	if (props.inView) void load()
	animate()
})
watch(() => props.tv.focus, (to) => {
	stage?.go(to)
	if (still.value) {
		stage?.settle(false)
		stage?.draw()
	}
	animate()
})
onBeforeUnmount(() => cancelAnimationFrame(frame))

/** The home as a picture, settled and not yet turned, for the start to open onto; null when there is none */
async function picture(): Promise<HTMLImageElement | null> {
	const drawn = await load()
	if (!drawn || !svg.value) return null
	drawn.settle()
	drawn.draw()
	const copy = svg.value.cloneNode(true) as SVGSVGElement
	copy.setAttribute('width', '1920')
	copy.setAttribute('height', '1080')
	const img = new Image()
	img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
	return img.decode().then(() => img, () => null)
}

const buttons: Partial<Record<DockId, HTMLButtonElement>> = {}
defineExpose({ picture, focus: () => buttons[props.tv.focus]?.focus({ preventScroll: true }) })
</script>

<template>
	<svg ref="svg" class="fill" viewBox="0 0 1920 1080" aria-hidden="true" />
	<button
		v-for="id in DOCK_APPS" :key="id" :ref="(el) => { if (el) buttons[id] = el as HTMLButtonElement }"
		class="dock" type="button" :style="tiles[id]" :tabindex="tv.state === 'home' && tv.focus === id ? 0 : -1"
		:inert="tv.state !== 'home'" :aria-label="t.openApp(app(id)?.name ?? '')" :aria-current="tv.focus === id ? 'true' : undefined"
		@click="tv.open(id)" @focus="tv.point(id)"
	><span v-if="missing" class="dock__name">{{ app(id)?.name }}</span></button>
	<div class="notes hide-m" :hidden="tv.state !== 'home'" aria-hidden="true">
		<TvTag v-for="note in notes" :key="note.id" class="note" :on="note.on" :style="note.box">{{ note.text }}</TvTag>
	</div>
</template>

<style scoped>
/* The buttons sit over the drawn tiles; the ring follows the pill, light on the home's dark ground */
.dock { position: absolute; border-radius: 999px; --focus: var(--on-panel); }
.dock__name { font: var(--t-label); letter-spacing: var(--track-label); color: var(--on-panel); }
.note { position: absolute; }
:root:not([data-notes='on']) .notes { display: none; }
/* The phone's tiles are small: the finger gets a few pixels more round each */
@media (max-width: 1023px) {
	.dock::before { content: ''; position: absolute; inset: -6px; }
}
</style>
