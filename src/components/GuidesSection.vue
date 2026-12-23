<script setup lang="ts">
// My own projects: the field guides on a shelf, the Android TV apps on the TV they live on, the rest as rows
import { useContent } from '../composables/content'
import BookShelf from './guides/BookShelf.vue'
import ProjectRows from './guides/ProjectRows.vue'
import SectionBlock from './SectionBlock.vue'
import TvSet from './tv/TvSet.vue'

const { guides } = useContent()
</script>

<template>
	<SectionBlock id="guides" :title="guides.title" :note="guides.note">
		<BookShelf />
		<TvSet />
		<ProjectRows class="hide-m" />
	</SectionBlock>
</template>
