<script setup lang="ts">
import { useContent } from '../../composables/content'
import { live } from '../../composables/github'

const { guides, web } = useContent()
</script>

<template>
	<div class="more">
		<div class="part-head"><h3 class="label">{{ guides.also }}</h3><span class="label">{{ guides.live }}</span></div>
		<a v-for="project in web" :key="project.repo" class="grid12 ruled more__row" :href="project.href" target="_blank" rel="noopener">
			<span class="more__id">
				<span class="more__num">{{ project.number }}</span>
				<img :src="project.icon" alt="" width="36" height="36" loading="lazy" />
				<span class="more__name display">{{ project.name }}</span>
			</span>
			<span class="more__text">{{ project.text }}</span>
			<span class="more__tags">{{ project.tags }}<template v-if="live[project.repo].stars"> · ★ {{ live[project.repo].stars }}</template></span>
			<span class="more__go">{{ project.opens }}</span>
		</a>
	</div>
</template>

<style scoped>
.more { margin-top: var(--space-40); }
/* Project row component, on the page's columns: the project on 1–4, its words on 5–9, its tags from 10 */
.more__row {
	align-items: center; padding: 14px 0; text-decoration: none; border-radius: var(--radius);
	transition: background-color 140ms, color 140ms;
}
.more__id { grid-column: span 4; display: flex; align-items: center; gap: var(--space-24); padding-left: var(--space-16); }
.more__num { font: var(--t-ui); color: var(--muted); }
.more__name { font: var(--t-page); }
.more__text { grid-column: span 5; font: var(--t-text); color: var(--ink-85); }
.more__tags { grid-column: span 2; font: var(--t-label); letter-spacing: var(--track-label); }
.more__go { justify-self: end; padding-right: var(--space-16); white-space: nowrap; font: var(--t-ui-strong); color: var(--accent-text); }
.more__row:focus-visible { background: var(--accent); color: var(--on-accent); }
.more__row:focus-visible :is(.more__num, .more__text, .more__go) { color: inherit; }
.more__row:focus-visible .more__num { opacity: var(--soft); }
.more__row:focus-visible .more__text { opacity: max(0.9, var(--soft)); }
@media (hover: hover) {
	.more__row:hover { background: var(--accent); color: var(--on-accent); }
	.more__row:hover :is(.more__num, .more__text, .more__go) { color: inherit; }
	.more__row:hover .more__num { opacity: var(--soft); }
	.more__row:hover .more__text { opacity: max(0.9, var(--soft)); }
}
</style>
