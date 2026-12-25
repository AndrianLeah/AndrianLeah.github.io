<script setup lang="ts">
// My Android TV apps as they live together: the screen runs Lanternfish Launcher's home, its icons come from the Icon
// Pack, and Xtra TV and Cathode are two of its apps. ⏻ plays the launcher's start, each app opens with its own opening, BACK
// goes home. Every motion is cut to its last frame with reduced motion. composables/tv.ts keeps the state; this lays
// the block out and gives it its keys.
import { computed, nextTick, ref, watch } from 'vue'
import { useContent } from '../../composables/content'
import { isPlainKey, useKeyPart } from '../../composables/keys'
import { useTv } from '../../composables/tv'
import PartHead from '../guides/PartHead.vue'
import TvLegendRow from './TvLegendRow.vue'
import TvRemote from './TvRemote.vue'
import TvScreen from './TvScreen.vue'

const { tv: t, tvApps } = useContent()
const tv = useTv()

const root = ref<HTMLElement>()
const screen = ref<InstanceType<typeof TvScreen>>()

// Focus on the screen stays there as it changes, from the app's tile to the open app and back. On the remote it stays on
// the key you press
watch([() => tv.app, () => tv.focus], async () => {
	const inside = screen.value?.el?.contains(document.activeElement)
	await nextTick()
	if (inside && (tv.app || tv.state === 'home')) screen.value?.focus()
})

const STEPS: Record<string, -1 | 1> = { ArrowLeft: -1, ArrowRight: 1 }
const isBack = (e: KeyboardEvent) => e.key === 'Escape' || e.key === 'Backspace'

/** What a key does now, if anything: ← → on the home, BACK in an app */
function action(e: KeyboardEvent): (() => void) | undefined {
	const step = STEPS[e.key]
	if (step && tv.state === 'home') return () => tv.move(step)
	return isBack(e) && tv.app ? () => tv.back() : undefined
}

function onKey(e: KeyboardEvent) {
	const act = isPlainKey(e) ? action(e) : undefined
	if (!act) return
	e.preventDefault()
	act()
}

// While the TV is the most on screen and focus is elsewhere, its keys work at once: focus comes onto the screen, then
// moves as it does from the remote (Enter only when focus is on nothing that answers it, such as a link)
useKeyPart({
	el: computed(() => screen.value?.el),
	root,
	take(e, idle) {
		const on = tv.app || tv.state === 'home'
		const act = action(e) ?? (on && idle && e.key === 'Enter' ? () => tv.ok() : undefined)
		if (!act) return false
		screen.value?.focus()
		act()
		return true
	},
})
</script>

<template>
	<div ref="root" class="tv-set" @keydown="onKey">
		<PartHead :title="t.head" :projects="tvApps" :note="t.live" />

		<div class="tv-set__body">
			<div class="tv-set__tv">
				<!-- The screen's measurement, a margin note -->
				<div class="tv-set__size hide-m" aria-hidden="true"><span>OLED · 3840 × 2160</span></div>
				<TvScreen ref="screen" :tv="tv" />
			</div>
			<TvRemote class="tv-set__remote hide-m" @move="tv.move" @ok="tv.ok()" @back="tv.back()" @power="tv.power()" />

			<div class="tv-set__legend">
				<TvLegendRow v-for="app in tvApps" :key="app.id" class="tv-set__app" :app="app" :on="tv.current === app.id" />
			</div>

			<span class="tv-set__table hide-m" aria-hidden="true" />
			<p class="tv-set__hint tv-set__keys hide-m">
				<template v-for="(key, i) in t.hint" :key="key"><span v-if="i" class="tv-set__dot" aria-hidden="true">  ·  </span><span>{{ key }}</span></template>
			</p>
			<p class="tv-set__hint only-m">{{ tv.app ? t.tapBack : t.tap }}</p>
		</div>
	</div>
</template>

<style scoped>
/* The TV block (mockup 03 · "On my TV"): a head over the 12 columns, the TV on columns 1–8 standing on the table rule
   with the remote beside its foot, the legend on 9–12, its rows as tall as the TV together, the keys under the rule */
.tv-set { margin-top: var(--space-64); }
.tv-set__body {
	display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); column-gap: var(--gutter);
	margin-top: var(--space-24);
}
.tv-set__tv, .tv-set__remote { grid-row: 1; grid-column: 1 / span 8; align-self: end; }
.tv-set__remote { justify-self: end; }
.tv-set__legend { grid-row: 1; grid-column: 9 / span 4; display: flex; flex-direction: column; }
.tv-set__table { grid-column: 1 / -1; height: var(--border); background: var(--ink); }
.tv-set__hint { grid-column: 1 / -1; margin-top: var(--space-16); font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); white-space: pre; }

/* The screen's width as a margin note: a red dimension line with its ticks, the label on a chip */
.tv-set__size { position: relative; height: 20px; margin-bottom: 8px; border-inline: 1px solid var(--red); background: linear-gradient(var(--red), var(--red)) center / 100% 1px no-repeat; clip-path: inset(4px 0); }
.tv-set__size span {
	position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); padding: 1px 6px;
	background: var(--paper); color: var(--red); font: var(--t-label); letter-spacing: var(--track-label); white-space: nowrap;
}
:root:not([data-notes='on']) .tv-set__size { visibility: hidden; }

/* The rows share the TV's height, from its measurement to the table, which closes the last one. In a narrow window they
   may need all of it: they keep off their lines, and the list then grows over the TV's top */
@media (min-width: 1280px) {
	.tv-set__legend .tv-set__app { flex: auto; justify-content: center; padding-block: var(--space-4); }
	.tv-set__legend .tv-set__app:last-child { border-bottom: 0; }
}

/* From 1024 to 1279 px (States S11): four columns on the right outgrow the TV, so the legend goes under the table, two
   by two, and the keys stand on the right by the remote, listed */
@media (min-width: 1024px) and (max-width: 1279px) {
	.tv-set__legend { display: contents; }
	.tv-set__remote { grid-column: 9 / -1; }
	.tv-set__keys { grid-row: 1; grid-column: 9 / -1; align-self: end; display: flex; flex-direction: column; margin: 0 0 calc(44px + var(--space-24)); white-space: normal; }
	.tv-set__dot { display: none; }
	.tv-set__table { grid-row: 2; margin-bottom: var(--space-24); }
	.tv-set__app { grid-row: 3; grid-column: span 6; }
	.tv-set__app:nth-child(n + 3) { grid-row: 4; }
}

/* Phones and tablets (Mobile · Light): the head, the TV, the hint, then the legend; no remote, no measurement */
@media (max-width: 1023px) {
	.tv-set__body { display: flex; flex-direction: column; margin-top: var(--space-16); }
	.tv-set__tv { order: 1; align-self: stretch; width: 100%; }
	.tv-set__hint { order: 2; white-space: normal; }
	.tv-set__legend { order: 3; padding-top: var(--space-16); }
}
@media print {
	.tv-set__tv, .tv-set__remote, .tv-set__hint { display: none; }
	/* No TV to share the height of */
	.tv-set__legend .tv-set__app { padding-block: var(--space-16); }
}
</style>
