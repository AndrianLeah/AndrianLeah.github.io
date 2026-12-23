import { expect, test as base, type Page } from '@playwright/test'

/** What the site keeps in the browser, set before the page opens */
export const saved = (page: Page, items: Record<string, string>) => page.addInitScript((entries) => {
	for (const [key, value] of entries) if (localStorage.getItem(key) === null) localStorage.setItem(key, value)
}, Object.entries(items))

/** GitHub's API refuses, as it may, in every tab of a test, and nothing else on its page may fail */
export const test = base.extend<{ problems: string[] }>({
	problems: [async ({ page, context }, use) => {
		const problems: string[] = []
		await context.route('https://api.github.com/**', (route) => route.fulfill({ status: 403, json: {} }))
		page.on('pageerror', (e) => problems.push(String(e)))
		page.on('console', (m) => { if (m.type() === 'error' && !m.location().url.includes('api.github.com')) problems.push(m.text()) })
		await use(problems)
		expect(problems).toEqual([])
	}, { auto: true }],
})
export { expect }
export const root = (page: Page) => page.locator('html')
