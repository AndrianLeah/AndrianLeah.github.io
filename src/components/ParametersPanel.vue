<script setup lang="ts">
import { computed } from 'vue'
import { useContent } from '../composables/content'
import { ACCENTS, currentTheme, params, RADII, THEMES } from '../composables/params'

const { params: t } = useContent()

interface Option { text: string; on: boolean; pick: () => void }

/** On or off, for a parameter that is only that */
const onOff = (key: 'grid' | 'notes'): Option[] => [
	{ text: t.on, on: params[key], pick: () => { params[key] = true } },
	{ text: t.off, on: !params[key], pick: () => { params[key] = false } },
]
/** The rows of words, under the accent's swatches */
const rows = computed<{ label: string; name: string; options: Option[] }[]>(() => [
	{ label: t.radius, name: t.radiusLabel, options: RADII.map((radius) => ({ text: radius, on: params.radius === radius, pick: () => { params.radius = radius } })) },
	{ label: t.grid, name: t.gridLabel, options: onOff('grid') },
	{ label: t.notes, name: t.notesLabel, options: onOff('notes') },
	{ label: t.theme, name: t.themeLabel, options: THEMES.map((theme) => ({ text: t.themes[theme], on: currentTheme() === theme, pick: () => { params.theme = theme } })) },
])
/** The chosen value in brackets, the others padded to the same width: "[0]  2   8   16" */
const mark = ({ text, on }: Option) => (on ? `[${text}]` : ` ${text} `)
</script>

<template>
	<section class="params" :aria-label="t.label">
		<!-- On phones the sheet it opens in has its own head -->
		<header class="params__head hide-m"><span>{{ t.title }}</span><span class="params__live">{{ t.live }}</span></header>

		<div class="params__row" role="group" :aria-label="t.accentLabel">
			<span>{{ t.accent }}</span>
			<div class="params__swatches">
				<button
					v-for="accent in ACCENTS" :key="accent" type="button" class="swatch" :class="`swatch--${accent}`"
					:aria-label="t.accents[accent]" :aria-pressed="params.accent === accent" @click="params.accent = accent"
				/>
			</div>
		</div>

		<div v-for="row in rows" :key="row.name" class="params__row" role="group" :aria-label="row.name">
			<span>{{ row.label }}</span>
			<div class="params__options">
				<button v-for="option in row.options" :key="option.text" type="button" :aria-pressed="option.on" @click="option.pick()">{{ mark(option) }}</button>
			</div>
		</div>
	</section>
</template>

<style scoped>
/* Parameters panel component: 432 × 247, a 34 px head and rows of 12/14 padding */
.params { border: var(--border) solid var(--edge); border-radius: var(--radius); background: var(--paper); overflow: hidden; }
.params__head {
	display: flex; justify-content: space-between; align-items: center; padding: 10px 14px;
	background: var(--ink); color: var(--paper); font: var(--t-label-strong); letter-spacing: var(--track-label);
}
.params__live { font-weight: 400; }
.params__row {
	display: flex; justify-content: space-between; align-items: center; gap: var(--space-16);
	padding: 12px 14px; border-bottom: 1px solid var(--hair);
	font: var(--t-label); letter-spacing: var(--track-label);
}
.params__row:last-child { border-bottom: 0; }
.params__swatches { display: flex; gap: 6px; }
/* A colour is all it is: Windows' contrast themes leave it alone */
.swatch { width: 22px; height: 22px; border-radius: calc(var(--radius) / 2); forced-color-adjust: none; }
.swatch[aria-pressed='true'] { box-shadow: inset 0 0 0 2px var(--ink), inset 0 0 0 3px var(--paper); }
/* Each accent as the theme on screen has it (States S13) */
.swatch--blue { background: var(--blue); }
.swatch--red { background: var(--signal); }
.swatch--lime { background: var(--lime); }
.swatch--ink { background: var(--ink); }
.params__options { display: flex; gap: 1ch; font: var(--t-ui-strong); }
.params__options button { font: inherit; white-space: pre; }
@media (hover: hover) {
	.params__options button:hover { text-decoration: underline; text-underline-offset: 3px; }
}

/* In the phone's sheet, for a thumb: rows of 60 px, and every value at least 44 by 44 with no gaps between them. The four
   radii are as wide as the swatches above them, whichever is chosen */
@media (max-width: 1023px) {
	.params { padding-bottom: var(--space-24); border: 0; border-radius: 0; }
	.params__row { height: 60px; margin: 0 var(--margin); padding: 0; border: 0; box-shadow: inset 0 -1px var(--hair); font: var(--t-ui); letter-spacing: normal; }
	.params__row:last-child { box-shadow: none; }
	.params__swatches, .params__options { gap: 0; }
	.swatch { width: 44px; height: 44px; }
	.swatch[aria-pressed='true'] { box-shadow: inset 0 0 0 3px var(--ink), inset 0 0 0 5px var(--paper); }
	.params__options button { min-width: 44px; height: 44px; padding: 0 6px; border-radius: calc(var(--radius) / 2); outline-offset: -4px; }
	.params__options button[aria-pressed='true'] { background: var(--ink); color: var(--paper); --focus: var(--paper); }
}
</style>
