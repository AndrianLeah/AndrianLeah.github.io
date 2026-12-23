<script setup lang="ts">
import { computed, ref } from 'vue'
import { useContent } from '../composables/content'
import { currentSection } from '../composables/sections'
import BottomSheet from './BottomSheet.vue'
import LanguageSwitch from './LanguageSwitch.vue'
import ParametersPanel from './ParametersPanel.vue'

const { ui, nav, sections } = useContent()

// § is the section's own number, as its heading shows it (the intro is 00); P. counts the pages from 1.
// Three parts, so narrow desktops can leave the name out ("§ 03 · P. 4/7"); the nav already marks the section
const counters = sections.map(({ number, label }, i) => ({ head: `§ ${number} `, name: `${label} `, tail: `· P. ${i + 1}/${sections.length}` }))
const counter = computed(() => counters[sections.findIndex((s) => s.id === currentSection.value)])
// The counter keeps the width of its longest value (Geist Mono: one ch a character), so the nav, placed by the
// space left between the bar's groups, stays put as you scroll
const counterCh = Math.max(...counters.map(({ head, name, tail }) => (head + name + tail).length))

const menu = ref<InstanceType<typeof BottomSheet>>()
const parameters = ref<InstanceType<typeof BottomSheet>>()
</script>

<template>
	<header class="bar no-print">
		<div class="wrap bar__in">
			<a class="bar__brand" href="#top"><b>AL—001</b><span class="hide-m">ANDRIAN LEAH</span></a>
			<nav class="bar__nav hide-m" :aria-label="ui.sectionsLabel">
				<a v-for="link in nav" :key="link.id" :href="`#${link.id}`" :aria-current="currentSection === link.id ? 'location' : undefined">{{ link.label }} ↘</a>
			</nav>
			<div class="bar__right">
				<span v-if="counter" class="bar__counter hide-m" aria-live="off" :style="{ '--counter-ch': counterCh }">{{ counter.head }}<span class="bar__counter-name">{{ counter.name }}</span>{{ counter.tail }}</span>
				<LanguageSwitch />
				<a class="bar__badge" href="#contact"><span class="bar__square" aria-hidden="true">{{ '■ ' }}</span>{{ ui.available }}</a>
				<button class="bar__params only-m" type="button" :aria-label="ui.parameters" :title="ui.parameters" @click="parameters?.open()">⌘</button>
				<button class="bar__menu only-m" type="button" @click="menu?.open()">{{ ui.menu }}</button>
			</div>
		</div>
	</header>

	<BottomSheet ref="menu" :label="ui.sectionsLabel">
		<nav class="menu">
			<a v-for="section in sections" :key="section.id" :href="`#${section.id}`" :aria-current="currentSection === section.id ? 'location' : undefined">
				<span class="label">{{ section.number }}</span>{{ section.label }}
			</a>
		</nav>
	</BottomSheet>

	<BottomSheet ref="parameters" :label="ui.parameters"><ParametersPanel /></BottomSheet>
</template>

<style scoped>
.bar {
	position: sticky; top: 0; z-index: 20;
	background: var(--paper);
	/* The rule sits inside the 56 px bar, as in the Top bar component */
	box-shadow: inset 0 calc(var(--border) * -1) 0 var(--ink);
}
.bar__in { height: 56px; display: flex; align-items: center; justify-content: space-between; gap: 24px; white-space: nowrap; }
.bar__brand { display: flex; gap: 3ch; font: var(--t-ui-strong); text-decoration: none; }
.bar__brand b { font-weight: 600; }
.bar__nav { display: flex; gap: 32px; }
.bar__nav a { font: var(--t-ui); text-decoration: none; }
.bar__nav a[aria-current] { color: var(--accent-text); font-weight: 600; }
.bar__right { display: flex; align-items: center; gap: 16px; }
.bar__counter { min-width: calc(var(--counter-ch) * 1ch); text-align: right; font: var(--t-ui); color: var(--muted); font-variant-numeric: tabular-nums; }
/* Narrow desktops (S8 in the mockup): without the name, so the bar keeps one line in both languages. The short
   form has the same length in every section, so it needs no fixed width */
@media (min-width: 1024px) and (max-width: 1199px) {
	.bar__counter { min-width: 0; }
	.bar__counter-name { display: none; }
}
.bar__badge {
	padding: 6px 12px; font: var(--t-ui-strong); text-decoration: none;
	background: var(--accent); color: var(--on-accent); border-radius: var(--radius);
	transition: background-color 120ms, color 120ms;
}
@media (hover: hover) {
	.bar__nav a:hover { text-decoration: underline; text-underline-offset: 4px; }
	.bar__badge:hover { background: var(--ink); color: var(--paper); }
}
/* Parameters on phones: in the bar, so nothing floats over the content */
.bar__params { font: 400 15px/1 var(--mono); }
.bar__menu { padding: 6px 0; font: var(--t-ui-strong); }

/* The phone's menu: each number level with its name, and the section you are in filled, as the open chapter in 02 is.
   The rows answer from edge to edge, their hairlines and the keyboard's ring stay inside */
.menu a {
	position: relative; display: flex; align-items: center; gap: var(--space-16); height: 60px; padding: 0 var(--margin);
	font: var(--t-title); text-decoration: none; outline-offset: -4px;
}
.menu a::after { content: ''; position: absolute; inset: auto var(--margin) 0; height: 1px; background: var(--hair); }
.menu a[aria-current] { background: var(--accent); color: var(--on-accent); --focus: var(--on-accent); }
.menu a[aria-current]::after { display: none; }
.menu a[aria-current] .label { color: inherit; opacity: var(--soft); }
/* Windows' contrast themes drop fills: this one stays, in the theme's own colours */
@media (forced-colors: active) {
	.menu a[aria-current] { forced-color-adjust: none; background: Highlight; color: HighlightText; }
}
/* With the ink accent the first row would be one with the head */
[data-accent='ink'] .menu a[aria-current]:first-child { box-shadow: inset 0 1px var(--paper); }

@media (max-width: 1023px) {
	/* Mobile top bar: 52 px, a smaller badge, ⌘ and MENU 10 px apart */
	.bar__in { height: 52px; gap: 12px; }
	.bar__right { gap: 10px; }
	.bar__badge { padding: 6px 10px; font: var(--t-label-strong); letter-spacing: var(--track-label); }
	/* The ⌘ is drawn as text, with a 32 px tap area around it */
	.bar__params { padding: 6px 8px; margin: -6px -8px; }
	/* Tap areas 44 px tall, the look unchanged; the brand and the badge also take half the 10 px gap on each side
	   (the ⌘ already reaches 8 px out through its padding, so it and MENU keep their width) */
	.bar__brand, .bar__badge, .bar__params, .bar__menu { position: relative; }
	.bar__brand::after, .bar__badge::after, .bar__params::after, .bar__menu::after {
		content: ''; position: absolute; left: -5px; right: -5px; top: 50%; height: 44px; transform: translateY(-50%);
	}
	.bar__params::after, .bar__menu::after { left: 0; right: 0; }
}
/* The smallest phones (320 px): the badge gives up its square and some padding, so the bar keeps one line */
@media (max-width: 359px) {
	.bar__right { gap: 8px; }
	.bar__square { display: none; }
	.bar__badge { padding-inline: 8px; }
}
</style>
