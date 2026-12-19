<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { WORKFLOW } from '../data/content'
import { useKeyPart } from '../composables/keys'
import SectionHeader from './SectionHeader.vue'

const open = ref(2)
const chapter = computed(() => WORKFLOW.chapters[open.value])
const tabs = ref<HTMLButtonElement[]>([])
const count = WORKFLOW.chapters.length

function select(i: number, focus = false, preventScroll = false) {
	open.value = (i + count) % count
	if (focus) nextTick(() => tabs.value[open.value]?.focus({ preventScroll }))
}

/** The two log lines phones show: the first check that passed, then where it ends */
function lastTwo(log: readonly (readonly string[])[]) {
	const last = log[log.length - 1]
	const ok = log.find((l) => l[1] === 'ok')
	return ok && ok !== last ? [ok, last] : log.slice(-2)
}

// While the chapters are the most on screen and focus is elsewhere, ← → turn them and bring focus onto the tabs
const wf = ref<HTMLElement>()
useKeyPart({
	el: wf,
	take(e) {
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return false
		select(open.value + (e.key === 'ArrowRight' ? 1 : -1), true, true)
		return true
	},
})

function key(e: KeyboardEvent) {
	const moves: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }
	if (e.key in moves) { e.preventDefault(); select(open.value + moves[e.key], true) }
	if (e.key === 'Home') { e.preventDefault(); select(0, true) }
	if (e.key === 'End') { e.preventDefault(); select(count - 1, true) }
}
</script>

<template>
	<section id="workflow" class="wrap section">
		<SectionHeader num="02" :title="WORKFLOW.title" :note="WORKFLOW.note" />
		<div ref="wf" class="grid12 wf">
			<div class="wf__toc">
				<span class="label hide-m">{{ WORKFLOW.contents }}</span>
				<div role="tablist" aria-orientation="vertical" :aria-label="WORKFLOW.tabsLabel" @keydown="key">
					<template v-for="(c, i) in WORKFLOW.chapters" :key="c.title">
						<button
							ref="tabs"
							:id="`wf-tab-${i}`" type="button" role="tab" class="wf__tab"
							:aria-selected="open === i" :aria-controls="`wf-panel`" :tabindex="open === i ? 0 : -1"
							@click="select(i)"
						>
							<span class="wf__ch">{{ WORKFLOW.ch }} {{ i + 1 }}</span>
							<span class="wf__name">{{ c.title }}</span>
							<span class="wf__dots" aria-hidden="true" />
							<span class="wf__page">{{ String(i + 1).padStart(2, '0') }}</span>
						</button>
						<!-- Phones: the open chapter unfolds under its row, short text and the log's last two lines -->
						<div v-if="open === i" class="wf__inline only-m" role="tabpanel" :aria-labelledby="`wf-tab-${i}`">
							<p>{{ c.short || c.text }}</p>
							<pre class="wf__inline-log"><span v-for="(l, k) in lastTwo(c.log)" :key="k" :class="`log--${l[1]}`">{{ l[0] }}<template v-if="k === 1"> <i class="caret">▌</i></template>
</span></pre>
						</div>
					</template>
				</div>
				<p class="margin-note wf__margin">{{ WORKFLOW.margin }}</p>
			</div>

			<article id="wf-panel" class="wf__panel hide-m" role="tabpanel" :aria-labelledby="`wf-tab-${open}`">
				<header class="wf__panel-head">
					<span>{{ WORKFLOW.chapter }} {{ open + 1 }}</span>
					<span class="wf__nav">
						<button type="button" :disabled="open === 0" @click="select(open - 1)">← {{ open }}</button>
						<button type="button" :disabled="open === count - 1" @click="select(open + 1)">{{ open + 2 }} →</button>
					</span>
				</header>
				<Transition name="chapter" mode="out-in">
					<div :key="open" class="wf__content">
						<h3 class="display wf__heading">{{ chapter.heading }}</h3>
						<p class="wf__text">{{ chapter.text }}</p>
						<pre class="wf__log"><span v-for="(l, i) in chapter.log" :key="i" :class="`log--${l[1]}`" :style="{ '--d': `${i * 90}ms` }">{{ l[0] }}<template v-if="i === chapter.log.length - 1"><i class="caret">▌</i></template>
</span></pre>
					</div>
				</Transition>
				<p class="wf__foot">{{ WORKFLOW.footnote }}</p>
			</article>
		</div>
	</section>
</template>

<style scoped>
.section { padding-top: var(--section-gap); }
.wf { margin-top: var(--space-32); row-gap: var(--space-24); align-items: start; }
.wf__toc { grid-column: 1 / 7; position: relative; }
.wf__toc > .label { display: block; }
/* Chapter row component: 18/12 padding, baseline-aligned, a dotted leader in text */
.wf__tab {
	width: 100%; display: flex; align-items: baseline; gap: var(--space-16); padding: 18px 12px; text-align: left;
	border-bottom: 1px solid var(--hair); border-radius: var(--radius);
}
.wf__tab:hover .wf__name { text-decoration: underline; text-underline-offset: 5px; }
.wf__tab[aria-selected='true'] { background: var(--accent); color: var(--on-accent); border-bottom-color: transparent; }
.wf__ch { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); flex: none; }
.wf__tab[aria-selected='true'] .wf__ch { color: inherit; opacity: 0.8; }
.wf__name { font: var(--t-info); flex: none; }
/* Leader dots in Geist Mono, longer than any row and aligned right: the box clips them on the left, so they
   always run up to the page number and line up from row to row (the Chapter row's Leader frame in the mockup) */
.wf__dots { flex: 1; min-width: 0; display: flex; justify-content: flex-end; overflow: hidden; white-space: nowrap; font: var(--t-ui); opacity: 0.33; }
.wf__dots::before { flex: none; content: '· · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · · ·'; }
.wf__tab[aria-selected='true'] .wf__dots { opacity: 0.47; }
.wf__page { font: var(--t-page); flex: none; margin-left: auto; }
.wf__margin { position: absolute; left: 0; top: calc(100% + 16px); width: 300px; }

.wf__panel { grid-column: 7 / -1; padding: 28px; display: flex; flex-direction: column; gap: 18px; background: var(--panel); color: #ececE7; border-radius: var(--radius); min-height: 100%; --focus: #ececE7; }
:root[data-theme='dark'] .wf__panel { outline: 1px solid var(--line); }
.wf__panel-head { display: flex; justify-content: space-between; font: var(--t-label); letter-spacing: var(--track-label); opacity: 0.6; }
.wf__nav { display: flex; gap: 3ch; }
.wf__nav button { font: inherit; letter-spacing: inherit; }
.wf__nav button:disabled { opacity: 0.35; cursor: default; }
.wf__content { display: flex; flex-direction: column; gap: 18px; }
.wf__heading { font: var(--t-chapter); }
.wf__text { font: var(--t-text); opacity: 0.85; }
.wf__log { margin: 0; padding: var(--space-16); display: flex; flex-direction: column; gap: 6px; background: #161616; border: 1px solid #ffffff22; font: var(--t-ui); white-space: pre-wrap; }
.wf__log span { opacity: 0; animation: line 240ms ease-out forwards; animation-delay: var(--d); }
.log--cmd { color: #fff; }
.log--dim { color: #ffffff99; }
.log--ok { color: #7cff9b; }
.log--accent { color: #8c97ff; }
.caret { font-style: normal; animation: blink 1s steps(1) infinite; }
.wf__foot { font: var(--t-label); letter-spacing: var(--track-label); opacity: 0.53; margin-top: auto; }

@keyframes line { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
@keyframes blink { 50% { opacity: 0; } }
.chapter-enter-active, .chapter-leave-active { transition: opacity 160ms, transform 160ms; }
.chapter-enter-from { opacity: 0; transform: translateY(6px); }
.chapter-leave-to { opacity: 0; }

/* Mobile · Light: 14/8 rows, Mobile/Body 17 and Page 22; the open chapter's panel sits right under it */
@media (max-width: 1023px) {
	.wf { margin-top: var(--space-16); }
	.wf__toc { grid-column: 1 / -1; }
	.wf__tab { gap: var(--space-12); padding: 14px 8px; }
	.wf__name { font: var(--t-m-body); flex: 1; }
	.wf__page { font: var(--t-m-page); }
	.wf__ch, .wf__dots, .wf__margin { display: none; }
	.wf__inline { display: flex; flex-direction: column; gap: 10px; padding: var(--space-16); background: var(--panel); color: #ececE7; }
	.wf__inline p { font: var(--t-text); opacity: 0.85; }
	.wf__inline-log { margin: 0; display: flex; flex-direction: column; font: var(--t-m-log); white-space: pre; overflow-x: auto; }
}
</style>
