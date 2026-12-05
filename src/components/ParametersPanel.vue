<script setup lang="ts">
import { ACCENTS, RADII, params, type Theme } from '../composables/params'

defineProps<{ closable?: boolean }>()
defineEmits<{ close: [] }>()
const themes: Theme[] = ['light', 'dark']
</script>

<template>
	<section class="params" aria-label="Parameters: the page's design tokens">
		<header class="params__head">
			<span>PARAMETERS</span>
			<button v-if="closable" type="button" @click="$emit('close')">CLOSE ✕</button>
			<span v-else class="params__live">TOKENS · LIVE</span>
		</header>

		<div class="params__row" role="group" aria-label="Accent">
			<span>ACCENT</span>
			<div class="params__swatches">
				<button
					v-for="a in ACCENTS" :key="a.id" type="button" class="swatch"
					:style="{ background: a.swatch }" :aria-label="a.label" :aria-pressed="params.accent === a.id"
					@click="params.accent = a.id"
				/>
			</div>
		</div>

		<div class="params__row" role="group" aria-label="Corner radius">
			<span>RADIUS</span>
			<div class="params__options">
				<button v-for="r in RADII" :key="r" type="button" :aria-pressed="params.radius === r" @click="params.radius = r">{{ r }}</button>
			</div>
		</div>

		<div class="params__row" role="group" aria-label="Grid overlay">
			<span>GRID OVERLAY</span>
			<div class="params__options">
				<button type="button" :aria-pressed="params.grid" @click="params.grid = true">ON</button>
				<button type="button" :aria-pressed="!params.grid" @click="params.grid = false">OFF</button>
			</div>
		</div>

		<div class="params__row" role="group" aria-label="Margin notes">
			<span>MARGIN NOTES</span>
			<div class="params__options">
				<button type="button" :aria-pressed="params.notes" @click="params.notes = true">ON</button>
				<button type="button" :aria-pressed="!params.notes" @click="params.notes = false">OFF</button>
			</div>
		</div>

		<div class="params__row" role="group" aria-label="Theme">
			<span>THEME</span>
			<div class="params__options">
				<button v-for="t in themes" :key="t" type="button" :aria-pressed="params.theme === t" @click="params.theme = t">{{ t.toUpperCase() }}</button>
			</div>
		</div>
	</section>
</template>

<style scoped>
.params { border: 1.5px solid var(--ink); border-radius: var(--radius); background: var(--paper); overflow: hidden; }
.params__head {
	display: flex; justify-content: space-between; align-items: center; padding: 10px 14px;
	background: var(--ink); color: var(--paper); font: 600 11px var(--mono); letter-spacing: 0.08em;
}
.params__head button { font: 400 11px var(--mono); }
.params__live { font-weight: 400; opacity: 0.7; letter-spacing: 0; }
.params__row {
	display: flex; justify-content: space-between; align-items: center; gap: 16px;
	padding: 10px 14px; border-bottom: 1px solid var(--hair);
	font: 400 11px var(--mono); letter-spacing: 0.08em;
}
.params__row:last-child { border-bottom: 0; }
.params__swatches { display: flex; gap: 6px; }
.swatch { width: 22px; height: 22px; border-radius: calc(var(--radius) / 2); border: 1px solid var(--hair); }
.swatch[aria-pressed='true'] { outline: 2px solid var(--ink); outline-offset: 2px; }
.params__options { display: flex; gap: 4px; }
.params__options button {
	min-width: 32px; padding: 4px 8px; font: 600 12px var(--mono); letter-spacing: 0;
	border: 1px solid transparent; border-radius: calc(var(--radius) / 2); color: var(--muted);
}
.params__options button:hover { color: var(--ink); border-color: var(--hair); }
.params__options button[aria-pressed='true'] { color: var(--ink); border-color: var(--ink); }

@media (max-width: 1023px) {
	.params { border: 0; border-radius: 0; }
	.params__row { padding: 14px 20px; font-size: 12px; }
	.swatch { width: 28px; height: 28px; }
	.params__options button { padding: 6px 10px; font-size: 13px; }
}
</style>
