<script setup lang="ts">
import { onBeforeUnmount, onMounted, type Component } from 'vue'
import AboutSection from './components/AboutSection.vue'
import ContactSection from './components/ContactSection.vue'
import GridOverlay from './components/GridOverlay.vue'
import GuidesSection from './components/GuidesSection.vue'
import HeroSection from './components/HeroSection.vue'
import Redlines from './components/Redlines.vue'
import StackSection from './components/StackSection.vue'
import TopBar from './components/TopBar.vue'
import WorkflowSection from './components/WorkflowSection.vue'
import WorkSection from './components/WorkSection.vue'
import { useContent } from './composables/content'
import { loadLive } from './composables/github'
import { initParams } from './composables/params'
import { watchCrossings } from './composables/repaint'
import { smoothLinks, watchSections } from './composables/sections'
import type { SectionId } from './data/content'

const { ui, sections } = useContent()

/** Each section's component; the order is the texts' own (`sections` in text.en.ts) */
const SECTIONS: Record<SectionId, Component> = {
	top: HeroSection,
	work: WorkSection,
	workflow: WorkflowSection,
	guides: GuidesSection,
	stack: StackSection,
	about: AboutSection,
	contact: ContactSection,
}

const stops: (() => void)[] = []
onMounted(() => {
	stops.push(initParams(), watchCrossings(), watchSections(sections))
	void smoothLinks()
	void loadLive()
})
onBeforeUnmount(() => stops.forEach((stop) => stop()))
</script>

<template>
	<a class="skip" href="#main">{{ ui.skip }}</a>
	<TopBar />
	<div class="page">
		<GridOverlay />
		<main id="main">
			<component :is="SECTIONS[section.id]" v-for="section in sections" :key="section.id" />
		</main>
	</div>
	<Redlines />
</template>

<style scoped>
.page { position: relative; }
main { position: relative; z-index: 1; }
</style>
