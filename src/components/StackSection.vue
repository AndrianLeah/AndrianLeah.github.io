<script setup lang="ts">
import { ref } from 'vue'
import { STACK } from '../data/content'
import SectionHeader from './SectionHeader.vue'

const active = ref<string | null>(null)
</script>

<template>
	<section id="stack" class="wrap section">
		<SectionHeader num="04" title="Stack" note="What I build with. Point at a technology, or tab to it, to see where I used it." />
		<dl class="rows">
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
.rows { margin: 28px 0 0; }
.row { display: grid; grid-template-columns: 204px 1fr; gap: 24px; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--hair); }
.row dd { margin: 0; }
.chips { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.chip { padding: 6px 10px; font: 400 12px var(--mono); border: 1px solid var(--ink); border-radius: var(--radius); transition: background-color 120ms, color 120ms; }
.chip:hover, .chip:focus-visible { background: var(--ink); color: var(--paper); }
.tip { padding: 6px 10px; font: 600 11px var(--mono); background: var(--accent); color: var(--on-accent); border-radius: var(--radius); }
@media (max-width: 1023px) {
	.row { grid-template-columns: 1fr; gap: 8px; }
	.tip { flex-basis: 100%; }
}
</style>
