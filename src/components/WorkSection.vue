<script setup lang="ts">
import { WORK } from '../data/content'
import SectionHeader from './SectionHeader.vue'
</script>

<template>
	<section id="work" class="wrap section">
		<SectionHeader num="01" :title="WORK.title" :note="WORK.note" :mnote="WORK.shortNote" />
		<div class="grid12 cards">
			<article v-for="card in WORK.cards" :key="card.key" class="card">
				<div class="card__visual" :class="`card__visual--${card.key}`" aria-hidden="true">
					<template v-if="card.key === 'ds'">
						<div class="ds-row">
							<span class="ds-btn">{{ WORK.visual.save }}</span>
							<span class="ds-btn ds-btn--ghost">{{ WORK.visual.cancel }}</span>
							<span class="ds-toggle"><i /></span>
						</div>
						<div class="ds-select"><span>{{ WORK.visual.status }}</span><span>▾</span></div>
						<div class="ds-seg"><b>{{ WORK.visual.views[0] }}</b><span v-for="v in WORK.visual.views.slice(1)" :key="v">{{ v }}</span></div>
						<p class="ds-note">{{ WORK.visual.spacing }}</p>
					</template>
					<template v-else-if="card.key === 'modules'">
						<!-- Template text would collapse the spaces: the weeks are a string -->
						<p class="gantt-weeks">{{ WORK.visual.weeks }}</p>
						<!-- Bars at the mockup's offsets and widths, as shares of the 373 px chart -->
						<div class="gantt">
							<i style="--s: 5.36%; --w: 40.21%" class="a" />
							<i style="--s: 24.13%; --w: 32.17%" class="k" />
							<i style="--s: 40.21%; --w: 24.13%" class="a" />
							<i style="--s: 16.09%; --w: 53.62%" class="d" />
						</div>
						<div class="gantt-ticket"><b>{{ WORK.visual.ticket }}</b><span>{{ WORK.visual.ticketText }}</span></div>
					</template>
					<template v-else>
						<div class="mig">
							<div class="mig__box"><b>ELECTRON</b><span>v1 · TypeScript</span></div>
							<span class="mig__arrow">→</span>
							<div class="mig__box mig__box--new"><b>TAURI + RUST</b><span>v2 · CLI · server · MCP</span></div>
						</div>
						<p class="mig__meta">{{ WORK.visual.migrationMeta }}</p>
					</template>
				</div>
				<div class="card__body">
					<span class="label">{{ card.label }}</span>
					<h3 class="card__title display" data-redline>{{ card.title }}</h3>
					<p class="hide-m">{{ card.text }}</p>
					<p class="only-m">{{ card.short }}</p>
					<a v-if="card.href" class="card__meta card__link hide-m" :href="card.href" target="_blank" rel="noopener">{{ card.meta }}</a>
					<span v-else class="card__meta hide-m">{{ card.meta }}</span>
				</div>
			</article>
		</div>
	</section>
</template>

<style scoped>
.section { padding-top: var(--section-gap); }
.cards { margin-top: var(--space-32); row-gap: var(--space-16); }
.card { grid-column: span 4; display: flex; flex-direction: column; background: var(--paper-2); border: var(--border) solid var(--ink); border-radius: var(--radius); overflow: hidden; }
.card__visual { height: 240px; padding: 28px; display: flex; flex-direction: column; gap: 14px; background: var(--paper-3); border-bottom: var(--border) solid var(--ink); }
.card__visual--modules { gap: var(--space-12); }
.card__visual--opmd { justify-content: center; gap: 18px; }
.card__body { padding: 20px 20px 22px; display: flex; flex-direction: column; gap: 10px; }
.card__title { font: var(--t-title); }
.card__body p { font: var(--t-text); color: var(--ink-85); }
.card__meta { font: var(--t-label); letter-spacing: var(--track-label); color: var(--accent-text); }
.card__link { font-weight: 600; text-decoration: none; }
.card__link:hover { text-decoration: underline; }

.ds-row { display: flex; gap: 10px; align-items: center; }
.ds-btn { padding: 10px 14px; font: 600 13px/normal var(--sans); background: var(--accent); color: var(--on-accent); border-radius: var(--radius); }
.ds-btn--ghost { background: var(--paper-2); color: var(--ink); border: 1px solid var(--ink); }
.ds-toggle { width: 40px; height: 22px; border-radius: 11px; background: var(--accent); display: flex; justify-content: flex-end; align-items: center; padding: 0 4px; }
.ds-toggle i { width: 16px; height: 16px; border-radius: 50%; background: var(--on-accent); }
.ds-select { width: 260px; max-width: 100%; display: flex; justify-content: space-between; padding: 10px 12px; font: 400 13px/normal var(--sans); background: var(--paper-2); border: 1px solid var(--ink); border-radius: var(--radius); }
.ds-seg { display: flex; gap: 6px; font: var(--t-label); letter-spacing: var(--track-label); }
.ds-seg > * { padding: 4px 8px; border: 1px solid var(--ink); border-radius: calc(var(--radius) / 2); font-weight: 400; }
.ds-seg b { background: var(--ink); color: var(--paper); }
/* Two short lines, so the scale fits the card down to 1024 px: nothing is clipped */
.ds-note { font: var(--t-label); letter-spacing: var(--track-label); color: var(--red); white-space: pre; }

.gantt-weeks { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); white-space: pre; }
.gantt { display: flex; flex-direction: column; gap: var(--space-12); }
.gantt i { display: block; height: 18px; margin-left: var(--s); width: var(--w); }
.gantt .a { background: var(--accent); }
.gantt .k { background: var(--ink); }
.gantt .d { border: 1px dashed var(--ink); }
.gantt-ticket { display: flex; gap: var(--space-8); align-items: center; font: 400 13px/normal var(--sans); }
.gantt-ticket b { padding: 4px 8px; font: var(--t-label); background: var(--ink); color: var(--paper); }

.mig { display: flex; align-items: center; gap: 14px; }
.mig__box { display: flex; flex-direction: column; gap: var(--space-2); padding: 10px 14px; border: 1px dashed var(--ink); font: var(--t-ui-strong); }
.mig__box span { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
.mig__box--new { border: 0; background: var(--accent); color: var(--on-accent); }
.mig__box--new span { color: inherit; opacity: 0.8; }
.mig__arrow { font: 400 28px/normal var(--sans); }
.mig__meta { font: var(--t-label); letter-spacing: var(--track-label); }

/* Narrow desktops (S8 in the mockup): three views, as four (262 px in Italian) don't fit the 230 px card */
@media (min-width: 1024px) and (max-width: 1199px) {
	.ds-seg > :last-child { display: none; }
}

/* Mobile · Light: text-only cards, 16 padding and 8 gaps */
@media (max-width: 1023px) {
	.cards { margin-top: var(--space-16); }
	.card { grid-column: 1 / -1; }
	.card__visual { display: none; }
	.card__body { padding: var(--space-16); gap: var(--space-8); }
	.card__title { font: var(--t-m-card); }
	.card__body p { font: var(--t-text); }
}
</style>
