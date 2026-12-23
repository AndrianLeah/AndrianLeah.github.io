<script setup lang="ts">
// Card B: a Gantt chart, its bars on the lines of its weeks, and a ticket. Phones get a strip: the bars and the ticket
import { useContent } from '../../composables/content'

const { work: { visual } } = useContent()
</script>

<template>
	<div class="modules">
		<div class="modules__chart" :style="{ '--weeks': visual.weeks.length }">
			<div class="modules__weeks"><span v-for="week in visual.weeks" :key="week"><b class="hide-m">{{ week }}</b></span></div>
			<div class="modules__bars"><i v-for="{ from, to, tone } in visual.bars" :key="from" :class="`is-${tone}`" :style="{ '--from': from, '--to': to }" /></div>
		</div>
		<div class="modules__ticket"><b>{{ visual.ticket }}</b><span>{{ visual.ticketText }}</span></div>
	</div>
</template>

<style scoped>
.modules { height: 100%; display: flex; flex-direction: column; }
/* The weeks share the window's whole width, and the bars are measured in weeks: they can only start and end where they say */
.modules__chart { position: relative; height: 196px; }
.modules__weeks { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(var(--weeks), 1fr); }
.modules__weeks > * { padding: 12px 10px; }
.modules__weeks > * + * { border-left: 1px solid var(--hair); }
.modules__weeks b { display: block; font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
.modules__bars { position: relative; display: grid; gap: var(--space-12); padding-top: 40px; }
.modules__bars i { height: 24px; margin-left: calc(var(--from) / var(--weeks) * 100%); width: calc((var(--to) - var(--from)) / var(--weeks) * 100%); }
.modules__bars .is-accent { background: var(--accent); }
.modules__bars .is-ink { background: var(--ink); }
/* It goes on past the edge */
.modules__bars .is-planned { border: 1px dashed var(--ink); border-right: 0; }
/* Nothing on the right: the narrowest desktop needs all of it for the Italian words */
.modules__ticket { flex: 1; display: flex; gap: var(--space-8); align-items: center; padding: 0 0 0 10px; font: 400 13px/normal var(--sans); white-space: nowrap; background: var(--paper-2); border-top: 1px solid var(--ink); }
.modules__ticket b { padding: 4px 8px; font: var(--t-label); letter-spacing: var(--track-label); background: var(--ink); color: var(--paper); }
.modules__ticket span { overflow: hidden; text-overflow: ellipsis; }
@media (max-width: 1023px) {
	.modules__chart { height: 90px; }
	.modules__bars { gap: 5px; padding-top: 12px; }
	.modules__bars i { height: 12px; }
	.modules__ticket { padding: 0 var(--space-16); }
}
</style>
