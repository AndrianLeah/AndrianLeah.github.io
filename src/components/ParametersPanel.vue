<script setup lang="ts">
import { ACCENTS, RADII, params, type Theme } from '../composables/params'
import { PARAMS_TEXT as P, UI } from '../data/content'

defineProps<{ closable?: boolean }>()
defineEmits<{ close: [] }>()
const themes: Theme[] = ['light', 'dark']
/** The chosen value in brackets, the others padded to the same width: "[0]  2   8   16" */
const mark = (v: string, on: boolean) => (on ? `[${v}]` : ` ${v} `)
</script>

<template>
	<section class="params" :aria-label="P.label">
		<header class="params__head">
			<span>{{ P.title }}</span>
			<button v-if="closable" type="button" @click="$emit('close')">{{ UI.close }}</button>
			<span v-else class="params__live">{{ P.live }}</span>
		</header>

		<div class="params__row" role="group" :aria-label="P.accentLabel">
			<span>{{ P.accent }}</span>
			<div class="params__swatches">
				<button
					v-for="a in ACCENTS" :key="a.id" type="button" class="swatch"
					:style="{ background: a.swatch }" :aria-label="P.accents[a.id]" :aria-pressed="params.accent === a.id"
					@click="params.accent = a.id"
				/>
			</div>
		</div>

		<div class="params__row" role="group" :aria-label="P.radiusLabel">
			<span>{{ P.radius }}</span>
			<div class="params__options">
				<button v-for="r in RADII" :key="r" type="button" :aria-pressed="params.radius === r" @click="params.radius = r">{{ mark(r, params.radius === r) }}</button>
			</div>
		</div>

		<div class="params__row" role="group" :aria-label="P.gridLabel">
			<span>{{ P.grid }}</span>
			<div class="params__options">
				<button type="button" :aria-pressed="params.grid" @click="params.grid = true">{{ mark(P.on, params.grid) }}</button>
				<button type="button" :aria-pressed="!params.grid" @click="params.grid = false">{{ mark(P.off, !params.grid) }}</button>
			</div>
		</div>

		<div class="params__row" role="group" :aria-label="P.notesLabel">
			<span>{{ P.notes }}</span>
			<div class="params__options">
				<button type="button" :aria-pressed="params.notes" @click="params.notes = true">{{ mark(P.on, params.notes) }}</button>
				<button type="button" :aria-pressed="!params.notes" @click="params.notes = false">{{ mark(P.off, !params.notes) }}</button>
			</div>
		</div>

		<div class="params__row" role="group" :aria-label="P.themeLabel">
			<span>{{ P.theme }}</span>
			<div class="params__options">
				<button v-for="t in themes" :key="t" type="button" :aria-pressed="params.theme === t" @click="params.theme = t">{{ mark(P.themes[t], params.theme === t) }}</button>
			</div>
		</div>
	</section>
</template>

<style scoped>
/* Parameters panel component: 432 × 247, a 34 px head and rows of 12/14 padding */
.params { border: var(--border) solid var(--ink); border-radius: var(--radius); background: var(--paper); overflow: hidden; }
.params__head {
	display: flex; justify-content: space-between; align-items: center; padding: 10px 14px;
	background: var(--ink); color: var(--paper); font: var(--t-label-strong); letter-spacing: var(--track-label);
	--focus: var(--paper);
}
.params__head button { font: var(--t-label); letter-spacing: var(--track-label); }
.params__live { font-weight: 400; }
.params__row {
	display: flex; justify-content: space-between; align-items: center; gap: var(--space-16);
	padding: 12px 14px; border-bottom: 1px solid var(--hair);
	font: var(--t-label); letter-spacing: var(--track-label);
}
.params__row:last-child { border-bottom: 0; }
.params__swatches { display: flex; gap: 6px; }
.swatch { width: 22px; height: 22px; border-radius: calc(var(--radius) / 2); }
.swatch[aria-pressed='true'] { box-shadow: inset 0 0 0 2px var(--ink), inset 0 0 0 3px var(--paper); }
.params__options { display: flex; gap: 1ch; font: var(--t-button); }
.params__options button { font: inherit; white-space: pre; }
.params__options button:hover { text-decoration: underline; text-underline-offset: 3px; }

@media (max-width: 1023px) {
	.params { border: 0; border-radius: 0; }
}
</style>
