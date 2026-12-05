<script setup lang="ts">
import { COLOPHON, CV, GITHUB, LINKEDIN, SOURCE } from '../data/content'
</script>

<template>
	<section id="contact" class="wrap section">
		<div class="rule"><span class="label">06 / CONTACT</span></div>
		<h2 v-decode class="big display" data-redline>Hiring a UI lead?</h2>
		<div class="grid12 lower">
			<div class="block">
				<p class="block__text">Open to full-time, fully remote roles as an employee.<br />Rimini, Italy — not relocating.</p>
				<div class="block__actions">
					<a class="cta" :href="LINKEDIN" target="_blank" rel="noopener">Write me on LinkedIn ↗</a>
					<a class="cta cta--ghost" :href="GITHUB" target="_blank" rel="noopener">GitHub ↗</a>
				</div>
			</div>
			<div class="cv">
				<span class="label">CV</span>
				<p>Download my CV as a PDF, one A4 page in this site's style:</p>
				<p class="cv__links">
					<a :href="CV.en" download>English ↓</a>
					<a :href="CV.it" download hreflang="it">Italiano ↓</a>
				</p>
				<p class="cv__plain">Plain version, one column: <a :href="CV.plain.en" download>English</a> · <a :href="CV.plain.it" download hreflang="it">Italiano</a></p>
			</div>
		</div>

		<footer class="colophon">
			<div class="colophon__grid">
				<span class="colophon__title">COLOPHON</span>
				<p v-for="[k, v] in COLOPHON" :key="k"><b>{{ k }}</b>{{ v }}</p>
			</div>
			<div class="colophon__foot">
				<span>© {{ new Date().getFullYear() }} ANDRIAN LEAH</span>
				<a :href="SOURCE" target="_blank" rel="noopener">SOURCE ON GITHUB ↗</a>
				<a href="#top">BACK TO TOP ↑</a>
			</div>
		</footer>
	</section>
</template>

<style scoped>
.section { padding-top: var(--section-gap); }
.rule { padding-top: 16px; border-top: 2px solid var(--ink); }
.big { font-size: min(14.2vw, 204px); line-height: 0.93; letter-spacing: -0.01em; white-space: nowrap; }
.lower { align-items: start; row-gap: 24px; }
.block { grid-column: 1 / 9; display: flex; flex-direction: column; gap: 24px; padding: 28px; background: var(--accent); color: var(--on-accent); border-radius: var(--radius); }
.block__text { font: 600 clamp(15px, 1.55vw, 22px) / 1.45 var(--mono); text-transform: uppercase; }
.block__actions { display: flex; gap: 12px; flex-wrap: wrap; }
.cta { padding: 12px 16px; font: 600 13px var(--mono); text-transform: uppercase; text-decoration: none; background: var(--on-accent); color: var(--accent); border: 1.5px solid var(--on-accent); border-radius: var(--radius); }
.cta--ghost { background: transparent; color: var(--on-accent); }
.cta:hover { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.cv { grid-column: 9 / -1; display: flex; flex-direction: column; gap: 8px; font-size: 15px; line-height: 23px; }
.cv__links { display: flex; gap: 20px; font: 600 13px var(--mono); }
.cv__links a { color: var(--accent-text); text-decoration: none; }
.cv__links a:hover { text-decoration: underline; }
.cv__plain { font: 400 11px/17px var(--mono); color: var(--muted); }
.cv__plain a { color: inherit; }
.cv__plain a:hover { color: var(--ink); }

.colophon { margin-top: var(--section-gap); padding-bottom: 48px; }
.colophon__grid { display: grid; grid-template-columns: 204px repeat(4, 1fr); gap: 24px; padding-top: 16px; border-top: 1.5px solid var(--ink); font: 400 11px/17px var(--mono); color: color-mix(in srgb, var(--ink) 70%, transparent); }
.colophon__title { font-weight: 600; letter-spacing: 0.12em; color: var(--ink); }
.colophon__grid b { display: block; font-weight: 400; color: var(--muted); }
.colophon__foot { display: flex; justify-content: space-between; margin-top: 20px; font: 400 11px var(--mono); color: var(--muted); }
.colophon__foot a { color: var(--ink); text-decoration: none; }
.colophon__foot a:hover { text-decoration: underline; }

@media (max-width: 1023px) {
	.big { font-size: 22vw; white-space: normal; }
	.block, .cv { grid-column: 1 / -1; }
	.block { padding: 18px; }
	.colophon__grid { grid-template-columns: 1fr 1fr; }
	.colophon__title { grid-column: 1 / -1; }
	.colophon__foot { flex-wrap: wrap; gap: 12px; }
}
</style>
