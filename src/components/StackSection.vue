<script setup lang="ts">
import { ref } from 'vue'
import { STACK, STACK_SHORT } from '../data/content'
import SectionHeader from './SectionHeader.vue'

const active = ref<string | null>(null)
</script>

<template>
	<section id="stack" class="wrap section">
		<SectionHeader num="04" title="Stack" note="What I build with. Point at a technology, or tab to it, to see where I used it." />
		<!-- Phones: three groups as plain text -->
		<div class="list only-m">
			<p v-for="[group, items] in STACK_SHORT" :key="group">{{ group }}<br />{{ items }}</p>
		</div>
		<dl class="rows hide-m">
			<div v-for="row in STACK" :key="row.group" class="row">
				<dt class="label">{{ row.group }}</dt>
				<dd>
					<ul class="chips">
						<li v-for="[name] in row.items" :key="name">
							<button
								type="button" class="chip" :aria-describedby="active === name ? 'stack-tip' : undefined"
								@mouseenter="active = name" @mouseleave="active = null" @focus="active = name" @blur="active = null"
							>{{ name }}</button>
						</li>
						<li v-if="row.items.some(([n]) => n === active)" id="stack-tip" role="tooltip" class="tip">
							← {{ active?.toUpperCase() }}: {{ row.items.find(([n]) => n === active)?.[1].toUpperCase() }}
						</li>
					</ul>
				</dd>
			</div>
		</dl>
	</section>
</template>

<style scoped>
.section { padding-top: var(--section-gap); }
.rows { margin: var(--space-32) 0 0; }
.row { display: grid; grid-template-columns: 204px 1fr; gap: var(--space-24); align-items: center; padding: 14px 0; border-bottom: 1px solid var(--hair); }
.row dd { margin: 0; }
.chips { display: flex; flex-wrap: wrap; gap: var(--space-8); align-items: center; }
/* Chip component: 6/10 padding inside a 1 px border, Mono/Chip 12; the hover keeps the border */
.chip { padding: 6px 10px; font: var(--t-chip); border: 1px solid var(--ink); border-radius: var(--radius); transition: background-color 120ms, color 120ms; }
.chip:hover, .chip:focus-visible { background: var(--ink); color: var(--paper); }
.tip { padding: 6px 10px; font: var(--t-label-strong); letter-spacing: var(--track-label); background: var(--accent); color: var(--on-accent); border-radius: var(--radius); }
/* Mobile · Light: Mobile/List 12/19, an empty line between the groups */
@media (max-width: 1023px) {
	.list { display: flex; flex-direction: column; gap: 19px; margin-top: var(--space-16); font: var(--t-m-list); }
}
</style>
