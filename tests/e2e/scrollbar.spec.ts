// A mouse's scrollbar takes room in the window, which Playwright hides: here it shows. In a file of its own, as it needs
// its own browser.
import { expect, test } from './fixtures'

test.use({ launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] }, viewport: { width: 720, height: 700 } })

test('a sheet opens without moving the page behind it', async ({ page }) => {
	await page.goto('/')
	/** Where the bar's last control ends, and how wide the page is */
	const wide = () => page.evaluate(() => [document.querySelector('.bar__menu')!.getBoundingClientRect().right, document.body.clientWidth])
	const before = await wide()
	expect(before[1]).toBeLessThan(720)
	await page.locator('.bar__menu').click()
	await expect(page.getByRole('dialog')).toBeVisible()
	expect(await wide()).toEqual(before)
	await page.keyboard.press('Escape')
	expect(await wide()).toEqual(before)
})

for (const path of ['/', '/it/']) test(`the TV's apps keep off their lines in the narrowest window beside it, at ${path}`, async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 800 })
	await page.goto(path)
	await page.evaluate(() => document.fonts.ready)
	expect(await page.evaluate(() => document.documentElement.clientWidth)).toBeLessThan(1280)
	const air = await page.locator('.tv-set__app').evaluateAll((all) => all.map((row) => row.firstElementChild!.getBoundingClientRect().top - row.getBoundingClientRect().top))
	for (const px of air) expect(px).toBeGreaterThanOrEqual(4)
	// The list ends on the table
	const [last, table] = await page.locator('.tv-set__app:last-child, .tv-set__table').evaluateAll((all) => all.map((el) => el.getBoundingClientRect()).map(({ top, bottom }, i) => (i ? top : bottom)))
	expect(last).toBeCloseTo(table!, 0)
})
