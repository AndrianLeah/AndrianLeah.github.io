<script setup lang="ts">
import { COLOPHON, CV, GITHUB, LINKEDIN, SOURCE } from '../data/content'
</script>

<template>
	<section id="contact" class="wrap section">
		<div class="rule"><span class="label hide-m">06 / CONTACT</span></div>
		<h2 v-decode class="big display" data-redline>{{ 'Hiring\na UI lead?' }}</h2>
		<div class="grid12 lower">
			<div class="block">
				<p class="block__text hide-m">Open to full-time, fully remote roles as an employee.<br />Rimini, Italy — not relocating.</p>
				<p class="block__text only-m">Open to full-time, fully remote roles. Rimini, not relocating.</p>
				<div class="block__actions">
					<a class="cta" :href="LINKEDIN" target="_blank" rel="noopener">Write me on LinkedIn ↗</a>
					<a class="cta cta--ghost hide-m" :href="GITHUB" target="_blank" rel="noopener">GitHub ↗</a>
				</div>
			</div>
			<div class="cv">
				<span class="label">CV</span>
				<p>Download my CV as a PDF, one A4 page in this site's style:</p>
				<p class="cv__links">
					<a :href="CV.en" download>English ↓</a>
					<a :href="CV.it" download hreflang="it">Italiano ↓</a>
				</p>
				<p class="cv__plain">ATS version, one column: <a :href="CV.ats.en" download>English</a> · <a :href="CV.ats.it" download hreflang="it">Italiano</a></p>
			</div>
		</div>

		<footer class="colophon">
			<!-- Phones: one line -->
			<p class="colophon__line only-m">© {{ new Date().getFullYear() }} ANDRIAN LEAH · <a :href="SOURCE" target="_blank" rel="noopener">SOURCE ↗</a> · <a href="#top">TOP ↑</a></p>
			<div class="colophon__grid hide-m">
				<span class="colophon__title">COLOPHON</span>
				<p v-for="[k, v] in COLOPHON" :key="k"><b>{{ k }}</b>{{ v }}</p>
			</div>
			<div class="colophon__foot hide-m">
				<span>© {{ new Date().getFullYear() }} ANDRIAN LEAH</span>
				<a :href="SOURCE" target="_blank" rel="noopener">SOURCE ON GITHUB ↗</a>
				<a href="#top">BACK TO TOP ↑</a>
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
.block { grid-column: 1 / 9; display: flex; flex-direction: column; gap: var(--space-24); padding: 28px 28px 24px; background: var(--accent); color: var(--on-accent); border-radius: var(--radius); }
.block__text { font: var(--t-contact-mono); font-size: clamp(15px, 1.55vw, 22px); line-height: calc(32 / 22); text-transform: uppercase; }
.block__actions { display: flex; gap: var(--space-12); flex-wrap: wrap; }
/* Button · On accent and its outline: 12/16 padding with the border inside it, so both are 41 px */
.cta { padding: calc(12px - var(--border)) calc(16px - var(--border)); font: var(--t-ui-strong); text-transform: uppercase; text-decoration: none; background: var(--on-accent); color: var(--accent); border: var(--border) solid var(--on-accent); border-radius: var(--radius); }
.cta--ghost { background: transparent; color: var(--on-accent); }
.cta:hover { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.cv { grid-column: 9 / -1; display: flex; flex-direction: column; gap: var(--space-8); font: var(--t-text); color: var(--ink-85); }
.cv .label { color: var(--muted); }
.cv__links { display: flex; gap: 20px; font: var(--t-ui-strong); }
.cv__links a { color: var(--accent-text); text-decoration: none; }
.cv__links a:hover { text-decoration: underline; }
.cv__plain { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
.cv__plain a { color: inherit; }
.cv__plain a:hover { color: var(--ink); }

.colophon { margin-top: var(--section-gap); padding-bottom: 48px; }
.colophon__grid { display: grid; grid-template-columns: 204px repeat(4, 1fr); gap: var(--space-24); padding-top: var(--space-16); border-top: var(--border) solid var(--ink); font: var(--t-label); letter-spacing: var(--track-label); color: var(--ink-70); }
.colophon__title { font-weight: 600; color: var(--ink); }
.colophon__grid b { display: block; font-weight: 400; }
.colophon__foot { display: flex; justify-content: space-between; margin-top: 20px; font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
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
	.block__actions .cta { flex: 1; text-align: center; padding: calc(12px - var(--border)) calc(14px - var(--border)); font: var(--t-button); }
	.colophon { margin-top: var(--section-gap); padding-bottom: 40px; }
	.colophon__line { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
	.colophon__line a { color: inherit; text-decoration: none; }
}
</style>
