<script setup lang="ts">
import { computed, ref } from 'vue'
import { NAV, SECTIONS } from '../data/content'
import { currentSection } from '../composables/motion'
import ParametersPanel from './ParametersPanel.vue'

const counter = computed(() => {
	const i = currentSection.value
	return `§ ${String(i + 1).padStart(2, '0')} ${SECTIONS[i].label} · P. ${i + 1}/${SECTIONS.length}`
})
const activeId = computed(() => SECTIONS[currentSection.value].id)

const menu = ref<HTMLDialogElement>()
const sheet = ref<HTMLDialogElement>()
const closeOnBackdrop = (e: MouseEvent, d?: HTMLDialogElement) => { if (e.target === d) d?.close() }
</script>

<template>
	<header class="bar no-print">
		<div class="wrap bar__in">
			<a class="bar__brand" href="#top"><b>AL—001</b><span class="hide-m">ANDRIAN LEAH</span></a>
			<nav class="bar__nav hide-m" aria-label="Sections">
				<a v-for="n in NAV" :key="n.id" :href="`#${n.id}`" :aria-current="activeId === n.id ? 'location' : undefined">{{ n.label }} ↘</a>
			</nav>
			<div class="bar__right">
				<span class="bar__counter hide-m" aria-live="off">{{ counter }}</span>
				<a class="bar__badge" href="#contact">■ AVAILABLE</a>
				<button class="bar__params show-m" type="button" aria-label="Parameters" title="Parameters" @click="sheet?.showModal()">⌘</button>
				<button class="bar__menu show-m" type="button" @click="menu?.showModal()">MENU</button>
			</div>
		</div>
	</header>

	<dialog ref="menu" class="sheet" aria-label="Sections" @click="closeOnBackdrop($event, menu)">
		<div class="sheet__head"><span>SECTIONS</span><button type="button" @click="menu?.close()">CLOSE ✕</button></div>
		<nav class="sheet__nav">
			<a v-for="(s, i) in SECTIONS" :key="s.id" :href="`#${s.id}`" @click="menu?.close()">
				<span class="label">{{ String(i + 1).padStart(2, '0') }}</span>{{ s.label }}
			</a>
		</nav>
	</dialog>

	<dialog ref="sheet" class="sheet" aria-label="Parameters" @click="closeOnBackdrop($event, sheet)">
		<div class="sheet__handle" aria-hidden="true"></div>
		<ParametersPanel @close="sheet?.close()" closable />
	</dialog>
</template>

<style scoped>
.bar {
	position: sticky; top: 0; z-index: 20;
	background: var(--paper);
	/* The 1.5 px rule sits inside the 56 px bar, as in the Top bar component */
	box-shadow: inset 0 calc(var(--border) * -1) 0 var(--ink);
}
.bar__in { height: 56px; display: flex; align-items: center; justify-content: space-between; gap: 24px; }
.bar__brand { display: flex; gap: 3ch; font: var(--t-ui-strong); text-decoration: none; }
.bar__brand b { font-weight: 600; }
.bar__nav { display: flex; gap: 32px; }
.bar__nav a { font: var(--t-ui); text-decoration: none; }
.bar__nav a:hover { text-decoration: underline; text-underline-offset: 4px; }
.bar__nav a[aria-current] { color: var(--accent-text); font-weight: 600; }
.bar__right { display: flex; align-items: center; gap: 16px; }
.bar__counter { font: var(--t-ui); color: var(--muted); font-variant-numeric: tabular-nums; }
.bar__badge {
	padding: 6px 12px; font: var(--t-button); text-decoration: none;
	background: var(--accent); color: var(--on-accent); border-radius: var(--radius);
}
.bar__menu { font: 600 12px var(--mono); padding: 6px 0; }
/* Parameters on phones: in the bar, so nothing floats over the content */
.bar__params { min-width: 32px; height: 32px; align-items: center; justify-content: center; font: 400 15px/1 var(--mono); }

.sheet {
	margin: auto 0 0; width: 100%; max-width: none; padding: 10px 0 24px;
	border: 0; border-top: 1.5px solid var(--ink);
	background: var(--paper); color: var(--ink);
}
.sheet::backdrop { background: color-mix(in srgb, var(--ink) 40%, transparent); }
.sheet__handle { width: 40px; height: 4px; margin: 0 auto 10px; background: var(--ink); }
.sheet__head { display: flex; justify-content: space-between; padding: 10px 20px; background: var(--ink); color: var(--paper); font: 600 11px var(--mono); letter-spacing: 0.08em; }
.sheet__head button { font: 400 11px var(--mono); }
.sheet__nav a { display: flex; gap: 16px; align-items: baseline; padding: 14px 20px; border-bottom: 1px solid var(--hair); font: 900 34px/1 var(--display); text-decoration: none; }

.show-m { display: none; }
@media (max-width: 1023px) {
	.hide-m { display: none; }
	.show-m { display: inline-flex; }
	/* Mobile top bar: 52 px, a smaller badge, ⌘ and MENU 10 px apart */
	.bar__in { height: 52px; }
	.bar__right { gap: 10px; }
	.bar__badge { padding: 6px 10px; font: var(--t-label-strong); letter-spacing: var(--track-label); }
	/* The ⌘ is drawn as text, with a 32 px tap area around it */
	.bar__params { min-width: 0; height: auto; padding: 6px 8px; margin: -6px -8px; }
	.bar__menu { font: var(--t-button); }
}
</style>
