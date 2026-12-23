<script setup lang="ts">
// Card A: a few of the design system's components, two of their gaps marked in red, and the spacing scale at its foot.
// Phones get a strip: the buttons and the views
import { useContent } from '../../composables/content'

const { work: { visual } } = useContent()

/** In px, between the buttons and under them. One number is the gap, its mark and the mark's label: the red can't lie */
const BESIDE = 8, UNDER = 12
</script>

<template>
	<div class="ds" :style="{ '--beside': `${BESIDE}px`, '--under': `${UNDER}px` }">
		<div class="ds__row">
			<span class="ds__btn">{{ visual.save }}<i class="ds__mark ds__mark--beside hide-m"><b>{{ BESIDE }}</b></i></span>
			<span class="ds__btn ds__btn--ghost">{{ visual.cancel }}</span>
			<span class="ds__toggle"><i /></span>
			<i class="ds__mark ds__mark--under hide-m"><b>{{ UNDER }}</b></i>
		</div>
		<div class="ds__select hide-m"><span>{{ visual.status }}</span><span>▾</span></div>
		<div class="ds__views"><span v-for="(view, i) in visual.views" :key="view" :class="{ 'is-on': !i }">{{ view }}</span></div>
		<div class="ds__scale hide-m"><span v-for="size in visual.scale" :key="size" :style="{ '--size': `${size}px` }"><i /><b>{{ size }}</b></span></div>
	</div>
</template>

<style scoped>
/* The squares stand on the 212th px of the window, their numbers hang under it */
.ds { display: flex; flex-direction: column; gap: var(--under); height: 212px; padding: 28px 28px 0; }
.ds__row { position: relative; display: flex; gap: var(--beside); align-items: center; }
.ds__btn { position: relative; padding: 10px 14px; font: 600 13px/normal var(--sans); background: var(--accent); color: var(--on-accent); border-radius: var(--radius); }
.ds__btn--ghost { padding: 9px 13px; background: var(--paper-2); color: var(--ink); border: 1px solid var(--ink); }
.ds__toggle { width: 40px; height: 22px; margin-left: var(--space-4); border-radius: 11px; background: var(--accent); display: flex; justify-content: flex-end; align-items: center; padding: 0 3px; }
.ds__toggle i { width: 16px; height: 16px; border-radius: 50%; background: var(--on-accent); }
.ds__select { display: flex; justify-content: space-between; padding: 10px 12px; font: 400 13px/normal var(--sans); background: var(--paper-2); border: 1px solid var(--ink); border-radius: var(--radius); }
/* One ruled bar, a column for each view on show */
.ds__views { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; height: 26px; font: var(--t-label); letter-spacing: var(--track-label); border: 1px solid var(--ink); border-radius: calc(var(--radius) / 2); overflow: hidden; }
.ds__views > * { display: flex; align-items: center; padding: 0 8px; }
.ds__views > * + * { border-left: 1px solid var(--ink); }
.ds__views .is-on { background: var(--ink); color: var(--paper); }
/* A dimension mark: a line as long as the gap, a tick at each end */
.ds__mark { position: absolute; font-style: normal; color: var(--red); }
.ds__mark b { position: absolute; font: var(--t-label-strong); letter-spacing: var(--track-label); }
.ds__mark--beside { left: 100%; bottom: calc(100% + 5px); width: var(--beside); height: 9px; border: solid var(--red); border-width: 0 1px; background: linear-gradient(var(--red), var(--red)) center / 100% 1px no-repeat; }
.ds__mark--beside b { left: calc(100% + 5px); top: 50%; transform: translateY(-50%); }
/* Over the straight part of the select's edge, whatever its corners */
.ds__mark--under { right: max(3px, var(--radius)); top: 100%; width: 9px; height: var(--under); border: solid var(--red); border-width: 1px 0; background: linear-gradient(var(--red), var(--red)) center / 1px 100% no-repeat; }
.ds__mark--under b { right: calc(100% + 6px); top: 50%; transform: translateY(-50%); }
/* A column each; the widest square keeps its own when a column is narrower */
.ds__scale { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; align-items: end; margin-top: auto; }
.ds__scale > * { position: relative; }
.ds__scale i { display: block; width: var(--size); height: var(--size); background: var(--ink); }
.ds__scale b { position: absolute; left: 0; top: calc(100% + 4px); font: var(--t-label); letter-spacing: var(--track-label); color: var(--red); }
/* Narrow desktops (S8 in the mockup): three views, as four don't fit in Italian, and the squares up to 24 */
@media (min-width: 1024px) and (max-width: 1199px) {
	.ds__views > :last-child, .ds__scale > :nth-child(n + 7) { display: none; }
}
@media (max-width: 1023px) {
	.ds { justify-content: center; gap: 14px; height: 100%; padding: 0 var(--space-16); }
}
@media (max-width: 359px) {
	.ds__views > :last-child { display: none; }
}
</style>
