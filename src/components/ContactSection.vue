<script setup lang="ts">
import { COLOPHON, CONTACT as C, CV, GITHUB, LANG, LINKEDIN, SOURCE } from '../data/content'
</script>

<template>
	<section id="contact" class="wrap section">
		<div class="rule"><span class="label hide-m">{{ C.label }}</span></div>
		<h2 v-decode class="big display" data-redline>{{ C.big }}</h2>
		<div class="grid12 lower">
			<div class="block">
				<p class="block__text hide-m">{{ C.block[0] }}<br />{{ C.block[1] }}</p>
				<p class="block__text only-m">{{ C.blockShort }}</p>
				<div class="block__actions">
					<a class="cta" :href="LINKEDIN" target="_blank" rel="noopener">{{ C.write }}</a>
					<a class="cta cta--ghost hide-m" :href="GITHUB" target="_blank" rel="noopener">GitHub ↗</a>
				</div>
			</div>
			<div class="cv">
				<span class="label">CV</span>
				<p>{{ C.cvText }}</p>
				<p class="cv__links">
					<a v-for="cv in CV" :key="cv.lang" class="cta cta--ink" :href="cv.design" download :hreflang="cv.lang === LANG ? undefined : cv.lang">CV · {{ cv.name }} ↓</a>
				</p>
				<p class="cv__plain">{{ C.ats }} <template v-for="(cv, i) in CV" :key="cv.lang"><template v-if="i"> · </template><a :href="cv.ats" download :hreflang="cv.lang === LANG ? undefined : cv.lang">{{ cv.name }}</a></template></p>
			</div>
		</div>

		<footer class="colophon">
			<!-- Phones: one line -->
			<p class="colophon__line only-m">© {{ new Date().getFullYear() }} ANDRIAN LEAH · <a :href="SOURCE" target="_blank" rel="noopener">{{ C.source }}</a> · <a href="#top">{{ C.top }}</a></p>
			<!-- On the 12 columns: the title over four, each entry over two from column 5; the footer follows -->
			<div class="grid12 colophon__grid hide-m">
				<span class="colophon__title">COLOPHON</span>
				<p v-for="[k, v] in COLOPHON" :key="k"><b>{{ k }}</b>{{ v }}</p>
			</div>
			<div class="grid12 colophon__foot hide-m">
				<span class="colophon__copy">© {{ new Date().getFullYear() }} ANDRIAN LEAH</span>
				<a class="colophon__source" :href="SOURCE" target="_blank" rel="noopener">{{ C.sourceLong }}</a>
				<a class="colophon__top" href="#top">{{ C.topLong }}</a>
			</div>
		</footer>
	</section>
</template>

<style scoped>
.section { padding-top: var(--section-gap); }
.rule { padding-top: var(--space-16); border-top: var(--rule) solid var(--ink); }
.rule .label { display: block; }
.big { font: var(--t-contact); font-size: min(14.2vw, 204px); line-height: calc(190 / 204); letter-spacing: var(--track-display); white-space: nowrap; }
.lower { align-items: start; row-gap: var(--space-24); }
.block { grid-column: 1 / 9; display: flex; flex-direction: column; gap: var(--space-24); padding: 28px 28px 24px; background: var(--accent); color: var(--on-accent); border-radius: var(--radius); --focus: var(--on-accent); }
.block__text { font: var(--t-contact-mono); font-size: clamp(15px, 1.4vw, 20px); line-height: calc(28 / 20); text-transform: uppercase; }
.block__actions { display: flex; gap: var(--space-12); flex-wrap: wrap; }
/* Button · On accent, its outline and Ghost: 12/16 padding with the border inside it and the mockup's 17 px text
   box, so all are 41 px (with the font's own line the ↓ and ↗ arrows, drawn by a fallback font, gave 40 and 41) */
.cta { padding: calc(12px - var(--border)) calc(16px - var(--border)); font: var(--t-ui-strong); line-height: 17px; text-transform: uppercase; text-decoration: none; background: var(--on-accent); color: var(--accent); border: var(--border) solid var(--on-accent); border-radius: var(--radius); }
.cta--ghost { background: transparent; color: var(--on-accent); }
/* Button · Ghost: the same 41 px button in ink, on paper */
.cta--ink { background: transparent; color: var(--ink); border-color: var(--ink); }
.cta:hover { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.cv { grid-column: 9 / -1; display: flex; flex-direction: column; gap: var(--space-12); font: var(--t-text); color: var(--ink-85); }
.cv .label { color: var(--muted); }
.cv__links { display: flex; flex-wrap: wrap; gap: var(--space-12); }
.cv__plain { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
.cv__plain a { color: inherit; }
.cv__plain a:hover { color: var(--ink); }
/* Small text links get a taller tap area, the look unchanged */
.cv__plain a, .colophon__line a { position: relative; }
.cv__plain a::after, .colophon__line a::after { content: ''; position: absolute; left: -4px; right: -4px; top: 50%; height: 32px; transform: translateY(-50%); }

.colophon { margin-top: var(--section-gap); padding-bottom: 48px; }
.colophon__grid { padding-top: var(--space-16); border-top: var(--border) solid var(--ink); font: var(--t-label); letter-spacing: var(--track-label); color: var(--ink-70); }
.colophon__title { grid-column: 1 / 5; font-weight: 600; color: var(--ink); }
.colophon__grid p { grid-column: span 2; }
.colophon__grid b { display: block; font-weight: 400; }
.colophon__foot { margin-top: 20px; font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
.colophon__copy { grid-column: 1 / 5; }
.colophon__source { grid-column: 5 / 9; }
.colophon__top { grid-column: 9 / -1; justify-self: end; }
.colophon__foot a { color: var(--ink); text-decoration: none; }
.colophon__foot a:hover { text-decoration: underline; }

/* Mobile · Light: 84/76 title on two lines, an 18 px block with one full-width button, a one-line footer */
@media (max-width: 1023px) {
	.rule { padding-top: 12px; }
	.big { font: var(--t-m-contact); font-size: calc(100vw * 84 / 390); line-height: calc(76 / 84); white-space: pre-line; }
	.lower { margin-top: var(--space-16); row-gap: var(--space-16); }
	.block, .cv { grid-column: 1 / -1; }
	.block { padding: 18px; gap: 14px; }
	.block__text { font: var(--t-m-contact-mono); }
	.block__actions .cta { flex: 1; text-align: center; padding: calc(12px - var(--border)) calc(14px - var(--border)); font: var(--t-button); line-height: 17px; }
	.colophon { margin-top: var(--section-gap); padding-bottom: 40px; }
	.colophon__line { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
	.colophon__line a { color: inherit; text-decoration: none; }
}
</style>
