<script setup lang="ts">
import { WORK } from '../data/content'
import SectionHeader from './SectionHeader.vue'
</script>

<template>
	<section id="work" class="wrap section">
		<SectionHeader num="01" title="Work at On Page" :note="WORK.note" />
		<div class="grid12 cards">
			<article v-for="card in WORK.cards" :key="card.key" class="card">
				<div class="card__visual" aria-hidden="true">
					<template v-if="card.key === 'ds'">
						<div class="ds-row">
							<span class="ds-btn">Save</span>
							<span class="ds-btn ds-btn--ghost">Cancel</span>
							<span class="ds-toggle"><i /></span>
						</div>
						<div class="ds-select"><span>Status: In review</span><span>▾</span></div>
						<div class="ds-seg"><b>List</b><span>Cards</span><span>Table</span><span>Pivot</span></div>
						<p class="ds-note">← 8 →   ↕ 12   spacing from one scale: 2 4 8 12 16 24 32 40</p>
					</template>
					<template v-else-if="card.key === 'modules'">
						<p class="gantt-weeks">W49   W50   W51   W52   W01</p>
						<div class="gantt">
							<i style="--s: 4%; --w: 46%" class="a" />
							<i style="--s: 28%; --w: 37%" class="k" />
							<i style="--s: 46%; --w: 28%" class="a" />
							<i style="--s: 18%; --w: 62%" class="d" />
						</div>
						<div class="gantt-ticket"><b>TICKET</b><span>Template builder · print layout</span></div>
					</template>
					<template v-else>
						<div class="mig">
							<div class="mig__box"><b>ELECTRON</b><span>v1 · TypeScript</span></div>
							<span class="mig__arrow">→</span>
							<div class="mig__box mig__box--new"><b>TAURI + RUST</b><span>v2 · CLI · server · MCP</span></div>
						</div>
						<p class="mig__meta">200+ TESTS · SIGNED MACOS BUILDS · PROVENANCE</p>
					</template>
				</div>
				<div class="card__body">
					<span class="label">{{ card.label }}</span>
					<h3 class="card__title display" data-redline>{{ card.title }}</h3>
					<p>{{ card.text }}</p>
					<a v-if="card.href" class="card__meta card__link" :href="card.href" target="_blank" rel="noopener">{{ card.meta }}</a>
					<span v-else class="card__meta">{{ card.meta }}</span>
				</div>
			</article>
		</div>
	</section>
</template>

<style scoped>
.section { padding-top: var(--section-gap); }
.cards { margin-top: 32px; row-gap: 16px; }
.card { grid-column: span 4; display: flex; flex-direction: column; background: var(--paper-2); border: 1.5px solid var(--ink); border-radius: var(--radius); overflow: hidden; }
.card__visual { height: 240px; padding: 28px; display: flex; flex-direction: column; gap: 14px; background: var(--paper-3); border-bottom: 1.5px solid var(--ink); }
.card__body { padding: 20px 20px 22px; display: flex; flex-direction: column; gap: 10px; }
.card__title { font-size: 34px; font-weight: 800; line-height: 1; }
.card__body p { font-size: 15px; line-height: 23px; color: color-mix(in srgb, var(--ink) 85%, transparent); }
.card__meta { font: 400 11px var(--mono); letter-spacing: 0.06em; color: var(--accent-text); }
.card__link { font-weight: 600; text-decoration: none; }
.card__link:hover { text-decoration: underline; }

.ds-row { display: flex; gap: 10px; align-items: center; }
.ds-btn { padding: 10px 14px; font: 600 13px var(--sans); background: var(--accent); color: var(--on-accent); border-radius: var(--radius); }
.ds-btn--ghost { background: var(--paper-2); color: var(--ink); border: 1px solid var(--ink); }
.ds-toggle { width: 40px; height: 22px; border-radius: 11px; background: var(--accent); display: flex; justify-content: flex-end; align-items: center; padding: 0 4px; }
.ds-toggle i { width: 16px; height: 16px; border-radius: 50%; background: var(--on-accent); }
.ds-select { width: 260px; max-width: 100%; display: flex; justify-content: space-between; padding: 10px 12px; font-size: 13px; background: var(--paper-2); border: 1px solid var(--ink); border-radius: var(--radius); }
.ds-seg { display: flex; gap: 6px; font: 400 11px var(--mono); }
.ds-seg > * { padding: 4px 8px; border: 1px solid var(--ink); border-radius: calc(var(--radius) / 2); font-weight: 400; }
.ds-seg b { background: var(--ink); color: var(--paper); }
.ds-note { font: 400 11px var(--mono); color: var(--red); white-space: pre; overflow: hidden; text-overflow: ellipsis; }

.gantt-weeks { font: 400 11px var(--mono); letter-spacing: 0.08em; color: var(--muted); white-space: pre; }
.gantt { display: flex; flex-direction: column; gap: 12px; }
.gantt i { display: block; height: 18px; margin-left: var(--s); width: var(--w); }
.gantt .a { background: var(--accent); }
.gantt .k { background: var(--ink); }
.gantt .d { border: 1px dashed var(--ink); }
.gantt-ticket { display: flex; gap: 8px; align-items: center; font-size: 12px; }
.gantt-ticket b { padding: 4px 8px; font: 400 11px var(--mono); background: var(--ink); color: var(--paper); }

.mig { margin-top: auto; display: flex; align-items: center; gap: 14px; }
.mig__box { display: flex; flex-direction: column; gap: 2px; padding: 10px 14px; border: 1px dashed var(--ink); font: 600 13px var(--mono); }
.mig__box span { font-weight: 400; font-size: 11px; color: var(--muted); }
.mig__box--new { border: 0; background: var(--accent); color: var(--on-accent); }
.mig__box--new span { color: inherit; opacity: 0.8; }
.mig__arrow { font-size: 28px; }
.mig__meta { margin-bottom: auto; font: 400 11px var(--mono); letter-spacing: 0.06em; }

@media (max-width: 1023px) {
	.card { grid-column: 1 / -1; }
	.card__visual { display: none; }
	.card__title { font-size: 28px; }
}
</style>
