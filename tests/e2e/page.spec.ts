// The page in use: parameters, keys, the TV
import { expect, root, test } from './fixtures'

const centre = (el: HTMLElement | SVGElement) => el.scrollIntoView({ block: 'center', behavior: 'instant' })

test('the parameters change the page and stay', async ({ page }) => {
	await page.goto('/')
	const panel = page.getByRole('region', { name: /parameters/i }).first()
	await panel.getByRole('button', { name: 'Red' }).click()
	await expect(root(page)).toHaveAttribute('data-accent', 'red')
	await panel.getByRole('button', { name: 'DARK' }).click()
	await expect(root(page)).toHaveAttribute('data-theme', 'dark')
	await page.reload()
	await expect(root(page)).toHaveAttribute('data-accent', 'red')
	await expect(root(page)).toHaveAttribute('data-theme', 'dark')
})

test('the theme follows the system while the page is open', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'light' })
	await page.goto('/')
	await expect(root(page)).toHaveAttribute('data-theme', 'light')
	await page.emulateMedia({ colorScheme: 'dark' })
	await expect(root(page)).toHaveAttribute('data-theme', 'dark')
})

test('everything answers with storage blocked', async ({ page }) => {
	await page.addInitScript(() => Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('blocked', 'SecurityError') } }))
	await page.goto('/')
	await page.getByRole('button', { name: 'Lime' }).first().click()
	await expect(root(page)).toHaveAttribute('data-accent', 'lime')
})

test('the keys go to the part on screen, with no click first', async ({ page }) => {
	await page.goto('/')
	const chapters = page.locator('.wf')
	await chapters.evaluate(centre)
	await page.keyboard.press('ArrowRight')
	await expect(page.locator('[role="tab"][aria-selected="true"]')).toContainText('4')
	await expect(page.locator('[role="tab"][aria-selected="true"]')).toBeFocused()

	await page.locator('.shelf').evaluate(centre)
	await page.keyboard.press('2')
	await expect(page.locator('.face--front').nth(1)).toBeFocused()
	await page.keyboard.press('Enter')
	await expect(page.locator('.book').nth(1)).toHaveClass(/is-flipped/)
	await expect(page.locator('.b-turn').nth(1)).toBeFocused()

	await page.locator('.tv__screen').evaluate(centre)
	await expect(page.locator('.tv__screen')).toHaveClass(/is-home/, { timeout: 8000 })
	await page.keyboard.press('ArrowRight')
	await expect(page.locator('.dock').nth(1)).toBeFocused()
	await page.keyboard.press('Enter')
	await expect(page.locator('.tv__screen')).toHaveClass(/is-cathode/)
	await page.keyboard.press('Escape')
	await expect(page.locator('.tv__screen')).toHaveClass(/is-home/)
	await expect(page.locator('.dock').nth(1)).toBeFocused()
})

test('the browser keeps its own shortcuts', async ({ page }) => {
	await page.goto('/')
	await page.locator('.wf').evaluate(centre)
	await page.locator('[role="tab"][aria-selected="true"]').focus()
	await page.keyboard.press('Shift+ArrowRight')
	await expect(page.locator('[role="tab"][aria-selected="true"]')).toContainText('3')
})

test('the counter ends on the last section, even in a tall window', async ({ page }) => {
	// Their heights end in different fractions of a pixel
	for (const width of [1440, 1366, 1200, 1100]) {
		await page.setViewportSize({ width, height: 1600 })
		await page.goto('/')
		// Seen in part first, as when you scroll
		await page.evaluate(() => scrollTo({ top: document.body.scrollHeight - innerHeight - 200, behavior: 'instant' }))
		await expect(page.locator('.bar__counter')).toContainText('6/7')
		await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }))
		await expect(page.locator('.bar__counter')).toContainText('7/7')
	}
})

for (const width of [390, 1024]) test(`a link to a section opens on it while the fonts are still coming, ${width} px`, async ({ page }) => {
	await page.setViewportSize({ width, height: 844 })
	await page.route('**/*.woff2', async (route) => {
		await new Promise((done) => { setTimeout(done, 600) })
		await route.continue()
	})
	for (const id of ['guides', 'stack']) {
		await page.goto('about:blank')
		await page.goto(`/#${id}`)
		await page.evaluate(() => document.fonts.ready)
		await expect.poll(() => page.locator(`#${id}`).evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(72)
	}
	// And from then on a link glides there
	await expect.poll(() => root(page).evaluate((el) => getComputedStyle(el).scrollBehavior)).toBe('smooth')
})

test('a mouse gets to the last book in a narrow window, by the one the edge cuts', async ({ page }) => {
	await page.setViewportSize({ width: 720, height: 700 })
	await page.goto('/')
	await page.locator('.shelf').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
	const books = page.locator('.book')
	for (const i of [2, 3]) {
		const box = (await books.nth(i).boundingBox())!
		const before = await page.evaluate(() => scrollY)
		await page.mouse.click(Math.min(box.x + 20, 710), box.y + box.height - 30)
		await expect(books.nth(i)).toHaveClass(/is-flipped/)
		await expect.poll(async () => { const now = (await books.nth(i).boundingBox())!; return now.x >= 0 && now.x + now.width <= 720 }).toBe(true)
		expect(await page.evaluate(() => scrollY)).toBe(before)
	}
})

test('every cover has its line at the foot', async ({ page }) => {
	// Chrome dropped it once in eight walks like this one, when the cover was cut on the line itself
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.goto('/')
	await page.evaluate(() => document.fonts.ready)
	for (const css of ['.hero', '#work .sh__title', '#work .card', '.wf__tab', '.shelf__book']) {
		await page.locator(css).first().evaluate((el) => el.scrollIntoView({ block: 'center' }))
		await page.locator(css).first().hover()
		await page.screenshot()
	}
	for (const book of (await page.locator('.book').all()).slice(1)) {
		const { x, y, width, height } = (await book.boundingBox())!
		const foot = await page.screenshot({ clip: { x: Math.round(x + width / 2), y: Math.round(y + height) - 4, width: 1, height: 5 } })
		const darkest = await page.evaluate(async (data) => {
			const image = await createImageBitmap(await (await fetch(data)).blob())
			const c = new OffscreenCanvas(1, 5).getContext('2d')!
			c.drawImage(image, 0, 0)
			return Math.min(...[0, 1, 2, 3, 4].map((row) => c.getImageData(0, row, 1, 1).data[0]!))
		}, `data:image/png;base64,${foot.toString('base64')}`)
		expect(darkest).toBeLessThan(60)
	}
})

test('a page built last year corrects its year, with no error', async ({ page }) => {
	const next = new Date().getFullYear() + 1
	await page.clock.setFixedTime(new Date(next, 0, 2))
	await page.goto('/')
	await expect(page.locator('.colophon__copy')).toHaveText(`© ${next} ANDRIAN LEAH`)
})

test('pointing at a technology says where it was used and moves nothing', async ({ page }) => {
	for (const [path, width] of [['/', 1440], ['/it/', 1024]] as const) {
		await page.setViewportSize({ width, height: 900 })
		await page.goto(path)
		await page.evaluate(() => document.fonts.ready)
		const boxes = () => page.locator('#stack').evaluate((el) => [...el.querySelectorAll('.hide-m .row, .hide-m .chip')].map((part) => { const { x, y, width: w, height } = part.getBoundingClientRect(); return [x, y + scrollY, w, height].map(Math.round).join() }))
		const before = await boxes()
		for (const chip of await page.locator('button.chip').all()) {
			await chip.hover()
			const said = page.locator('.row:has(.chip:hover) .use').filter({ visible: true })
			await expect(said.locator('b')).toHaveText(await chip.innerText())
		}
		// Its name takes the accent while it is pointed at, and stays, in ink, once the pointer is gone
		const last = page.locator('.use b').filter({ visible: true }).last()
		const colour = await last.evaluate((el) => getComputedStyle(el).color)
		await page.locator('#stack h2').hover()
		await expect(last).toHaveText('Design systems')
		expect(await last.evaluate((el) => getComputedStyle(el).color)).not.toBe(colour)
		expect(await boxes()).toEqual(before)
	}
})

test.describe('the TV', () => {
	test('keeps its start for when you get there, after a jump that only flies past it', async ({ page }) => {
		await page.goto('/')
		const screen = page.locator('.tv__screen')
		// The frames that showed half of it
		await screen.evaluate((el) => {
			const seen = Object.assign(window, { flown: 0 })
			new IntersectionObserver((entries) => { if (entries.at(-1)!.intersectionRatio >= 0.5) seen.flown++ }, { threshold: 0.5 }).observe(el)
		})
		for (const id of ['about', 'contact']) {
			await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
			await page.locator(`.bar a[href="#${id}"]:visible`).first().click()
			await expect(page.locator(`#${id}`)).toBeInViewport()
			await expect.poll(() => page.evaluate(async () => { const y = scrollY; await new Promise((done) => setTimeout(done, 100)); return scrollY - y })).toBe(0)
			await expect(screen, id).toHaveClass(/is-off/)
		}
		expect(await page.evaluate(() => (window as unknown as { flown: number }).flown)).toBeGreaterThan(0)
		await screen.evaluate(centre)
		await expect(screen).toHaveClass(/is-start/)
		await expect(screen).toHaveClass(/is-home/, { timeout: 8000 })
	})
	test('shows its home, and says the apps\' names, when its drawing can\'t be had', async ({ page }) => {
		await page.route('**/assets/stage-*.js', (route) => route.abort())
		page.removeAllListeners('console')
		await page.goto('/')
		await page.locator('.tv__screen').evaluate(centre)
		await expect(page.locator('.tv__screen')).toHaveClass(/is-home/)
		await expect(page.locator('.dock')).toHaveText(['Xtra TV', 'Cathode', 'Lanternfish Icon Pack'])
	})
	test('opens Cathode with its own line of light, and goes back', async ({ page }) => {
		await page.goto('/')
		const screen = page.locator('.tv__screen')
		await screen.evaluate(centre)
		await expect(screen).toHaveClass(/is-home/, { timeout: 8000 })
		// How many lit edges each frame had, and how much of the app's screen showed
		await screen.evaluate((el) => {
			const seen = Object.assign(window, { frames: [] as [number, number][] })
			const look = () => {
				const picture = el.querySelector<HTMLElement>('.app img')
				if (picture) seen.frames.push([el.querySelectorAll('.app .line').length, 1 - (parseFloat(/inset\(([\d.]+)%/.exec(picture.style.clipPath)?.[1] ?? '0') / 50)])
				requestAnimationFrame(look)
			}
			look()
		})
		await page.getByRole('button', { name: 'Open Cathode' }).click()
		await expect(screen).toHaveClass(/is-cathode/)
		const recorded = () => page.evaluate(() => (window as unknown as { frames: [number, number][] }).frames)
		await expect.poll(async () => (await recorded()).at(-1)).toEqual([0, 1])
		const frames = await recorded()
		expect(frames[0]).toEqual([1, 0])
		expect([...frames].sort((a, b) => a[1] - b[1])).toEqual(frames)
		await page.keyboard.press('Escape')
		await expect(screen).toHaveClass(/is-home/)
		await expect(screen.locator('.app')).toHaveCount(0)
	})
	test('works from the remote, whose keys don\'t overlap', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' })
		await page.goto('/')
		await page.locator('.remote').evaluate(centre)
		// Each key answers over the whole of its drawing
		for (const key of ['left', 'ok', 'right']) {
			const hit = await page.locator(`.remote__${key}`).evaluate((el) => {
				const r = (el.querySelector('i') ?? el).getBoundingClientRect()
				return [0.05, 0.5, 0.95].map((x) => document.elementFromPoint(r.left + r.width * x, r.top + r.height / 2)?.closest('button') === el)
			})
			expect(hit, key).toEqual([true, true, true])
		}
		await page.locator('.remote__right').click()
		await page.locator('.remote__ok').click()
		await expect(page.locator('.tv__screen')).toHaveClass(/is-cathode/)
		await page.locator('.remote__back').click()
		await expect(page.locator('.tv__screen')).toHaveClass(/is-home/)
	})
	test('plays one start, even with ⏻ pressed while it loads', async ({ page }) => {
		// A start sets its canvas straight once a frame: twice in a frame is two of them running
		await page.addInitScript(() => {
			const setTransform = Reflect.get(CanvasRenderingContext2D.prototype, 'setTransform') as (...args: unknown[]) => void
			const seen = Object.assign(window, { busiest: 0 })
			let frame: unknown, times = 0
			CanvasRenderingContext2D.prototype.setTransform = function (this: CanvasRenderingContext2D, ...args: []) {
				const now = document.timeline.currentTime
				times = now === frame ? times + 1 : 1
				frame = now
				seen.busiest = Math.max(seen.busiest, times)
				setTransform.apply(this, args)
			}
		})
		await page.route('**/assets/stage-*.js', async (route) => {
			await new Promise((done) => setTimeout(done, 1200))
			await route.continue()
		})
		await page.goto('/')
		await page.locator('.remote').evaluate(centre)
		await expect(page.locator('.tv__screen')).toHaveClass(/is-start/)
		for (let i = 0; i < 2; i++) await page.locator('.remote__power').click()
		await expect(page.locator('.tv__screen')).toHaveClass(/is-start/)
		await expect(page.locator('.tv__screen')).toHaveClass(/is-home/, { timeout: 8000 })
		expect(await page.evaluate(() => (window as unknown as { busiest: number }).busiest)).toBe(1)
	})
})

test.describe('on a phone', () => {
	test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true })
	test('the menu says where you are, takes you there and closes', async ({ page }) => {
		await page.goto('/')
		const [menu, here] = [page.getByRole('dialog'), page.locator('.menu [aria-current]')]
		await page.locator('.bar__menu').tap()
		await expect(here).toHaveText(/INTRO/)
		await menu.getByRole('link', { name: 'STACK' }).tap()
		await expect(menu).toBeHidden()
		await expect(page).toHaveURL(/#stack$/)
		// Under the bar, where a link leaves it
		await expect.poll(() => page.locator('#stack').evaluate((el) => Math.round(el.getBoundingClientRect().top))).toBe(72)
		await expect(here).toHaveText(/STACK/)
	})
	test('a sheet closes from its button, outside it and with Escape, and gives focus back', async ({ page }) => {
		await page.goto('/')
		const sheet = page.getByRole('dialog')
		for (const opener of [page.locator('.bar__menu'), page.locator('.bar__params')]) {
			for (const close of [() => sheet.getByRole('button', { name: 'CLOSE' }).tap(), () => page.touchscreen.tap(200, 100), () => page.keyboard.press('Escape')]) {
				await opener.tap()
				await expect(sheet).toBeVisible()
				await close()
				await expect(sheet).toBeHidden()
				await expect(opener).toBeFocused()
			}
		}
	})
	test('Escape pressed twice closes a sheet, which opens again and stays', async ({ page }) => {
		await page.goto('/')
		const sheet = page.getByRole('dialog')
		await page.locator('.bar__params').tap()
		await page.keyboard.press('Escape')
		await page.keyboard.press('Escape')
		await expect(sheet).toBeHidden()
		await page.locator('.bar__params').tap()
		// Longer than the way down the first one was on
		await page.waitForTimeout(700)
		await expect(sheet).toBeVisible()
	})
	test('a section followed from the keyboard is where Tab goes on from', async ({ page }) => {
		await page.goto('/')
		await page.locator('.bar__menu').focus()
		await page.keyboard.press('Enter')
		await page.getByRole('dialog').getByRole('link', { name: 'CONTACT' }).focus()
		await page.keyboard.press('Enter')
		await expect(page.getByRole('dialog')).toBeHidden()
		await page.keyboard.press('Tab')
		await expect(page.locator('#contact a').first()).toBeFocused()
	})
	test('a technology is never broken in two, down to the smallest screen', async ({ page }) => {
		for (const width of [390, 320]) {
			await page.setViewportSize({ width, height: 844 })
			await page.goto('/')
			await page.evaluate(() => document.fonts.ready)
			const chips = await page.locator('#stack .chip').filter({ visible: true }).evaluateAll((els) => els.map((el) => { const { height, right } = el.getBoundingClientRect(); return { height: Math.round(height), inside: right <= innerWidth - 20 } }))
			expect(chips.length).toBeGreaterThan(10)
			for (const chip of chips) expect(chip).toEqual({ height: 31, inside: true })
		}
	})
	test('the shelf stops with a book on the margin and says which one it is', async ({ page }) => {
		await page.goto('/')
		const [shelf, books, count] = [page.locator('.shelf'), page.locator('.book'), page.locator('.pager__count')]
		await shelf.evaluate(centre)
		await expect(count).toHaveText('01 / 04')
		for (const i of [1, 2, 3, 0]) {
			await books.nth(i).evaluate((el: HTMLElement) => { el.parentElement!.scrollTo({ left: el.offsetLeft - 60, behavior: 'smooth' }) })
			await expect(count).toHaveText(`0${i + 1} / 04`)
			// The last one can't reach the left margin: it stops on the right one
			await expect.poll(async () => { const { x, width } = (await books.nth(i).boundingBox())!; return i === 3 ? Math.round(390 - x - width) : Math.round(x) }).toBe(20)
		}
		// Focus brings its book whole, as from a keyboard
		await books.nth(2).locator('.face--front').focus()
		await page.keyboard.press('ArrowLeft')
		await expect(books.nth(1).locator('.face--front')).toBeFocused()
		await expect.poll(async () => Math.round((await books.nth(1).boundingBox())!.x)).toBe(20)
		await expect(count).toHaveText('02 / 04')
	})
	test('the chapters unfold in place', async ({ page }) => {
		await page.goto('/')
		const row = page.locator('.wf__tab').first()
		await row.click()
		await expect(row).toHaveAttribute('aria-expanded', 'true')
		// Its own text, right under it; the one that was open goes
		await expect(row.locator('+ .wf__fold')).toBeVisible()
		await expect(page.locator('.wf__fold')).toHaveCount(1)
	})
})
