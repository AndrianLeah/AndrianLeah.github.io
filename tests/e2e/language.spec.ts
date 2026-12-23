// The switch between the two languages: the other page opens at the place you were at, column by column
import { type Page } from '@playwright/test'
import { expect, root, test } from './fixtures'

/** Pressed where it is: Playwright's own click may scroll first */
const press = async (page: Page) => {
	const box = (await page.locator('.lang a').boundingBox())!
	await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
}
/** A section on the screen, and where the top bar ends */
const stand = (page: Page, id: string) => page.evaluate((id) => {
	const { top, height } = document.getElementById(id)!.getBoundingClientRect()
	return { top, height, foot: document.querySelector('.bar')!.getBoundingClientRect().bottom }
}, id)
/** Scrolls until this much of a section is above the bar's foot, or its first line is this far below the window's top */
const read = async (page: Page, id: string, { through = 0, top }: { through?: number; top?: number }) => {
	await page.evaluate(() => document.fonts.ready)
	const now = await stand(page, id)
	await page.evaluate((by) => scrollBy({ top: by, behavior: 'instant' }), now.top + through * now.height - (top ?? now.foot))
	// The bar's counter says where you are, and the switch follows it
	await expect(page.locator('.lang a')).toHaveAttribute('href', new RegExp(`#${id}$`))
}
/** How far the line you were at is from where it stood, in px */
const off = async (page: Page, id: string, before: Awaited<ReturnType<typeof stand>>) => {
	const now = await stand(page, id)
	const through = Math.max(0, (before.foot - before.top) / before.height)
	return Math.abs(now.top + through * now.height - Math.max(before.top, before.foot))
}
/** Notes on every page of the test how it was revealed, and the crossing as it starts */
const watch = (page: Page) => page.addInitScript(() => {
	const seen = Object.assign(window, { seen: { revealed: false, crossed: false, bar: '', columns: [] as [number, number][] } }).seen
	addEventListener('pagereveal', ({ viewTransition }) => {
		seen.revealed = true
		let over = false
		void viewTransition?.finished.then(() => { over = true })
		const look = () => {
			const crossing = document.getAnimations().find((a) => (a.effect as KeyframeEffect).pseudoElement === '::view-transition-new(root)' && !(a instanceof CSSAnimation))
			if (!crossing) {
				if (!over) requestAnimationFrame(look)
				return
			}
			const outline = String((crossing.effect as KeyframeEffect).getKeyframes()[6]?.clipPath ?? '')
			const x = [...outline.matchAll(/([\d.]+)px (?:0|100)/g)].map((m) => Number(m[1]))
			seen.columns = Array.from({ length: x.length / 4 }, (_, i) => [x[i * 4]!, x[i * 4 + 2]!])
			seen.bar = getComputedStyle(document.querySelector('.bar')!).viewTransitionName
			seen.crossed = document.documentElement.matches(':active-view-transition-type(language)')
		}
		void viewTransition?.ready.then(look, () => {})
	})
})
interface Seen { revealed: boolean; crossed: boolean; bar: string; columns: [number, number][] }
const seen = async (page: Page) => {
	await expect.poll(() => page.evaluate(() => (window as unknown as { seen: Seen }).seen.revealed)).toBe(true)
	return page.evaluate(() => (window as unknown as { seen: Seen }).seen)
}
const still = (page: Page) => page.evaluate(() => !document.documentElement.matches(':active-view-transition'))

const WAYS = [['/', 'it', 'en'], ['/it/', 'en', 'it']] as const

for (const { name, use } of [
	{ name: 'on a desktop', use: { viewport: { width: 1440, height: 900 } } },
	{ name: 'on a phone', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
]) test.describe(name, () => {
	test.use(use)
	for (const [path, to, from] of WAYS) test(`from ${path} and back you stay on the line you were at`, async ({ page }) => {
		await page.goto(path)
		for (const { id, lang, ...at } of [{ id: 'guides', through: 0.4, lang: to }, { id: 'stack', top: 200, lang: from }]) {
			await read(page, id, at)
			const before = await stand(page, id)
			await press(page)
			await expect(root(page)).toHaveAttribute('lang', lang)
			await expect.poll(() => off(page, id, before)).toBeLessThan(3)
			// It stays there once everything has come in, and a reload has no section to go back to
			await page.waitForLoadState()
			await expect.poll(() => still(page)).toBe(true)
			expect(await off(page, id, before)).toBeLessThan(3)
			expect(new URL(page.url()).hash).toBe('')
		}
	})
})

for (const [path, to] of WAYS) test(`the ${to} page opens from the ${to === 'it' ? 'first' : 'last'} column, under the bar`, async ({ page }) => {
	await watch(page)
	await page.goto(path)
	expect((await seen(page)).crossed).toBe(false)
	await press(page)
	await expect(root(page)).toHaveAttribute('lang', to)
	await expect.poll(async () => (await seen(page)).crossed).toBe(true)
	const { bar, columns } = await seen(page)
	expect(bar).toBe('bar')
	expect(columns).toHaveLength(12)
	const open = columns.map(([left, right]) => right - left)
	const falling = (all: number[]) => all.every((wide, i) => i === 0 || wide <= all[i - 1]!)
	// The first and the last column are wider, with the page's margins
	expect(falling((to === 'it' ? open : open.toReversed()).slice(1, -1))).toBe(true)
	expect(to === 'it' ? columns[0]![0] : columns.at(-1)![1]).toBe(to === 'it' ? 0 : 1440)
	expect(to === 'it' ? open.at(-1) : open[0]).toBe(0)
	// And it ends, with the bar back in the page
	await expect.poll(() => still(page)).toBe(true)
	expect(await page.locator('.bar').evaluate((el) => getComputedStyle(el).viewTransitionName)).toBe('none')
})

test('any other way to a page just opens it, where the browser had it', async ({ page }) => {
	await watch(page)
	await page.goto('/it/')
	await read(page, 'guides', { through: 0.4 })
	const before = await page.evaluate(() => scrollY)
	await press(page)
	await expect(root(page)).toHaveAttribute('lang', 'en')
	await expect.poll(() => still(page)).toBe(true)
	await page.goBack()
	await expect(root(page)).toHaveAttribute('lang', 'it')
	expect((await seen(page)).crossed).toBe(false)
	await expect.poll(() => page.evaluate(() => scrollY)).toBeCloseTo(before, -1)
	await page.reload()
	expect((await seen(page)).crossed).toBe(false)
})

test('with reduced motion the page changes at once, at the same place', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await watch(page)
	await page.goto('/')
	await read(page, 'guides', { through: 0.4 })
	const before = await stand(page, 'guides')
	await press(page)
	await expect(root(page)).toHaveAttribute('lang', 'it')
	await expect.poll(() => off(page, 'guides', before)).toBeLessThan(3)
	expect((await seen(page)).crossed).toBe(false)
})

test('a page whose fonts are late is simply there, and answers', async ({ page }) => {
	await page.goto('/')
	await read(page, 'guides', { through: 0.4 })
	const before = await stand(page, 'guides')
	let arrive = () => {}
	const fonts = new Promise<void>((done) => { arrive = done })
	await page.route('**/*.woff2', async (route) => {
		await fonts
		await route.continue()
	})
	await press(page)
	await expect(root(page)).toHaveAttribute('lang', 'it')
	await expect.poll(() => still(page), { timeout: 2000 }).toBe(true)
	expect(await page.evaluate(() => document.fonts.status)).toBe('loading')
	expect((await stand(page, 'guides')).top).toBeLessThan(0)
	arrive()
	await expect.poll(() => off(page, 'guides', before)).toBeLessThan(3)
})

test('the keyboard gets there without moving the page, and stays on the switch', async ({ page }) => {
	await page.goto('/')
	await read(page, 'guides', { through: 0.4 })
	const before = await stand(page, 'guides')
	await page.locator('.bar__nav a').last().evaluate((el: HTMLElement) => el.focus({ preventScroll: true }))
	await page.keyboard.press('Tab')
	await expect(page.locator('.lang a')).toBeFocused()
	// A focus the page scrolls to sets off smoothly: long enough to see it go
	await page.waitForTimeout(300)
	expect(await stand(page, 'guides')).toEqual(before)
	await page.keyboard.press('Enter')
	await expect(root(page)).toHaveAttribute('lang', 'it')
	await expect.poll(() => off(page, 'guides', before)).toBeLessThan(3)
	await expect(page.locator('.lang a')).toBeFocused()
	expect(await page.locator('.lang a').evaluate((el) => el.matches(':focus-visible'))).toBe(true)
})

test('after the mouse, Tab goes on from the section you are at', async ({ page }) => {
	await page.goto('/it/')
	await read(page, 'guides', { through: 0.4 })
	await press(page)
	await expect(root(page)).toHaveAttribute('lang', 'en')
	await page.waitForLoadState()
	expect(await page.evaluate(() => document.activeElement === document.body)).toBe(true)
	await page.keyboard.press('Tab')
	expect(await page.evaluate(() => document.activeElement?.closest('section[id]')?.id)).toBe('guides')
})

test('in a new tab it opens on the section, and leaves nothing behind here', async ({ page, context }) => {
	await page.goto('/')
	await read(page, 'guides', { through: 0.4 })
	const [tab] = await Promise.all([context.waitForEvent('page'), page.locator('.lang a').click({ modifiers: ['ControlOrMeta'] })])
	await tab.waitForLoadState()
	expect(new URL(tab.url()).pathname + new URL(tab.url()).hash).toBe('/it/#guides')
	expect(await page.evaluate(() => sessionStorage.getItem('al-place'))).toBeNull()
})

test('a page that stops halfway for a second and a half is simply there, with nothing to say', async ({ page }) => {
	await page.goto('/')
	await page.route('**/held.js', async (route) => {
		await new Promise((done) => { setTimeout(done, 1500) })
		await route.fulfill({ contentType: 'text/javascript', body: 'document.currentScript.remove()' })
	})
	await page.route('**/it/', async (route) => {
		const response = await route.fetch()
		await route.fulfill({ response, body: (await response.text()).replace('<section id="guides"', '<script src="/held.js"></script><section id="guides"') })
	})
	await press(page)
	await expect(root(page)).toHaveAttribute('lang', 'it')
	await page.waitForLoadState()
	await expect(page.locator('#guides')).toBeAttached()
	expect(await still(page)).toBe(true)
})

test('the page answers while it crosses: the switch pressed again goes back', async ({ page }) => {
	await page.goto('/')
	await press(page)
	await page.waitForFunction(() => document.documentElement.matches(':active-view-transition-type(crossing)'), undefined, { polling: 'raf' })
	await press(page)
	await expect(page).toHaveURL(/:\d+\/$/)
	await expect(root(page)).toHaveAttribute('lang', 'en')
})
