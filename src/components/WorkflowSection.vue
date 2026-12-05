<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { WORKFLOW } from '../data/content'
import SectionHeader from './SectionHeader.vue'

const open = ref(2)
const chapter = computed(() => WORKFLOW.chapters[open.value])
const tabs = ref<HTMLButtonElement[]>([])
const count = WORKFLOW.chapters.length

function select(i: number, focus = false) {
	open.value = (i + count) % count
	if (focus) nextTick(() => tabs.value[open.value]?.focus())
}

function key(e: KeyboardEvent) {
	const moves: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }
	if (e.key in moves) { e.preventDefault(); select(open.value + moves[e.key], true) }
	if (e.key === 'Home') { e.preventDefault(); select(0, true) }
	if (e.key === 'End') { e.preventDefault(); select(count - 1, true) }
}
</script>

<template>
	<section id="workflow" class="wrap section">
		<SectionHeader num="02" title="The workflow" :note="WORKFLOW.note" />
		<div class="grid12 wf">
			<div class="wf__toc">
				<span class="label">CONTENTS</span>
				<div role="tablist" aria-orientation="vertical" aria-label="Chapters of the workflow" @keydown="key">
					<button
						v-for="(c, i) in WORKFLOW.chapters" :key="c.title" ref="tabs"
						:id="`wf-tab-${i}`" type="button" role="tab" class="wf__tab"
						:aria-selected="open === i" :aria-controls="`wf-panel`" :tabindex="open === i ? 0 : -1"
						@click="select(i)"
					>
						<span class="wf__ch">CH. {{ i + 1 }}</span>
						<span class="wf__name">{{ c.title }}</span>
						<span class="wf__dots" aria-hidden="true" />
						<span class="wf__page">{{ String(i + 1).padStart(2, '0') }}</span>
					</button>
				</div>
				<p class="margin-note wf__margin">NOTE — The chapters are tabs: arrow keys move between them, the panel follows.</p>
			</div>

			<article id="wf-panel" class="wf__panel" role="tabpanel" :aria-labelledby="`wf-tab-${open}`">
				<header class="wf__panel-head">
					<span>CHAPTER {{ open + 1 }}</span>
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
.wf { margin-top: 32px; row-gap: 24px; align-items: start; }
.wf__toc { grid-column: 1 / 7; position: relative; }
.wf__tab {
	width: 100%; display: flex; align-items: baseline; gap: 16px; padding: 18px 12px; text-align: left;
	border-bottom: 1px solid var(--hair); border-radius: var(--radius);
}
.wf__tab:hover .wf__name { text-decoration: underline; text-underline-offset: 5px; }
.wf__tab[aria-selected='true'] { background: var(--accent); color: var(--on-accent); border-bottom-color: transparent; }
.wf__ch { font: 400 11px var(--mono); color: var(--muted); flex: none; }
.wf__tab[aria-selected='true'] .wf__ch { color: inherit; opacity: 0.8; }
.wf__name { font: 500 22px var(--sans); flex: none; }
.wf__dots { flex: 1; border-bottom: 2px dotted currentColor; opacity: 0.35; transform: translateY(-4px); }
.wf__page { font: 800 28px/1 var(--display); flex: none; margin-left: auto; }
.wf__margin { position: absolute; left: 0; top: calc(100% + 16px); width: 300px; }

.wf__panel { grid-column: 7 / -1; padding: 28px; display: flex; flex-direction: column; gap: 18px; background: #0a0a0a; color: #ececE7; border-radius: var(--radius); min-height: 100%; }
:root[data-theme='dark'] .wf__panel { background: #161616; outline: 1px solid var(--line); }
.wf__panel-head { display: flex; justify-content: space-between; font: 400 11px var(--mono); letter-spacing: 0.12em; opacity: 0.65; }
.wf__nav { display: flex; gap: 16px; }
.wf__nav button:disabled { opacity: 0.35; cursor: default; }
.wf__content { display: flex; flex-direction: column; gap: 18px; }
.wf__heading { font-size: 48px; line-height: 0.92; }
.wf__text { font-size: 15px; line-height: 23px; opacity: 0.85; }
.wf__log { margin: 0; padding: 16px; display: flex; flex-direction: column; gap: 6px; background: #161616; border: 1px solid #ffffff22; font: 400 13px/1.4 var(--mono); white-space: pre-wrap; }
.wf__log span { opacity: 0; animation: line 240ms ease-out forwards; animation-delay: var(--d); }
.log--cmd { color: #fff; }
.log--dim { color: #ffffff99; }
.log--ok { color: #7cff9b; }
.log--accent { color: #8c97ff; }
.caret { font-style: normal; animation: blink 1s steps(1) infinite; }
.wf__foot { font: 400 11px/17px var(--mono); opacity: 0.55; margin-top: auto; }

@keyframes line { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
@keyframes blink { 50% { opacity: 0; } }
.chapter-enter-active, .chapter-leave-active { transition: opacity 160ms, transform 160ms; }
.chapter-enter-from { opacity: 0; transform: translateY(6px); }
.chapter-leave-to { opacity: 0; }

@media (max-width: 1023px) {
	.wf__toc, .wf__panel { grid-column: 1 / -1; }
	.wf__name { font-size: 17px; }
	.wf__ch, .wf__dots, .wf__margin { display: none; }
	.wf__heading { font-size: 36px; }
	.wf__log { font-size: 11px; white-space: pre; overflow-x: auto; }
}
</style>
