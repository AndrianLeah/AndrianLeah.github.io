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
