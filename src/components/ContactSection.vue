<script setup lang="ts">
import { useContent, useSection } from '../composables/content'
import { LINKEDIN, SOURCE } from '../data/content'
import { GITHUB } from '../data/projects'
import DisplayLines from './DisplayLines.vue'

const { lang, contact, cvs, colophon } = useContent()
const { number, label } = useSection('contact')
/** Built last year and opened this one, the page corrects it: `data-allow-mismatch` says that's expected */
const copyright = `© ${new Date().getFullYear()} ANDRIAN LEAH`
/** A file in the page's own language needs no mark */
const other = (cv: string) => (cv === lang ? undefined : cv)
</script>

<template>
	<section id="contact" class="wrap section closing">
		<div class="rule"><span class="label hide-m">{{ number }} / {{ label }}</span></div>
		<h2 class="big display" data-redline><DisplayLines :text="contact.big" /></h2>
		<div class="grid12 lower">
			<div class="block">
				<p class="block__text hide-m">{{ contact.block[0] }}<br />{{ contact.block[1] }}</p>
				<p class="block__text only-m">{{ contact.blockShort }}</p>
				<a class="cta cta--bar" :href="LINKEDIN" target="_blank" rel="noopener">{{ contact.write }}<span aria-hidden="true">↗</span></a>
				<a class="cta cta--bar cta--ghost hide-m" :href="GITHUB" target="_blank" rel="noopener">GitHub<span aria-hidden="true">↗</span></a>
			</div>
			<div class="cv">
				<span class="label">CV</span>
				<p>{{ contact.cvText }}</p>
				<p class="cv__links">
					<a v-for="cv in cvs" :key="cv.lang" class="cta cta--ink" :href="cv.design" download :hreflang="other(cv.lang)">CV · {{ cv.name }}<span aria-hidden="true">↓</span></a>
				</p>
				<p class="cv__plain">{{ contact.ats }} <template v-for="(cv, i) in cvs" :key="cv.lang"><template v-if="i"> · </template><a :href="cv.ats" download :hreflang="other(cv.lang)">{{ cv.name }}</a></template></p>
			</div>
		</div>

		<footer class="colophon">
			<!-- Phones: one line -->
			<p class="colophon__line only-m"><span data-allow-mismatch="text">{{ copyright }}</span> · <a :href="SOURCE" target="_blank" rel="noopener">{{ contact.source }}</a> · <a href="#top">{{ contact.top }}</a></p>
			<!-- On the 12 columns: the title over four, each entry over two from column 5; the footer follows -->
			<div class="grid12 colophon__grid hide-m">
				<span class="colophon__title">COLOPHON</span>
				<p v-for="entry in colophon" :key="entry.id"><b>{{ entry.label }}</b>{{ entry.text }}</p>
			</div>
			<div class="grid12 colophon__foot hide-m">
				<span class="colophon__copy" data-allow-mismatch="text">{{ copyright }}</span>
				<a class="colophon__source" :href="SOURCE" target="_blank" rel="noopener">{{ contact.sourceLong }}</a>
				<a class="colophon__top" href="#top">{{ contact.topLong }}</a>
			</div>
		</footer>
	</section>
</template>

<style scoped>
/* The headline is a part of the page's width (tokens.css) */
.closing { container-type: inline-size; }
.rule { padding-top: var(--space-16); border-top: var(--rule) solid var(--ink); }
.rule .label { display: block; }
.big { font: var(--t-contact); letter-spacing: var(--track-contact); white-space: nowrap; }
.lower { row-gap: var(--space-24); }
/* The block keeps the page's columns inside it, so its two bars end and start on them, at its foot */
.block { grid-column: 1 / 9; display: grid; grid-template-columns: subgrid; grid-template-rows: 1fr auto; row-gap: 20px; padding: 28px; background: var(--accent); color: var(--on-accent); border-radius: var(--radius); --focus: var(--on-accent); }
.block__text { grid-column: 1 / -1; font: var(--t-contact-mono); text-transform: uppercase; }
/* Button · On accent, its outline and Ghost: the label at one end and the arrow at the other, 40 px tall with the border
   inside, whichever font draws the arrow */
.cta {
	display: flex; justify-content: space-between; align-items: center; gap: var(--space-8);
	height: 40px; padding: 0 calc(16px - var(--border)); font: var(--t-ui-strong); white-space: nowrap; text-transform: uppercase; text-decoration: none;
	background: var(--on-accent); color: var(--accent); border: var(--border) solid var(--on-accent); border-radius: var(--radius);
	transition: background-color 120ms, color 120ms;
}
/* The page's one request, and the way to the code beside it */
.cta--bar { grid-column: 1 / 7; height: 56px; padding: 0 calc(1em - var(--border)); font: var(--t-contact-mono); }
.cta--ghost { grid-column: 7 / -1; background: transparent; color: var(--on-accent); }
/* Button · Ghost: the same 40 px button in ink, on paper */
.cta--ink { background: transparent; color: var(--ink); border-color: var(--ink); }
@media (hover: hover) {
	.cta:hover { background: var(--ink); color: var(--paper); border-color: var(--ink); }
	/* With the ink accent the block is ink itself, and in the dark lime is as light as ink: there the buttons swap fill and
	   outline instead, or they would vanish */
	:is([data-accent='ink'], [data-theme='dark'][data-accent='lime']) .block .cta:hover { background: transparent; color: var(--on-accent); border-color: var(--on-accent); }
	:is([data-accent='ink'], [data-theme='dark'][data-accent='lime']) .block .cta--ghost:hover { background: var(--on-accent); color: var(--accent); }
}
/* As tall as the block: the buttons stand beside its bars, two columns each, and the last line on its foot */
.cv { grid-column: 9 / -1; display: flex; flex-direction: column; gap: var(--space-12); font: var(--t-text); color: var(--ink-85); }
.cv .label { color: var(--muted); }
.cv__links { display: grid; grid-template-columns: 1fr 1fr; gap: var(--space-12) var(--gutter); margin: auto 0 10px; }
.cv__links .cta { padding-inline: calc(14px - var(--border)); }
.cv__plain { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
.cv__plain a { color: inherit; }
@media (hover: hover) {
	.cv__plain a:hover { color: var(--ink); }
}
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
@media (hover: hover) { .colophon__foot a:hover { text-decoration: underline; } }

/* Two buttons side by side don't fit in four of these columns */
@media (max-width: 1199px) {
	.cv__links { grid-template-columns: 1fr; margin-bottom: 0; }
}
/* Mobile · Light: the title on two lines, an 18 px block with one full-width button, a one-line footer */
@media (max-width: 1023px) {
	.rule { padding-top: 12px; }
	.big { font: var(--t-m-contact); }
	.lower { margin-top: var(--space-16); row-gap: var(--space-16); }
	.block, .cv { grid-column: 1 / -1; }
	.block { padding: 18px; row-gap: 14px; }
	.block__text { font: var(--t-m-contact-mono); }
	.cta--bar { grid-column: 1 / -1; height: 48px; padding: 0 calc(16px - var(--border)); font: var(--t-m-contact-mono); }
	.cv__links { display: flex; flex-wrap: wrap; column-gap: var(--space-12); margin-top: 0; }
	.cv__links .cta { padding-inline: calc(16px - var(--border)); }
	.colophon { padding-bottom: 40px; }
	.colophon__line { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
	.colophon__line a { color: inherit; text-decoration: none; }
}
</style>
