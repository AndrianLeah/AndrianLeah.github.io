// The page's own motion, in a real browser: what the hand turns, what the scroll draws, what rests
import type { Page } from '@playwright/test'
import { expect, root, test } from './fixtures'

const centre = (el: HTMLElement | SVGElement) => el.scrollIntoView({ block: 'center', behavior: 'instant' })

test.describe('the first page of a visit', () => {
	/** Whether this page drew its grid, though it may be over */
	const drew = (page: Page) => page.evaluate(() => (window as unknown as { drew: boolean }).drew)
	test.beforeEach(({ page }) => page.addInitScript(() => {
		const seen = Object.assign(window, { drew: false })
		new MutationObserver(() => { seen.drew ||= document.documentElement?.dataset.drawing !== undefined }).observe(document, { subtree: true, attributeFilter: ['data-drawing'] })
	}))

	test('draws its grid, then its measurements, and the next one is simply there', async ({ page }) => {
		await page.goto('/')
		expect(await drew(page)).toBe(true)
		await expect(root(page)).not.toHaveAttribute('data-drawing')
		await expect(page.locator('.hud')).not.toHaveClass(/is-drawing/)
		await expect(page.locator('.hud__cap')).toHaveText('CAP 272')
		await page.reload()
		expect(await drew(page)).toBe(false)
		await page.goto('/it/')
		expect(await drew(page)).toBe(false)
	})
	test('has its content from the first paint and its lines without the app', async ({ page }) => {
		await page.route('**/assets/main-*.js', (route) => route.abort())
		page.removeAllListeners('console')
		await page.addInitScript(() => {
			const seen = Object.assign(window, { down: 0 })
			document.addEventListener('animationend', ({ target }) => { if ((target as Element).matches('.overlay__col')) seen.down++ })
		})
		await page.goto('/')
		await expect.poll(() => page.evaluate(() => (window as unknown as { down: number }).down)).toBe(12)
		// The largest thing on the page, the name, came with the first paint
		const [first, largest] = await page.evaluate(() => new Promise<[number, number]>((done) => new PerformanceObserver((list) => done([performance.getEntriesByName('first-contentful-paint')[0]!.startTime, list.getEntries().at(-1)!.startTime])).observe({ type: 'largest-contentful-paint', buffered: true })))
		expect(largest).toBe(first)
	})
	test('leaves the lines you are looking at, further down', async ({ page }) => {
		await page.goto('/#stack')
		expect(await drew(page)).toBe(false)
	})
	test.describe('in Italian', () => {
		test.use({ locale: 'it-IT' })
		test('is the one the language takes you to', async ({ page }) => {
			await page.goto('/')
			await expect(page).toHaveURL(/\/it\/$/)
			await expect.poll(() => drew(page)).toBe(true)
		})
	})
	test('cuts to the live crosshair when the pointer moves first', async ({ page }) => {
		// Held back, so there is time to move
		await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => document.head.append(Object.assign(document.createElement('style'), { textContent: '.overlay__col::before { animation-duration: 30s !important }' }))))
		await page.goto('/')
		await expect(page.locator('.hud')).toHaveClass(/is-drawing/)
		await expect(page.locator('.hud__readout')).toBeHidden()
		await page.mouse.move(660, 400)
		await expect(page.locator('.hud__readout')).toHaveText(/^X 0660 {2}Y 0400/)
		await expect(page.locator('.hud__cap')).toBeVisible()
	})
})

test('a book turns in the hand and a click still turns it', async ({ page }) => {
	await page.goto('/')
	const book = page.locator('.book').nth(1)
	await book.evaluate(centre)
	const box = (await book.boundingBox())!
	const y = box.y + box.height * 0.8
	const angle = () => book.locator('.book__inner').evaluate((el) => {
		const { m11, m13 } = new DOMMatrix(getComputedStyle(el).transform)
		return Math.round((Math.atan2(-m13, m11) * 180) / Math.PI)
	})
	await page.mouse.move(box.x + box.width * 0.9, y)
	await page.mouse.down()
	await page.mouse.move(box.x + box.width * 0.86, y)
	await page.mouse.move(box.x + box.width * 0.56, y, { steps: 6 })
	expect(Math.abs(await angle())).toBeGreaterThan(40)
	expect(Math.abs(await angle())).toBeLessThan(70)
	await page.mouse.move(box.x + box.width * 0.2, y, { steps: 6 })
	await page.mouse.up()
	await expect(book).toHaveClass(/is-flipped/)
	await expect.poll(async () => Math.abs(await angle())).toBe(180)
	// The back's links stay links, and its button turns it to the front
	await expect(book.getByRole('link', { name: /GitHub/ })).toBeVisible()
	await book.locator('.b-turn').click()
	await expect(book).not.toHaveClass(/is-flipped/)
	await expect.poll(async () => Math.abs(await angle())).toBe(0)
	await book.locator('.face--front').click()
	await expect(book).toHaveClass(/is-flipped/)
})

test('a title is there at once and the scroll draws its measurement, both ways', async ({ page }) => {
	await page.goto('/')
	const title = page.locator('#stack .sh__head')
	const at = (y: number) => title.evaluate((el, top) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - top, behavior: 'instant' }), y)
	/** How much of the line is out, from 0 to 1 */
	const drawn = () => title.locator('.sh__line i').evaluate((el) => {
		const out = el.getBoundingClientRect().right - el.parentElement!.getBoundingClientRect().left
		return Math.round((out / el.parentElement!.offsetWidth) * 10) / 10
	})
	await at(800)
	await expect.poll(drawn).toBe(0)
	await expect(title.locator('h2')).toHaveText('04 / Stack')
	await at(300)
	await expect.poll(drawn).toBe(1)
	await expect(title.locator('b')).toHaveText(/^\d COLUMNS$/)
	await expect(title.locator('b')).toHaveCSS('opacity', '1')
	await at(660)
	await expect.poll(drawn).toBeLessThan(0.6)
	// A margin note, gone with them
	await page.evaluate(() => { document.documentElement.dataset.notes = 'off' })
	await expect(title.locator('.sh__size')).toBeHidden()
})

test('a title\'s measurement is simply there with reduced motion', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.goto('/')
	expect(await page.locator('#stack .sh__line i').evaluate((el) => getComputedStyle(el).transform)).toBe('none')
})

test('a title\'s measurements start and end where it does', async ({ page }) => {
	await page.goto('/')
	const title = page.locator('#stack h2')
	await title.evaluate(centre)
	const ends = (css: string) => page.locator(css).evaluate((el) => { const { left, right } = el.getBoundingClientRect(); return [left, right].map(Math.round) })
	const line = await ends('#stack .sh__line')
	expect(line[0]).toBe(48)
	expect(line).toEqual(await ends('#stack h2'))
	await title.hover()
	expect(await ends('.rl')).toEqual(line)
	// The headline's own is the whole grid's
	await page.locator('#contact h2').evaluate(centre)
	await page.locator('#contact h2').hover()
	expect(await ends('.rl')).toEqual([48, 1392])
	await expect(page.locator('.rl')).toContainText('1344 · 12 COLUMNS')
})

test('a sheet rises from under the screen and goes back down before it closes', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/')
	const sheet = page.locator('dialog').first()
	/** Where its top is, a few frames after a press */
	const after = (press: string) => page.evaluate(async (button) => {
		document.querySelector<HTMLElement>(button)!.click()
		for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame)
		return document.querySelector('dialog')!.getBoundingClientRect().top
	}, press)
	const rising = await after('.bar__menu')
	expect(rising).toBeGreaterThan(380)
	await expect.poll(async () => (await sheet.boundingBox())?.y).toBe(380)
	const falling = await after('dialog button')
	expect(falling).toBeGreaterThan(380)
	expect(falling).toBeLessThan(844)
	await expect(sheet).toBeHidden()
})

/** What crosses the page now */
const crossing = (page: Page) => page.evaluate(() => document.getAnimations().filter((a) => (a.effect as KeyframeEffect).pseudoElement?.startsWith('::view-transition')).length)

test('a new accent crosses the page and leaves it answering', async ({ page }) => {
	// Tall enough for the bar and the panel at once
	await page.setViewportSize({ width: 1440, height: 1250 })
	await page.goto('/')
	await page.evaluate(() => document.fonts.ready)
	/** Pressed where it is, at once: Playwright's own click waits until nothing covers it */
	const at = async (css: string) => { const { x, y, width, height } = (await page.locator(css).filter({ visible: true }).first().boundingBox())!; return [x + width / 2, y + height / 2] as const }
	const [red, lime, work] = [await at('.swatch--red'), await at('.swatch--lime'), await at('.bar__nav a')]
	await page.mouse.click(...red)
	await expect.poll(() => crossing(page), { intervals: [10] }).toBeGreaterThan(0)
	// Pressed again before the first has crossed: the second is there, with focus on what was pressed
	await page.mouse.click(...lime)
	await expect(root(page)).toHaveAttribute('data-accent', 'lime')
	await expect(page.locator('.swatch--lime').filter({ visible: true })).toBeFocused()
	await expect.poll(() => crossing(page), { intervals: [10] }).toBeGreaterThan(0)
	await page.mouse.click(...work)
	await expect(page).toHaveURL(/#work$/)
	await expect.poll(() => crossing(page)).toBe(0)
})

test('a sheet closes while its new theme is still crossing', async ({ browser }) => {
	const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, locale: 'en-US' })
	await page.goto('/')
	await page.locator('.bar__params').tap()
	const sheet = page.getByRole('dialog')
	const at = async (name: string) => { const { x, y, width, height } = (await sheet.getByRole('button', { name }).boundingBox())!; return [x + width / 2, y + height / 2] as const }
	await expect.poll(async () => (await sheet.boundingBox())?.y).toBe(844 - 368)
	const [dark, close] = [await at('DARK'), await at('✕')]
	await page.touchscreen.tap(...dark)
	await expect.poll(() => crossing(page), { intervals: [10] }).toBeGreaterThan(0)
	await page.touchscreen.tap(...close)
	await expect(sheet).toBeHidden()
	await expect(root(page)).toHaveAttribute('data-theme', 'dark')
	await page.close()
})

test('a new theme falls down the page, from the column pressed', async ({ page }) => {
	await page.goto('/')
	await page.getByRole('region', { name: /parameters/i }).first().getByRole('button', { name: 'DARK' }).click()
	/** Each column of the outline a fifth of the way: its left edge and how far down it is, in % */
	const columns = () => page.evaluate(() => {
		const crossing = document.getAnimations().find((a) => (a.effect as KeyframeEffect).pseudoElement === '::view-transition-new(root)')
		const outline = String((crossing?.effect as KeyframeEffect | undefined)?.getKeyframes()[6]?.clipPath ?? '')
		return [...outline.matchAll(/([\d.]+)px ([\d.]+)%/g)].filter((_, i) => i % 2 === 0).map(([, x, down]) => ({ x: Number(x), down: Number(down) }))
	})
	await expect.poll(columns, { intervals: [10] }).toHaveLength(12)
	const fallen = await columns()
	expect(fallen[0]).toEqual({ x: 0, down: 0 })
	const first = fallen.findIndex(({ down }) => down === Math.max(...fallen.map((column) => column.down)))
	const pressed = (await page.getByRole('button', { name: 'DARK' }).first().boundingBox())!
	expect(fallen[first]!.x).toBeLessThan(pressed.x + pressed.width / 2)
	expect(fallen[first + 1]?.x ?? 1440).toBeGreaterThan(pressed.x + pressed.width / 2 - 24)
	await expect(root(page)).toHaveAttribute('data-theme', 'dark')
})

test('the block slides to a chapter pressed, and marks exactly its row', async ({ page }) => {
	await page.goto('/')
	const [block, tabs] = [page.locator('.wf__block'), page.locator('[role="tab"]')]
	/** How far the block's cut is from a row, in pixels */
	const off = (i: number) => block.evaluate((el, n) => {
		const box = el.getBoundingClientRect(), row = document.querySelectorAll('[role="tab"]')[n]!.getBoundingClientRect()
		const [top, bottom = top] = [...getComputedStyle(el).clipPath.matchAll(/([\d.]+)% \+ 0\.5px/g)].map(([, share]) => Number(share) / 100 * box.height)
		return Math.round(Math.max(Math.abs(box.top + top! - row.top), Math.abs(box.bottom - bottom! - row.bottom)))
	}, i)
	await tabs.nth(4).evaluate(centre)
	expect(await tabs.nth(4).evaluate(async (tab: HTMLElement) => {
		tab.click()
		await new Promise(requestAnimationFrame)
		return document.querySelector('.wf__block')!.getAnimations().length
	})).toBe(1)
	await tabs.nth(4).focus()
	await expect.poll(() => off(4)).toBe(0)
	await page.keyboard.press('ArrowUp')
	expect(await block.evaluate((el) => el.getAnimations().length)).toBe(0)
	expect(await off(3)).toBe(0)
})

test('the panel turns with the block, and what is below never moves', async ({ page }) => {
	// Where the texts are longest for their room
	await page.setViewportSize({ width: 1024, height: 900 })
	await page.goto('/it/')
	await page.evaluate(() => document.fonts.ready)
	const tabs = page.locator('[role="tab"]')
	await tabs.nth(2).evaluate(centre)
	const still = () => page.evaluate(() => ['.wf__nav', '.wf__foot', '#guides'].map((css) => document.querySelector(css)!.getBoundingClientRect().top))
	const before = await still()
	for (const i of [4, 0, 3, 1]) {
		const clocks = await tabs.nth(i).evaluate(async (tab: HTMLElement) => {
			tab.click()
			// The change is there before the next frame
			for (let i = 0; i < 10; i++) await Promise.resolve()
			const moves = ['.wf__block', '.wf__page.is-open'].map((css) => document.querySelector(css)!.getAnimations())
			await new Promise(requestAnimationFrame)
			await new Promise(requestAnimationFrame)
			return moves.map((all) => all.map((a) => [a.startTime, a.effect!.getTiming().duration, a.effect!.getTiming().easing]))
		})
		expect(clocks[0]).toHaveLength(1)
		expect(clocks[1]).toEqual(clocks[0])
		expect(await still()).toEqual(before)
		await expect(page.locator('.is-under')).toHaveCount(0)
		// One chapter to read, whole
		await expect(page.locator('.wf__page:visible')).toHaveCount(1)
		expect(await page.locator('.wf__page.is-open').evaluate((el) => [getComputedStyle(el).clipPath, el.scrollHeight - el.clientHeight])).toEqual(['none', 0])
	}
	// A key during the slide cuts it short
	await tabs.nth(4).evaluate(async (tab: HTMLElement) => { tab.click(); await new Promise(requestAnimationFrame) })
	await page.keyboard.press('ArrowLeft')
	expect(await page.locator('.wf').evaluate((el) => el.getAnimations({ subtree: true }).filter((a) => a.effect!.getTiming().duration === 340).length)).toBe(0)
	await expect(tabs.nth(3)).toBeFocused()
})

for (const reducedMotion of ['no-preference', 'reduce'] as const) test.describe(`on a phone, motion ${reducedMotion}`, () => {
	test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
	test('the chapter tapped stays under the finger while the rest makes room', async ({ page }) => {
		await page.emulateMedia({ reducedMotion })
		await page.goto('/')
		await page.evaluate(() => document.fonts.ready)
		await page.locator('.wf__tab').nth(2).evaluate(centre)
		/** Every row's place on screen: before the tap, as the next frame will show it, at every other one, and once landed.
		    `during` is a chapter tapped just before, with the rows still on their way */
		const tap = (i: number, during?: number) => page.locator('.wf__list').evaluate(async (list, [n, first]) => {
			const rows = [...list.querySelectorAll<HTMLElement>('.wf__tab')]
			const places = () => rows.map((row) => row.getBoundingClientRect().top)
			if (first !== undefined) {
				rows[first]!.click()
				for (let i = 0; i < 4; i++) await new Promise(requestAnimationFrame)
			}
			const before = places()
			rows[n!]!.click()
			for (let i = 0; i < 10; i++) await Promise.resolve()
			const frames = [places()]
			while (frames.length < 5 || list.classList.contains('is-turning')) {
				await new Promise(requestAnimationFrame)
				frames.push(places())
			}
			return { before, first: frames[0]!, after: places(), strays: Math.max(...frames.map((frame) => Math.abs(frame[n!]! - before[n!]!))) }
		}, [i, during])
		for (const i of [4, 0, 3]) {
			const { before, first, after, strays } = await tap(i)
			expect(strays).toBeLessThan(1)
			// The others on screen set off from where they were, or are there at once
			first.forEach((y, k) => { if (Math.min(before[k]!, after[k]!) < 844) expect(Math.abs(y - (reducedMotion === 'reduce' ? after : before)[k]!)).toBeLessThan(1) })
			if (i) expect(after[0]! - before[0]!).toBeGreaterThan(100)
			// Row on row, with the open text under its own
			const text = await page.locator('.wf__fold').evaluate((el) => el.getBoundingClientRect().height)
			after.slice(1).forEach((y, k) => expect(y - after[k]!).toBeCloseTo(58 + (k === i ? text : 0), 0))
		}
		expect((await tap(2, 1)).strays).toBeLessThan(1)
	})
})

test('the TV\'s shapes rest once nobody uses it, and turn again', async ({ page }) => {
	test.slow()
	await page.goto('/')
	const screen = page.locator('.tv__screen')
	await screen.evaluate(centre)
	await expect(screen).toHaveClass(/is-home/, { timeout: 8000 })
	const shape = () => screen.locator('svg path').nth(1).getAttribute('d')
	const turning = async () => { const before = await shape(); await page.waitForTimeout(150); return before !== await shape() }
	expect(await turning()).toBe(true)
	await expect.poll(turning, { timeout: 9000, intervals: [500] }).toBe(false)
	await screen.hover()
	await page.mouse.move(700, 450)
	expect(await turning()).toBe(true)
	// BACK closes an app into its own tile
	await screen.locator('.dock').first().click()
	await expect(screen).toHaveClass(/is-xtra/)
	const origin = await screen.locator('.app').evaluate((el) => {
		const [x, y] = getComputedStyle(el).getPropertyValue('--tile').trim().split(' ').map(parseFloat)
		return [x, y]
	})
	expect(origin[0]).toBeCloseTo(11.04, 1)
	await page.keyboard.press('Escape')
	await expect(screen).toHaveClass(/is-home/)
	await expect(screen.locator('.app')).toHaveCount(0)
	// The pack, which has no opening of its own, grows out of its tile
	await screen.getByRole('button', { name: 'Open Lanternfish Icon Pack' }).click()
	expect(await screen.locator('.pack').evaluate((el) => parseFloat(getComputedStyle(el).transformOrigin) / el.clientWidth)).toBeCloseTo((392 + 232 / 2) / 1920, 3)
})
