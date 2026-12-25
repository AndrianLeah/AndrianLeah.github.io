// What a visitor gets before, and without, the app
import { expect, root, saved, test } from './fixtures'

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false })
	for (const [path, heading] of [['/', 'Work at'], ['/it/', 'Lavoro in']] as const) test(`${path} has its whole content`, async ({ page }) => {
		await page.goto(path)
		await expect(page.locator('main > section')).toHaveCount(7)
		await expect(page.locator('h1')).toBeVisible()
		await expect(page.locator('#work h2')).toContainText(heading)
		await expect(page.locator('#contact a[href^="https://www.linkedin.com"]').first()).toBeVisible()
	})
})

test.describe('the language', () => {
	test.use({ locale: 'it-IT' })
	test('is the browser\'s, with the query and the section kept', async ({ page }) => {
		await page.goto('/?ref=cv#stack')
		await expect(page).toHaveURL(/\/it\/\?ref=cv#stack$/)
		await expect(root(page)).toHaveAttribute('lang', 'it')
	})
	test('is the one chosen, afterwards', async ({ page }) => {
		await page.goto('/it/')
		await page.getByRole('link', { name: 'EN', exact: true }).click()
		await expect(root(page)).toHaveAttribute('lang', 'en')
		await page.goto('/')
		await expect(root(page)).toHaveAttribute('lang', 'en')
	})
	test('is the chosen one in a new tab too', async ({ page, context }) => {
		await page.goto('/it/')
		const [tab] = await Promise.all([context.waitForEvent('page'), page.getByRole('link', { name: 'EN', exact: true }).click({ button: 'middle' })])
		await tab.waitForLoadState()
		await expect(root(tab)).toHaveAttribute('lang', 'en')
	})
})

test('the saved look is there before the app', async ({ page }) => {
	await saved(page, { 'al-params': JSON.stringify({ theme: 'dark', accent: 'lime', radius: '8' }) })
	await page.route('**/assets/main-*.js', (route) => route.abort())
	page.removeAllListeners('console')
	await page.goto('/')
	for (const [name, value] of [['theme', 'dark'], ['accent', 'lime'], ['radius', '8']] as const) await expect(root(page)).toHaveAttribute(`data-${name}`, value)
	await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#0c0c0c')
})

test('hardly anything moves while the page loads, and nothing as its titles come in', async ({ page }) => {
	await page.addInitScript(() => {
		Object.assign(window, { shift: 0 })
		new PerformanceObserver((list) => {
			for (const entry of list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[]) if (!entry.hadRecentInput) (window as unknown as { shift: number }).shift += entry.value
		}).observe({ type: 'layout-shift', buffered: true })
	})
	const shift = () => page.evaluate(() => (window as unknown as { shift: number }).shift)
	await page.goto('/it/')
	await page.evaluate(() => document.fonts.ready)
	await page.waitForTimeout(500)
	const loaded = await shift()
	expect(loaded).toBeLessThan(0.05)
	for (const id of ['work', 'workflow', 'guides', 'stack', 'about', 'contact']) {
		await page.locator(`#${id}`).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }))
		await page.waitForTimeout(450)
	}
	expect(await shift() - loaded).toBeLessThan(0.003)
})

test('paper prints the whole page in light', async ({ page }) => {
	await saved(page, { 'al-params': '{"theme":"dark"}' })
	await page.goto('/')
	await page.emulateMedia({ media: 'print' })
	expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(255, 255, 255)')
	await expect(page.locator('.bar')).toBeHidden()
	await expect(page.locator('.tv').first()).toBeHidden()
	await expect(page.locator('.face--back').first()).toBeHidden()
})

// A4 and A3 on their side, in the browser's own margins
for (const width of [1047, 1511]) test(`paper keeps the TV's apps together, off their lines, ${width} px`, async ({ page }) => {
	await page.setViewportSize({ width, height: 740 })
	await page.emulateMedia({ media: 'print' })
	await page.goto('/')
	const { rows, table } = await page.locator('.tv-set').evaluate((el) => ({
		rows: [...el.querySelectorAll('.tv-set__app')].map((row) => {
			const [box, first, last] = [row, row.firstElementChild!, row.lastElementChild!].map((part) => part.getBoundingClientRect())
			return { top: box!.top, bottom: box!.bottom, over: first!.top - box!.top, under: box!.bottom - last!.bottom }
		}),
		table: el.querySelector('.tv-set__table')!.getBoundingClientRect().top,
	}))
	expect(rows).toHaveLength(4)
	expect(rows.every(({ top }) => top >= table) || rows.every(({ bottom }) => bottom <= table + 1)).toBe(true)
	for (const { over, under } of rows) expect(Math.min(over, under)).toBeGreaterThanOrEqual(16)
})
