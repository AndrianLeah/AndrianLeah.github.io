<script setup lang="ts">
// Tabs beside their panel on desktop; on phones an accordion, each chapter unfolding under its own row. Both are in the
// page and the styles show one, so the layout never waits for the script; `phone` only turns the roles.
// One block marks the open tab and slides to the next (States S12), and the panel turns with it (composables/chapters.ts);
// from the keyboard they are there at once. The block is a second drawing of the rows, in its colours, cut to one of them:
// so each word changes colour exactly where its edge passes. The panel holds every chapter, one over the other: it is as
// tall as the longest, so what is below never moves, and only the open one is read, found or focused.
import { computed, nextTick, ref } from 'vue'
import { useAwake } from '../composables/awake'
import { useChapters } from '../composables/chapters'
import { useContent } from '../composables/content'
import { isPlainKey, useKeyPart } from '../composables/keys'
import { useMedia } from '../composables/media'
import type { LogLine } from '../data/content'
import { QUERY } from '../lib/media'
import SectionBlock from './SectionBlock.vue'
import ChapterRow from './workflow/ChapterRow.vue'

const { workflow } = useContent()
const { chapters } = workflow
const last = chapters.length - 1

const phone = useMedia(QUERY.phone)
const part = ref<HTMLElement>()
const tabs = ref<HTMLButtonElement[]>([])
const pages = ref<HTMLElement[]>([])
const block = ref<HTMLElement>()
/** The page opens on "Agents build it", the chapter the workflow is about */
const { open, under, select } = useChapters(chapters.length, chapters.findIndex(({ id }) => id === 'build'), { phone, rows: tabs, pages, block })
/** While the block is on its way, no row is marked but by it */
const turning = computed(() => under.value !== undefined)
/** The cursor blinks while the chapters are used, then rests */
const awake = useAwake(part, [open])

/** Opens a chapter from the keyboard, with focus on its tab */
async function go(i: number, options?: FocusOptions) {
	void select(i, false)
	await nextTick()
	tabs.value[open.value]?.focus(options)
}

const STEPS: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1 }
/** While focus is on the tabs, also the keys that would scroll the page */
const TAB_STEPS: Record<string, number> = { ...STEPS, ArrowDown: 1, ArrowUp: -1 }

function onKey(e: KeyboardEvent) {
	if (!isPlainKey(e)) return
	const onTab = tabs.value.some((tab) => tab === e.target)
	const step = (onTab ? TAB_STEPS : STEPS)[e.key]
	const to = step ? open.value + step : onTab && e.key === 'Home' ? 0 : onTab && e.key === 'End' ? last : null
	if (to === null) return
	e.preventDefault()
	void go(to)
}

// While the chapters are the most on screen and focus is elsewhere, ← → turn them and bring focus onto the tabs
useKeyPart({
	el: part,
	take(e) {
		const step = STEPS[e.key]
		if (!step) return false
		void go(open.value + step, { preventScroll: true })
		return true
	},
})

/** The two log lines phones show: the first check that passed, then where it ends */
function shortLog(log: readonly LogLine[]): readonly LogLine[] {
	const end = log.at(-1)
	const ok = log.find(([, tone]) => tone === 'ok')
	return ok && end && ok !== end ? [ok, end] : log.slice(-2)
}
</script>

<template>
	<SectionBlock id="workflow" :title="workflow.title" :note="workflow.note">
		<div ref="part" class="grid12 wf" :class="{ 'is-awake': awake }" @keydown="onKey">
			<div class="wf__toc">
				<span class="label hide-m">{{ workflow.contents }}</span>
				<div class="wf__list" :class="{ 'is-turning': turning }" :style="{ '--at': open, '--of': chapters.length }" :role="phone ? undefined : 'tablist'" :aria-orientation="phone ? undefined : 'vertical'" :aria-label="phone ? undefined : workflow.tabsLabel">
					<template v-for="(c, i) in chapters" :key="c.id">
						<button
							:id="`wf-tab-${c.id}`" ref="tabs" type="button" class="ruled wf__tab" :class="{ 'is-open': open === i }"
							v-bind="phone ? { 'aria-expanded': open === i, 'aria-controls': `wf-fold-${c.id}` } : { role: 'tab', 'aria-selected': open === i, 'aria-controls': 'wf-panel', tabindex: open === i ? 0 : -1 }"
							@click="select(i)"
						>
							<ChapterRow :title="c.title" :number="i + 1" :marked="open === i && !turning" />
						</button>
						<!-- Phones: the open chapter unfolds under its row, short text and the log's last two lines; the one before it
						     stays until the rows have closed over it -->
						<div v-if="open === i || under === i" :id="`wf-fold-${c.id}`" class="wf__fold only-m" :class="{ 'is-closing': under === i }" :inert="under === i">
							<p>{{ c.short || c.text }}</p>
							<pre class="wf__fold-log"><span v-for="([line, tone], k) in shortLog(c.log)" :key="k" :class="`log--${tone}`">{{ line }}<template v-if="k === 1"> <i class="caret">▌</i></template>
</span></pre>
						</div>
					</template>
					<div ref="block" class="wf__block no-print" aria-hidden="true">
						<div v-for="(c, i) in chapters" :key="c.id" class="wf__marked" :class="{ 'is-open': open === i }"><ChapterRow :title="c.title" :number="i + 1" marked /></div>
					</div>
				</div>
				<p class="margin-note wf__margin">{{ workflow.margin }}</p>
			</div>

			<div id="wf-panel" class="wf__panel hide-m" role="tabpanel" :aria-labelledby="`wf-tab-${chapters[open]!.id}`">
				<header class="wf__panel-head">
					<span>{{ workflow.chapter }} {{ open + 1 }}</span>
					<!-- aria-disabled, not disabled: the button keeps focus when it reaches the end -->
					<span class="wf__nav">
						<button type="button" :aria-disabled="open === 0" @click="open > 0 && select(open - 1)">{{ open > 0 ? `← ${open}` : '←' }}<span class="sr-only">{{ ` ${chapters[open - 1]?.title ?? ''}` }}</span></button>
						<button type="button" :aria-disabled="open === last" @click="open < last && select(open + 1)">{{ open < last ? `${open + 2} →` : '→' }}<span class="sr-only">{{ ` ${chapters[open + 1]?.title ?? ''}` }}</span></button>
					</span>
				</header>
				<div class="wf__pages">
					<div v-for="(c, i) in chapters" :key="c.id" ref="pages" class="wf__page" :class="{ 'is-open': open === i, 'is-under': under === i }" :inert="open !== i">
						<div class="wf__words">
							<h3 class="display wf__heading">{{ c.heading }}</h3>
							<p class="wf__text">{{ c.text }}</p>
						</div>
						<pre class="wf__log"><span v-for="([line, tone], k) in c.log" :key="k" :class="`log--${tone}`">{{ line }}<template v-if="k === c.log.length - 1"><i class="caret">▌</i></template>
</span></pre>
					</div>
				</div>
				<p class="wf__foot">{{ workflow.footnote }}</p>
			</div>
		</div>
	</SectionBlock>
</template>

<style scoped>
.wf { margin-top: var(--space-32); row-gap: var(--space-24); align-items: start; }
.wf__toc { grid-column: 1 / 7; position: relative; }
.wf__toc > .label { display: block; }
/* Chapter row component: 18/12 padding, baseline-aligned */
.wf__list { position: relative; }
.wf__tab, .wf__marked { width: 100%; display: flex; align-items: baseline; gap: var(--space-16); padding: 18px 12px; text-align: left; border-radius: var(--radius); }
.wf__marked { border-bottom: 1px solid transparent; }
/* The open row takes the block's colours once it has landed: its edges fall on whole pixels, a cut's may not */
.wf__list:not(.is-turning) .wf__tab.is-open { background: var(--accent); color: var(--on-accent); }
.wf__list:not(.is-turning) .wf__tab.is-open::after { display: none; }
/* The rows are all as tall as each other, so the cut moves by rows. The script moves it, and the panel with it, on the
   spring it finds here */
.wf__block {
	--row: calc(100% / var(--of));
	position: absolute; inset: 0; background: var(--accent); color: var(--on-accent); pointer-events: none;
	clip-path: inset(calc(var(--at) * var(--row) + 0.5px) 0 calc((var(--of) - 1 - var(--at)) * var(--row) + 0.5px) round var(--radius));
	transition-timing-function: var(--spring);
}
@media (hover: hover) { .wf__tab:hover :deep(.row__name), .wf__tab.is-open:hover ~ .wf__block :deep(.row__name) { text-decoration: underline; text-underline-offset: 5px; } }
.wf__margin { position: absolute; left: 0; top: calc(100% + 16px); width: 300px; }

.wf__panel { grid-column: 7 / -1; padding: 28px; display: flex; flex-direction: column; gap: 18px; background: var(--panel); color: var(--on-panel); border-radius: var(--radius); min-height: 100%; outline: 1px solid var(--panel-edge); outline-offset: -1px; --focus: var(--on-panel); }
.wf__panel-head { display: flex; justify-content: space-between; font: var(--t-label); letter-spacing: var(--track-label); opacity: 0.6; }
.wf__nav { display: flex; gap: 3ch; }
.wf__nav button { font: inherit; letter-spacing: inherit; }
.wf__nav button[aria-disabled='true'] { opacity: 0.35; cursor: default; }
/* Every chapter in the same place, words over words and terminal over terminal, each row as tall as the longest one's */
.wf__pages { display: grid; grid-template: auto 1fr / minmax(0, 1fr); row-gap: 18px; }
.wf__page { grid-area: 1 / 1 / 3 / 2; display: grid; grid-template-rows: auto 1fr; grid-template-rows: subgrid; background: var(--panel); visibility: hidden; }
.wf__page.is-under { visibility: visible; }
.wf__page.is-open { visibility: visible; z-index: 1; }
.wf__words { display: flex; flex-direction: column; gap: 18px; }
.wf__heading { font: var(--t-head); }
.wf__text { font: var(--t-text); opacity: 0.85; }
.wf__log { margin: 0; padding: var(--space-16); display: flex; flex-direction: column; gap: 6px; background: var(--log); border: 1px solid var(--log-line); font: var(--t-ui); white-space: pre-wrap; }
.log--cmd { color: var(--log-cmd); }
.log--dim { color: var(--log-dim); }
.log--ok { color: var(--log-ok); }
.log--accent { color: var(--log-accent); }
.caret { font-style: normal; }
.is-awake :is(.wf__page.is-open, .wf__fold) .caret { animation: blink 1s steps(1) infinite; }
.wf__foot { font: var(--t-label); letter-spacing: var(--track-label); opacity: 0.53; margin-top: auto; }

@keyframes blink { 50% { opacity: 0; } }

/* Windows' contrast themes drop fills: the open chapter keeps one, in the theme's own colours */
@media (forced-colors: active) {
	.wf__block, .wf__list .wf__tab.is-open { forced-color-adjust: none; background: Highlight; color: HighlightText; }
}

/* Mobile · Light: 14/16 rows, the words of the open chapter right under its name. The height is the row's own, with a
   pixel to spare: Chrome on Linux and Android lifts the name's baseline by one, and the words would push the row */
@media (max-width: 1023px) {
	.wf { margin-top: var(--space-16); }
	.wf__toc { grid-column: 1 / -1; }
	.wf__tab, .wf__marked { gap: var(--space-12); min-height: 58px; padding: 14px 16px 13px; }
	/* Only on its way: one row tall, with the rows passing inside it */
	.wf__block { display: none; }
	.is-turning .wf__block { display: block; bottom: auto; clip-path: none; overflow: clip; }
	/* The open row and its words are one shape: the radius rounds it outside, not between the two */
	.wf__tab.is-open, .is-turning .wf__block { border-radius: var(--radius) var(--radius) 0 0; }
	.wf__marked { position: absolute; top: 0; }
	.wf__marked.is-open { position: relative; }
	.wf__margin { display: none; }
	.wf__fold { display: flex; flex-direction: column; gap: 10px; padding: var(--space-16); background: var(--panel); color: var(--on-panel); border-radius: 0 0 var(--radius) var(--radius); }
	/* Out of the way of the new layout, up from the row that closes over it */
	.wf__fold.is-closing { position: absolute; left: 0; right: 0; translate: 0 -100%; }
	.wf__fold p { font: var(--t-text); opacity: 0.85; }
	.wf__fold-log { margin: 0; display: flex; flex-direction: column; font: var(--t-m-log); white-space: pre; overflow-x: auto; }
}
</style>
