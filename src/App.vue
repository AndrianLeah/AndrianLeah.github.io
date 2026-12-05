<script setup lang="ts">
import { onMounted } from 'vue'
import TopBar from './components/TopBar.vue'
import GridOverlay from './components/GridOverlay.vue'
import HeroSection from './components/HeroSection.vue'
import WorkSection from './components/WorkSection.vue'
import WorkflowSection from './components/WorkflowSection.vue'
import GuidesSection from './components/GuidesSection.vue'
import StackSection from './components/StackSection.vue'
import AboutSection from './components/AboutSection.vue'
import ContactSection from './components/ContactSection.vue'
import Redlines from './components/Redlines.vue'
import { initParams } from './composables/params'
import { watchSections } from './composables/motion'
import { loadLive } from './composables/github'
import { UI } from './data/content'

initParams()
onMounted(() => {
	watchSections()
	loadLive()
})
</script>

<template>
	<a class="skip" href="#main">{{ UI.skip }}</a>
	<TopBar />
	<div class="page">
		<GridOverlay />
		<main id="main">
			<HeroSection />
			<WorkSection />
			<WorkflowSection />
			<GuidesSection />
			<StackSection />
			<AboutSection />
			<ContactSection />
		</main>
	</div>
	<Redlines />
</template>

<style scoped>
.page { position: relative; }
main { position: relative; z-index: 1; }
</style>
