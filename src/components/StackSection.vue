<script setup lang="ts">
import { reactive } from 'vue'
import { useContent } from '../composables/content'
import SectionBlock from './SectionBlock.vue'

const { stack } = useContent()

/** The technology each group talks about: its first, then the last one pointed at or reached with Tab */
const on = reactive(stack.groups.map(() => 0))
</script>

<template>
	<SectionBlock id="stack" :title="stack.title" :note="stack.note">
		<!-- Phones: fewer groups, and nothing to press -->
		<dl class="rows only-m">
			<div v-for="group in stack.phone" :key="group.id" class="grid12 row">
				<dt class="label">{{ group.label }}</dt>
				<dd>
					<ul class="chips">
						<li v-for="name in group.items" :key="name" class="chip">{{ name }}</li>
					</ul>
				</dd>
			</div>
		</dl>
		<dl class="rows hide-m">
			<div v-for="(group, g) in stack.groups" :key="group.id" class="grid12 row">
				<dt class="label">{{ group.label }}</dt>
				<dd>
					<ul class="chips">
						<li v-for="(item, i) in group.items" :key="item.name">
							<button type="button" class="chip" :class="{ 'is-on': on[g] === i }" :aria-describedby="`use-${group.id}-${i}`" @mouseenter="on[g] = i" @focus="on[g] = i">{{ item.name }}</button>
						</li>
					</ul>
				</dd>
				<!-- Every use of the group is in the same cell, so the row is as tall as the longest and never moves -->
				<dd class="uses">
					<p v-for="(item, i) in group.items" :key="item.name" class="label use" :class="{ 'is-on': on[g] === i }"><b>{{ item.name }}</b><span :id="`use-${group.id}-${i}`">{{ item.where }}</span></p>
				</dd>
			</div>
		</dl>
	</SectionBlock>
</template>

<style scoped>
/* The group on columns 1 and 2, its technologies up to 8, where I used the one that is on under the section's note */
.rows { margin: var(--space-32) 0 0; }
.row { align-items: center; padding: 14px 0; border-bottom: 1px solid var(--hair); }
.row dt { grid-column: 1 / 3; }
.row dd { grid-column: 3 / 9; margin: 0; }
.row .uses { grid-column: 9 / -1; display: grid; }
.chips { display: flex; flex-wrap: wrap; gap: var(--space-8); }
/* Chip component: 6/10 padding inside a 1 px border */
.chip { padding: 6px 10px; font: var(--t-ui); white-space: nowrap; background: var(--tile-paper); border: 1px solid var(--edge); border-radius: var(--radius); transition: background-color 120ms, color 120ms; }
.chip.is-on { background: var(--ink); border-color: var(--ink); color: var(--paper); }
.use { grid-area: 1 / 1; line-height: 17px; text-wrap: pretty; visibility: hidden; }
.use.is-on { visibility: visible; }
.use b { display: block; font-weight: 600; color: var(--ink); }
.row:has(.chip:focus-visible) .use b { color: var(--accent-text); }
@media (hover: hover) {
	.row:has(.chip:hover) .use b { color: var(--accent-text); }
}
@media (max-width: 1023px) {
	.rows { margin-top: var(--space-16); }
	.row { align-items: start; }
	.row dt { grid-column: 1; }
	.row dd { grid-column: 2 / -1; }
}
</style>
