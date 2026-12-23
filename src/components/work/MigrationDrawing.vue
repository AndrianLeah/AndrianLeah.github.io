<script setup lang="ts">
// Card C: the Media Downloader's move from Electron to Tauri. Phones get a strip: the two names, side by side
import { useContent } from '../../composables/content'

const { work: { visual } } = useContent()
</script>

<template>
	<div class="migration">
		<div class="migration__box"><b>ELECTRON</b><span class="hide-m">v1 · TypeScript</span></div>
		<span class="migration__arrow">↓</span>
		<div class="migration__box migration__box--new"><b>TAURI + RUST</b><span class="hide-m">v2 · CLI · server · MCP</span></div>
		<div class="migration__facts hide-m"><span v-for="fact in visual.facts" :key="fact">{{ fact }}</span></div>
	</div>
</template>

<style scoped>
/* The facts end where Card A's squares stand */
.migration { display: flex; flex-direction: column; height: 212px; padding: 28px 28px 0; }
.migration__box { flex: none; display: flex; justify-content: space-between; align-items: center; height: 48px; padding: 0 13px; border: 1px dashed var(--ink); font: var(--t-ui-strong); white-space: nowrap; }
.migration__box span { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
.migration__box--new { height: 72px; padding: 0 14px; border: 0; background: var(--accent); color: var(--on-accent); }
.migration__box--new span { color: inherit; opacity: var(--soft); }
.migration__arrow { flex: none; padding-left: 12px; font: 400 26px/32px var(--sans); }
/* A dot between two facts takes the room of a space on each side, and less where the line is short of it */
.migration__facts { display: flex; margin-top: auto; font: var(--t-label); letter-spacing: var(--track-label); white-space: nowrap; }
.migration__facts > * { display: contents; }
.migration__facts > * + *::before { content: '·'; flex: 0 1 3.4ch; text-align: center; }
/* Narrower desktops: the small lines go under the names, and the first two facts are level with Card A's numbers */
@media (min-width: 1024px) and (max-width: 1279px) {
	.migration { height: 230px; }
	.migration__box { flex-direction: column; justify-content: center; align-items: flex-start; gap: var(--space-2); height: 60px; }
	.migration__box--new { height: 84px; }
	.migration__facts > :last-child { display: none; }
}
@media (max-width: 1023px) {
	.migration { flex-direction: row; align-items: center; height: 100%; padding: 0 var(--space-16); }
	.migration__box { flex: 3 0 auto; height: 44px; }
	.migration__box--new { flex-grow: 4; }
	/* The one arrow of the page's own font, turned */
	.migration__arrow { flex: 0 1 42px; padding: 0; text-align: center; rotate: -90deg; }
}
</style>
