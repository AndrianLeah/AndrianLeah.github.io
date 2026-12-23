<script setup lang="ts">
// The other language, at the place you are reading (composables/place.ts); the link itself says the section, whose ids
// the pages share. Following it keeps the choice, so / then opens it whatever the browser's language
// (src/boot/language.js).
import { computed } from 'vue'
import { useContent } from '../composables/content'
import { useLeaving } from '../composables/place'
import { currentSection } from '../composables/sections'
import { LANGS } from '../data/content'

const { lang, ui } = useContent()
const follow = useLeaving()
const anchor = computed(() => (currentSection.value === 'top' ? '' : `#${currentSection.value}`))
</script>

<template>
	<!-- The current one in brackets, as the parameters panel marks its values -->
	<nav class="lang" :aria-label="ui.language">
		<template v-for="other in LANGS" :key="other.lang">
			<span v-if="other.lang === lang" aria-current="page">[{{ other.label }}]</span>
			<a v-else :href="other.path + anchor" :hreflang="other.lang" :lang="other.lang" @click="follow($event, other.lang)">{{ other.label }}</a>
		</template>
	</nav>
</template>

<style scoped>
.lang { display: flex; align-items: baseline; gap: 1ch; font: var(--t-ui-strong); }
.lang a { text-decoration: none; padding: 6px 0; }
@media (hover: hover) { .lang a:hover { text-decoration: underline; text-underline-offset: 3px; } }
/* Phones: smaller beside the badge, so the bar keeps one line; the tap area 44 px tall and 5 px wider each side */
@media (max-width: 1023px) {
	.lang { font: var(--t-label-strong); letter-spacing: var(--track-label); gap: 0.6ch; }
	.lang a { position: relative; }
	.lang a::after { content: ''; position: absolute; left: -5px; right: -5px; top: 50%; height: 44px; transform: translateY(-50%); }
}
</style>
