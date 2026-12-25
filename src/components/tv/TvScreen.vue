<script setup lang="ts">
// The TV itself: its screen, with whatever is on it, and its stand. The launcher's start plays the first time half the
// screen stays in view; the apps' pictures are fetched once it is near.
import { computed, onBeforeUnmount, onMounted, ref, type Component } from 'vue'
import cathodeGlow from '../../assets/tv/cathode-glow.webp'
import cathodeHome from '../../assets/tv/cathode-home.webp'
import following from '../../assets/tv/xtra-following.webp'
import lightCross from '../../assets/tv/xtra-light-cross.webp'
import lightFlat from '../../assets/tv/xtra-light-flat.webp'
import lightSteep from '../../assets/tv/xtra-light-steep.webp'
import packIcons from '../../assets/tv/pack-icons.webp'
import xtraName from '../../assets/tv/xtra-name.svg'
import { useAwake } from '../../composables/awake'
import { useContent } from '../../composables/content'
import type { Tv } from '../../composables/tv'
import { reducedMotion } from '../../lib/media'
import { tileCentre, type DockId } from '../../tv/layout'
import CathodeScreen from './CathodeScreen.vue'
import PackScreen from './PackScreen.vue'
import TvHome from './TvHome.vue'
import TvStart from './TvStart.vue'
import XtraScreen from './XtraScreen.vue'

const props = defineProps<{ tv: Tv }>()
const { tv: t, tvApps } = useContent()

const SCREENS: Record<DockId, Component> = { xtra: XtraScreen, pack: PackScreen, cathode: CathodeScreen }
const PICTURES = [following, packIcons, lightSteep, lightFlat, lightCross, xtraName, cathodeHome, cathodeGlow]

/** What a screen reader is told as it changes; nothing until the TV has been on screen, nor while it is off */
const announce = computed(() => {
	const { state, app } = props.tv
	if (!seen.value || state === 'off') return ''
	return state === 'start' ? t.starting : t.shown(tvApps.find(({ id }) => id === app)?.name ?? null)
})

const inView = ref(false)
/** Whether it has ever been in view */
const seen = ref(false)
const screen = ref<HTMLElement>()
const home = ref<InstanceType<typeof TvHome>>()
const backButton = ref<HTMLButtonElement>()
/** The home's shapes turn while the TV is used, then rest (States S14) */
const awake = useAwake(screen, [() => props.tv.state, () => props.tv.focus])
const homePicture = async () => (await home.value?.picture()) ?? null
defineExpose({
	el: screen,
	/** Focus on what the remote would act on: the app in focus on the home, or the open app as a whole */
	focus() {
		if (props.tv.app) backButton.value?.focus({ preventScroll: true })
		else home.value?.focus()
	},
})

function enter() {
	inView.value = true
	if (seen.value) return
	seen.value = true
	for (const src of PICTURES) new Image().src = src
}

let io: IntersectionObserver | undefined
onMounted(() => {
	const always = !('IntersectionObserver' in window) || !screen.value
	if (always || reducedMotion()) props.tv.ready()
	if (always) {
		enter()
		return
	}
	io = new IntersectionObserver((entries) => {
		const entry = entries.at(-1)
		if (!entry) return
		if (entry.isIntersecting) enter()
		else inView.value = false
		props.tv.show(entry.intersectionRatio >= 0.5)
	}, { threshold: [0, 0.5] })
	io.observe(screen.value!)
})
onBeforeUnmount(() => {
	io?.disconnect()
	props.tv.show(false)
})
</script>

<template>
	<div class="tv">
		<div ref="screen" class="tv__screen" :class="`is-${tv.state}`" role="group" :aria-label="t.screen">
			<TvHome ref="home" :tv="tv" :in-view="inView" :awake="awake" />
			<Transition name="tv-close">
				<component :is="SCREENS[tv.app]" v-if="tv.app" :key="tv.app" class="fill app" :style="{ '--tile': tileCentre(tv.app) }" />
			</Transition>
			<button v-if="tv.app" ref="backButton" class="fill tv__back" type="button" :aria-label="t.back" @click="tv.back()" />
			<TvStart v-if="tv.state === 'start'" :key="tv.starts" :home="homePicture" @done="tv.ready()" />
			<div v-if="tv.state === 'off'" class="fill tv__off" />
			<p class="sr-only" aria-live="polite">{{ announce }}</p>
		</div>
		<span class="tv__neck" />
		<span class="tv__base" />
	</div>
</template>

<style scoped>
/* A dark object in both themes: the rim runs inside the bezel, so the TV is exactly as wide as its columns */
.tv { --bezel: 12px; display: flex; flex-direction: column; align-items: center; padding-inline: var(--bezel); }
.tv__screen {
	position: relative; width: 100%; aspect-ratio: 16 / 9; box-sizing: content-box; margin-inline: calc(-1 * var(--bezel));
	border: var(--bezel) solid var(--tv-bezel); background: #000; outline: var(--border) solid var(--tv-rim); outline-offset: calc(-1 * var(--border)); overflow: hidden; isolation: isolate;
}
.tv__off { background: #000; }
.tv__neck { width: 40px; height: 48px; background: var(--tv-stand); }
.tv__base { width: 280px; height: 6px; background: var(--tv-stand); }

.app { overflow: hidden; background: #000; }
/* BACK shrinks the app into its tile, the way it came (States S9, E) */
.tv-close-leave-active { transform-origin: var(--tile); transition: transform 260ms cubic-bezier(0.4, 0, 0.2, 1), opacity 120ms 140ms; }
.tv-close-leave-to { transform: scale(0.1); opacity: 0; }

/* An open app has the focus as a whole: the ring goes round the screen */
.tv__back:focus-visible { outline: none; }
.tv__screen:has(.tv__back:focus-visible) { outline: 2px solid var(--focus); outline-offset: 3px; }

/* Phones and tablets: the TV fills the column whatever its width; its bezel and stand keep the phone mockup's
   proportions (5 px bezel, 16 × 23 neck and 120 × 4 base on a 350 px TV) */
@media (max-width: 1023px) {
	.tv { --bezel: clamp(5px, 1.4vw, 12px); }
	.tv__neck { width: 4.6%; height: auto; aspect-ratio: 16 / 23; }
	.tv__base { width: 34%; height: auto; aspect-ratio: 30; }
}
</style>
