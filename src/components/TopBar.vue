<script setup lang="ts">
import { computed, ref } from 'vue'
import { LANG, LANGS, NAV, SECTIONS, UI } from '../data/content'
import { currentSection } from '../composables/motion'
import ParametersPanel from './ParametersPanel.vue'

// § is the section's own number, as its heading shows it (the intro is 00); P. counts the pages from 1.
// Three parts, so narrow desktops can leave the name out ("§ 03 · P. 4/7"); the nav already marks the section
const num = (i: number) => String(i).padStart(2, '0')
const parts = (i: number) => ({ head: `§ ${num(i)} `, name: `${SECTIONS[i].label} `, tail: `· P. ${i + 1}/${SECTIONS.length}` })
const counter = computed(() => parts(currentSection.value))
// The counter keeps the width of its longest value (Geist Mono: one ch a character), so the nav, placed by the
// space left between the bar's groups, stays put as you scroll
const counterCh = Math.max(...SECTIONS.map((_, i) => Object.values(parts(i)).join('').length))
const activeId = computed(() => SECTIONS[currentSection.value].id)

const menu = ref<HTMLDialogElement>()
const sheet = ref<HTMLDialogElement>()
const closeOnBackdrop = (e: MouseEvent, d?: HTMLDialogElement) => { if (e.target === d) d?.close() }

// The other language opens on the section you are reading (both pages share the section ids), and the choice
// is remembered: / then opens it, whatever the browser's language (see the script in index.html)
function switchTo(e: MouseEvent, lang: string, href: string) {
	try { localStorage.setItem('al-lang', lang) } catch {}
	const id = SECTIONS[currentSection.value].id
	if (id === 'top') return
	e.preventDefault()
	location.href = `${href}#${id}`
}
</script>

<template>
	<header class="bar no-print">
		<div class="wrap bar__in">
			<a class="bar__brand" href="#top"><b>AL—001</b><span class="hide-m">ANDRIAN LEAH</span></a>
			<nav class="bar__nav hide-m" :aria-label="UI.sectionsLabel">
				<a v-for="n in NAV" :key="n.id" :href="`#${n.id}`" :aria-current="activeId === n.id ? 'location' : undefined">{{ n.label }} ↘</a>
			</nav>
			<div class="bar__right">
				<span class="bar__counter hide-m" aria-live="off" :style="{ '--counter-ch': counterCh }">{{ counter.head }}<span class="bar__counter-name">{{ counter.name }}</span>{{ counter.tail }}</span>
				<!-- Language: the chosen one in brackets, as the parameters panel marks its values -->
				<nav class="bar__lang" :aria-label="UI.language">
					<template v-for="l in LANGS" :key="l.lang">
						<span v-if="l.lang === LANG" aria-current="page">[{{ l.label }}]</span>
						<a v-else :href="l.href" :hreflang="l.lang" :lang="l.lang" @click="switchTo($event, l.lang, l.href)">{{ l.label }}</a>
					</template>
				</nav>
				<a class="bar__badge" href="#contact">{{ UI.available }}</a>
				<button class="bar__params show-m" type="button" :aria-label="UI.parameters" :title="UI.parameters" @click="sheet?.showModal()">⌘</button>
				<button class="bar__menu show-m" type="button" @click="menu?.showModal()">{{ UI.menu }}</button>
			</div>
		</div>
	</header>

	<dialog ref="menu" class="sheet" :aria-label="UI.sectionsLabel" @click="closeOnBackdrop($event, menu)">
		<div class="sheet__head"><span>{{ UI.sheetSections }}</span><button type="button" @click="menu?.close()">{{ UI.close }}</button></div>
		<nav class="sheet__nav">
			<a v-for="(s, i) in SECTIONS" :key="s.id" :href="`#${s.id}`" @click="menu?.close()">
				<span class="label">{{ num(i) }}</span>{{ s.label }}
			</a>
		</nav>
	</dialog>

	<dialog ref="sheet" class="sheet" :aria-label="UI.parameters" @click="closeOnBackdrop($event, sheet)">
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
.bar__counter { min-width: calc(var(--counter-ch) * 1ch); text-align: right; font: var(--t-ui); color: var(--muted); font-variant-numeric: tabular-nums; }
/* Narrow desktops (S8 in the mockup): without the name, so the bar keeps one line in both languages. The short
   form has the same length in every section, so it needs no fixed width */
@media (min-width: 1024px) and (max-width: 1199px) {
	.bar__counter { min-width: 0; }
	.bar__counter-name { display: none; }
}
/* Mono/Button 13, the panel's "[ON]  OFF" pattern: the current language bracketed, the other a link */
.bar__lang { display: flex; align-items: baseline; gap: 1ch; font: var(--t-button); }
.bar__lang a { text-decoration: none; padding: 6px 0; }
.bar__lang a:hover { text-decoration: underline; text-underline-offset: 3px; }
.bar__badge {
	padding: 6px 12px; font: var(--t-button); text-decoration: none;
	background: var(--accent); color: var(--on-accent); border-radius: var(--radius);
}
.bar__menu { font: var(--t-button); padding: 6px 0; }
/* Parameters on phones: in the bar, so nothing floats over the content */
.bar__params { min-width: 32px; height: 32px; align-items: center; justify-content: center; font: 400 15px/1 var(--mono); }

.sheet {
	margin: auto 0 0; width: 100%; max-width: none; padding: 10px 0 24px;
	border: 0; border-top: 1.5px solid var(--ink);
	background: var(--paper); color: var(--ink);
}
.sheet::backdrop { background: color-mix(in srgb, var(--ink) 40%, transparent); }
.sheet__handle { width: 40px; height: 4px; margin: 0 auto 10px; background: var(--ink); }
.sheet__head { display: flex; justify-content: space-between; padding: 10px 20px; background: var(--ink); color: var(--paper); font: 600 11px var(--mono); letter-spacing: 0.08em; --focus: var(--paper); }
.sheet__head button { font: 400 11px var(--mono); }
.sheet__nav a { display: flex; gap: 16px; align-items: baseline; padding: 14px 20px; border-bottom: 1px solid var(--hair); font: 900 34px/1 var(--display); text-decoration: none; }

.show-m { display: none; }
@media (max-width: 1023px) {
	.hide-m { display: none; }
	.show-m { display: inline-flex; }
	/* Mobile top bar: 52 px, a smaller badge, ⌘ and MENU 10 px apart */
	.bar__in { height: 52px; gap: 12px; }
	.bar__right { gap: 10px; }
	.bar__badge { padding: 6px 10px; font: var(--t-label-strong); letter-spacing: var(--track-label); }
	/* The language goes down to Label Strong 11 beside the badge, so the bar keeps one line */
	.bar__lang { font: var(--t-label-strong); letter-spacing: var(--track-label); gap: 0.6ch; }
	/* The ⌘ is drawn as text, with a 32 px tap area around it */
	.bar__params { min-width: 0; height: auto; padding: 6px 8px; margin: -6px -8px; }
	.bar__menu { font: var(--t-button); }
	/* Tap areas 44 px tall, the look unchanged; the brand, the language and the badge also take half the 10 px gap
	   on each side (the ⌘ already reaches 8 px out through its padding, so it and MENU keep their width) */
	.bar__brand, .bar__lang a, .bar__badge, .bar__params, .bar__menu { position: relative; }
	.bar__brand::after, .bar__lang a::after, .bar__badge::after, .bar__params::after, .bar__menu::after {
		content: ''; position: absolute; left: -5px; right: -5px; top: 50%; height: 44px; transform: translateY(-50%);
	}
	.bar__params::after, .bar__menu::after { left: 0; right: 0; }
}
</style>
