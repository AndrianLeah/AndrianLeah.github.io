// The app in one language, the same for the browser (main.ts) and for the prerendered pages (entry-server.ts).
import { createApp, createSSRApp } from 'vue'
import App from './App.vue'
import { provideContent } from './composables/content'
import { createContent, type Lang } from './data/content'

/** `prerendered`: the page's content is already there, or is being written, and the app takes it over */
export function createLandingApp(lang: Lang, prerendered = true) {
	const app = (prerendered ? createSSRApp : createApp)(App)
	provideContent(app, createContent(lang))
	return app
}
