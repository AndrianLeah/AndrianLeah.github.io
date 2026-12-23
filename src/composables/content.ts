// The page's content reaches the components through the app, so a test or the prerender can hand them either language.
import { inject, type App, type InjectionKey } from 'vue'
import type { Content, SectionId } from '../data/content'

const CONTENT: InjectionKey<Content> = Symbol('content')

export const provideContent = (app: App, content: Content) => app.provide(CONTENT, content)

export function useContent(): Content {
	const content = inject(CONTENT)
	if (!content) throw new Error('useContent() needs an app made by createLandingApp()')
	return content
}

/** The same, for tests that mount one component: `global: { provide: contentProvider(content) }` */
export const contentProvider = (content: Content) => ({ [CONTENT as symbol]: content })

/** A section's number and name, by the id its element carries */
export function useSection(id: SectionId) {
	const section = useContent().sections.find((s) => s.id === id)
	if (!section) throw new Error(`No section "${id}" in the texts`)
	return section
}
