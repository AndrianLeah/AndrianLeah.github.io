<script setup lang="ts">
// A numbered section: its anchor, the space above it and its header, the title from column 1 and the note on the last
// four, both hanging from the rule. Phones show only the short note; without it their header is the title alone.
// Over the title runs its measurement, a margin note the scroll draws both ways (States S2): the title itself is there
// at once.
import { computed, ref } from 'vue'
import { useColumns } from '../composables/columns'
import { useContent, useSection } from '../composables/content'
import type { SectionId } from '../data/content'
import { labelWidth } from '../lib/grid'
import DisplayLines from './DisplayLines.vue'

const props = defineProps<{ id: SectionId; title: string; note?: string; shortNote?: string }>()
const { number } = useSection(props.id)
const { ui } = useContent()
const heading = ref<HTMLElement>()
const covered = useColumns(heading, 9)
/** From the title's end to its measurement, and from there to the note */
const GAP = 8
const size = computed(() => {
	if (!covered.value) return
	const { columns, room } = covered.value
	const text = `${columns} ${ui.columns(columns)}`
	return { text, inside: labelWidth(text) + 2 * GAP > room }
})
</script>

<template>
	<section :id="id" class="wrap section">
		<header class="grid12 sh">
			<div class="sh__head">
				<h2 ref="heading" class="sh__title display" data-redline><DisplayLines :text="`${number} / ${title}`" /></h2>
				<div v-if="size" class="sh__size margin-note hide-m no-print" :class="{ 'is-inside': size.inside }" aria-hidden="true">
					<span class="sh__line"><i /></span>
					<b>{{ size.text }}</b>
				</div>
			</div>
			<p v-if="note" class="sh__note hide-m">{{ note }}</p>
			<p v-if="shortNote" class="sh__note only-m">{{ shortNote }}</p>
		</header>
		<slot />
	</section>
</template>

<style scoped>
.sh { align-items: start; row-gap: 10px; padding-top: var(--space-16); border-top: var(--rule) solid var(--ink); }
/* As wide as the title: its measurement runs over it */
.sh__head { grid-column: 1 / 9; justify-self: start; position: relative; view-timeline: --title; }
.sh__title { font: var(--t-section); }
/* A dimension line in the 16 px between the rule and the title: a tick where the title starts, and the line pulled out
   to its other tick */
.sh__size { position: absolute; left: 0; right: 0; top: -12px; height: 9px; pointer-events: none; }
.sh__line { position: absolute; inset: 0; border-left: 1px solid var(--red); overflow: clip; }
.sh__line i { position: absolute; inset: 0; border-right: 1px solid var(--red); background: linear-gradient(var(--red), var(--red)) center / 100% 1px no-repeat; }
.sh__size b { position: absolute; left: calc(100% + 8px); top: 50%; transform: translateY(-50%); font: var(--t-label-strong); white-space: nowrap; }
/* With no room for it before the note, it stands on the line, as the TV's does */
.sh__size.is-inside b { left: 50%; translate: -50%; padding: 0 var(--space-8); background: var(--paper); }
/* Where the scroll can't draw it, and with reduced motion, it is simply there */
@supports (animation-timeline: view()) {
	@media (prefers-reduced-motion: no-preference) {
		.sh__line i { animation: pull linear both; animation-timeline: --title; animation-range: entry 100% cover 40%; }
		.sh__size b { animation: tell linear both; animation-timeline: --title; animation-range: cover 35% cover 40%; }
	}
}
@keyframes pull { from { transform: translateX(-100%); } }
@keyframes tell { from { opacity: 0; } }
/* Pointed at, the title shows its full measurements instead (Redlines) */
@media (hover: hover) {
	.sh__head:has(.sh__title:hover) .sh__size { visibility: hidden; }
}
.sh__note { grid-column: 9 / -1; font: var(--t-text); color: var(--ink-85); }
@media (max-width: 1023px) {
	.sh { padding-top: var(--space-8); }
	.sh__title { font: var(--t-m-section); }
	.sh__head, .sh__note { grid-column: 1 / -1; }
}
</style>
