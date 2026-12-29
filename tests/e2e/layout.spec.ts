// No width breaks the page, and no combination of theme and accent hides anything (axe)
import AxeBuilder from '@axe-core/playwright'
import type { Page } from '@playwright/test'
import { columnLefts } from '../../src/lib/grid'
import { expect, saved, test } from './fixtures'

/** What only decorates, over or under the words, and what is behind an open sheet: axe can't see through layers, and says
    nothing of the words they cross */
const LAYERS = '.hud, .overlay, .wf__block, .wf__page:not(.is-open), .ruled::after, .menu a::after, body:has(dialog[open]) .page { display: none !important }'
/** Words it still can't work out, on a drawing or in a line's box that touches the next one's. Their colours are the
    tokens', which tests/unit/styles.test.ts checks */
const UNSURE = ['.face--front *', '.modules__weeks *', '.wf__heading', '.closing .label', '.tv-set__size *', '.tv-set .tag', '.tv-set .part-head *']
/** What axe finds on the page as it is */
async function faults(page: Page) {
	const layers = await page.addStyleTag({ content: LAYERS })
	const { violations: all, incomplete } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze()
	// The remote is drawn at a remote's size: its keys do what the keyboard and the screen's own buttons do (WCAG 2.5.8, equivalent)
	const violations = all.map((rule) => ({ ...rule, nodes: rule.nodes.filter(({ target }) => !(rule.id === 'target-size' && String(target).startsWith('.remote'))) })).filter(({ nodes }) => nodes.length)
	const known = await page.locator(UNSURE.join()).elementHandles()
	const unsure: string[] = []
	for (const { target, any } of incomplete.filter(({ id }) => id === 'color-contrast').flatMap(({ nodes }) => nodes)) {
		// A sign alone, such as an arrow, is not text to it
		if (['nonBmp', 'shortTextContent'].includes((any[0]?.data as { messageKey?: string } | null)?.messageKey ?? '')) continue
		if (!await page.evaluate(([css, known]) => (known as Node[]).includes(document.querySelector(css as string)!), [String(target), known])) unsure.push(`contrast unknown: ${String(target)}`)
	}
	await layers.evaluate((el) => { (el as HTMLElement).remove() })
	return [...violations.map(({ id, nodes }) => `${id}: ${nodes.map(({ target }) => target.join(' ')).slice(0, 4).join(' | ')}`), ...unsure]
}

for (const width of [320, 359, 360, 375, 600, 768, 1023, 1024, 1200, 1280, 1920]) for (const path of ['/', '/it/']) {
	test(`${path} fits ${width} px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 })
		await page.goto(path)
		await page.evaluate(() => document.fonts.ready)
		const { wide, bar } = await page.evaluate(() => ({
			wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
			// What the bar shows stays on one line and inside it
			bar: [...document.querySelectorAll('.bar__in a, .bar__in button, .bar__counter, .bar__in .lang')].filter((el) => {
				const range = document.createRange()
				range.selectNodeContents(el)
				const lines = [...range.getClientRects()].map(({ top, height }) => Math.round(top + height / 2))
				return el.getClientRects().length > 0 && (Math.max(...lines) - Math.min(...lines) > 8 || el.getBoundingClientRect().right > innerWidth - parseFloat(getComputedStyle(document.querySelector('.bar__in')!).paddingRight) + 0.5)
			}).map((el) => el.textContent),
		}))
		expect(wide).toBe(0)
		expect(bar).toEqual([])
	})
}

/** Where the ink of a line in the display face starts and ends: its text's box, less the blanks the font leaves around it */
const ink = (line: Element) => {
	const { font, fontSize, letterSpacing } = getComputedStyle(line)
	const text = line.textContent.trim().toUpperCase()
	const size = parseFloat(fontSize), range = document.createRange()
	range.selectNodeContents(line)
	const box = range.getBoundingClientRect()
	/** The blank on each side of a letter, in em, read from the letter drawn at 500 px */
	const edges = (letter: string) => {
		const c = Object.assign(new OffscreenCanvas(700, 700).getContext('2d')!, { font: font.replace(fontSize, '500px') })
		c.fillText(letter, 100, 550)
		const { data } = c.getImageData(0, 0, 700, 700)
		const dark = Array.from({ length: 700 }, (_, x) => x).filter((x) => Array.from({ length: 700 }, (_, y) => data[(y * 700 + x) * 4 + 3]!).some((alpha) => alpha > 127))
		return { before: (dark[0]! - 100) / 500, after: (100 + c.measureText(letter).width - dark.at(-1)! - 1) / 500 }
	}
	return {
		left: box.left + edges(text[0]!).before * size, right: box.right - (parseFloat(letterSpacing) || 0) - edges(text.at(-1)!).after * size,
		// The capitals, as in src/composables/hud.ts
		top: box.top + size * 0.184, height: size * 0.8,
	}
}
test('letters keep their own width, which every measure on the grid counts on', async ({ page }) => {
	await page.goto('/')
	await page.evaluate(() => document.fonts.ready)
	// A character of Geist Mono is 0.6 em: 6.6 px at 11, and 7 where Chrome on Linux rounds it. Buttons don't inherit by themselves
	const widths = await page.evaluate(() => [document.querySelector('.hero')!, document.querySelector('.hero button')!].map((el) => {
		const text = el.appendChild(document.createElement('span'))
		text.style.cssText = "position: absolute; font: 400 11px 'Geist Mono'; letter-spacing: 0"
		text.textContent = '0'.repeat(10)
		return text.getBoundingClientRect().width
	}))
	for (const width of widths) expect(Math.abs(width - 66)).toBeLessThan(0.5)
})

test("a phone's chapter rows are 58 px, also where the browser lifts a name's baseline", async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 })
	await page.goto('/')
	await page.evaluate(() => document.fonts.ready)
	const heights = () => page.locator('.wf__tab').evaluateAll((all) => all.map((el) => el.getBoundingClientRect().height))
	await expect.poll(heights).toEqual(Array(5).fill(58))
	// Chrome lifts it on Linux and Android, with letters at their own width: a pixel less above the baseline, one more under
	// it. So on Linux the check above is the test; elsewhere the lift is added here
	if (process.platform === 'linux') return
	await page.addStyleTag({ content: '.row__name { margin: -1px 0 1px !important }' })
	await expect(page.locator('.row__name').first()).toHaveCSS('margin-bottom', '1px')
	expect(await heights()).toEqual(Array(5).fill(58))
})

for (const width of [320, 390, 768, 1023, 1024, 1280, 1440]) test(`big words stand on the grid at ${width} px`, async ({ page }) => {
	await page.setViewportSize({ width, height: 900 })
	const margin = width < 1024 ? 20 : 48
	for (const path of ['/', '/it/']) {
		await page.goto(path)
		await page.evaluate(() => document.fonts.ready)
		const lines = page.locator(width < 1024 ? '.line' : '.line:first-child')
		await expect(lines).not.toHaveCount(0)
		for (const line of await lines.all()) expect(Math.abs((await line.evaluate(ink)).left - margin), (await line.textContent())!).toBeLessThan(1.6)
		const end = (await page.locator('#contact .line').last().evaluate(ink)).right
		// The English headline fills the width; the Italian one is shorter
		if (path === '/') expect(Math.abs(end - (width - margin))).toBeLessThan(1.6)
		else expect(end).toBeLessThan(width - margin)
	}
})

for (const [path, width] of [['/', 1440], ['/it/', 1440], ['/', 1280], ['/it/', 1200], ['/', 1024], ['/it/', 1024]] as const) test(`${path} ends its notes, tiles and buttons on the columns at ${width} px`, async ({ page }) => {
	await page.setViewportSize({ width, height: 900 })
	await page.goto(path)
	await page.evaluate(() => document.fonts.ready)
	const at = grid(width, { cols: 12, gutter: 24, margin: 48 })
	close(await spans(page, '.sh__note'), Array.from({ length: 5 }, () => at(9, 12)), 'note')
	close(await spans(page, '.uses'), Array.from({ length: 5 }, () => at(9, 12)), 'uses')
	close(await spans(page, '.tile'), [at(7, 8), at(9, 10), at(11, 12), at(7, 8), at(9, 10), at(11, 12)], 'tile')
	const [write, github] = await spans(page, '.cta--bar')
	close([[write![1]!, github![0]!]], [[at(1, 6)[1]!, at(7, 12)[0]!]], 'where the bars meet')
	close(await spans(page, '.cv .cta'), width < 1200 ? [at(9, 12), at(9, 12)] : [at(9, 10), at(11, 12)], 'CV')
	// The two halves close on the same line, and nothing in them is cut or takes a second line
	const { feet, wrapped } = await page.locator('.lower').evaluate((el) => ({
		feet: ['.block', '.cv', '.cv__plain'].map((css) => Math.round(el.querySelector(css)!.getBoundingClientRect().bottom)),
		wrapped: [...el.querySelectorAll<HTMLElement>('.cta')].filter((cta) => cta.scrollWidth > cta.clientWidth).map((cta) => cta.textContent),
	}))
	expect(new Set(feet).size).toBe(1)
	expect(wrapped).toEqual([])
})

/** Where the elements a selector finds start and end, across the page */
const spans = (page: Page, selector: string) => page.locator(selector).evaluateAll((all) => all.filter((el) => el.checkVisibility()).map((el) => { const { left, right } = el.getBoundingClientRect(); return [left, right] }))
/** The same for columns `from` to `to` of the page's grid */
const grid = (width: number, tokens: Omit<Parameters<typeof columnLefts>[1], 'maxw'>) => {
	const lefts = columnLefts(width, { ...tokens, maxw: 1440 })
	const column = lefts[1]! - lefts[0]! - tokens.gutter
	return (from: number, to: number) => [lefts[from - 1]!, lefts[to - 1]! + column]
}
const close = (found: number[][], wanted: number[][], name: string) => {
	expect(found.length, name).toBe(wanted.length)
	found.forEach((edges, i) => edges.forEach((x, side) => expect(Math.abs(x - wanted[i]![side]!), `${name} ${i + 1}: ${edges.join('–')}, not ${wanted[i]!.join('–')}`).toBeLessThan(0.6)))
}
/** How many lines each group's name takes, and whether its numbers and what is at the other end keep off each other */
const heads = (page: Page) => page.locator('#guides .head').evaluateAll((all) => all.map((el) => {
	const [title, numbers] = [...el.children].map((child) => { const range = document.createRange(); range.selectNodeContents(child); return { lines: range.getClientRects().length, box: child.getBoundingClientRect() } })
	const note = el.nextElementSibling!.getClientRects()[0]
	return [title!.lines, numbers!.lines === 1 && title!.box.right + 8 <= numbers!.box.left && (!note || numbers!.box.right + 24 <= note.left)]
}))

for (const width of [1440, 1280, 1024]) for (const path of ['/', '/it/']) test(`the projects stand on the columns at ${path}, ${width} px`, async ({ page }) => {
	await page.setViewportSize({ width, height: 900 })
	await page.goto(path)
	await page.evaluate(() => document.fonts.ready)
	const at = grid(width, { cols: 12, gutter: 24, margin: 48 })
	close(await spans(page, '.book'), [at(1, 3), at(4, 6), at(7, 9), at(10, 12)], 'book')
	close(await spans(page, '.tv__screen'), [at(1, 8)], 'the TV')
	close(await spans(page, '.more__text'), [at(5, 9), at(5, 9), at(5, 9)], 'words')
	close(await spans(page, '.more__tags'), [at(10, 11), at(10, 11), at(10, 11)], 'tags')
	expect(await heads(page)).toEqual([[1, true], [1, true]])
	// One book pointed at and its neighbour in focus, lifted: their rings leave the gap open
	await page.locator('.face--front').nth(1).focus()
	await page.locator('.book').nth(2).hover()
	const rings = await page.locator('.face--front').evaluateAll((all) => all.slice(1, 3).map((el) => {
		const { outlineWidth, outlineOffset } = getComputedStyle(el)
		return { out: parseFloat(outlineWidth) + parseFloat(outlineOffset), wide: outlineWidth }
	}))
	expect(rings.map(({ wide }) => wide)).toEqual(['3px', '3px'])
	expect(rings[0]!.out + rings[1]!.out).toBeLessThan(24)
})

for (const width of [1440, 1366, 1280, 1024]) for (const path of ['/', '/it/']) test(`a title's measurement keeps off the note at ${path}, ${width} px`, async ({ page }) => {
	await page.setViewportSize({ width, height: 900 })
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.goto(path)
	await page.evaluate(() => document.fonts.ready)
	await expect(page.locator('.sh__size b')).toHaveCount(5)
	const over = await page.locator('.sh').evaluateAll((all) => all.map((el) => {
		const box = (css: string) => el.querySelector(css)!.getBoundingClientRect()
		const [line, words] = [box('.sh__line'), box('.sh__size b')]
		// Beside the line, or on it with some line left at both ends
		const whole = words.left >= line.right || (words.left > line.left + 8 && words.right < line.right - 8)
		return whole && words.right + 6 <= box('.sh__note').left ? '' : `${el.textContent.trim().slice(0, 12)}: ${words.left}–${words.right}`
	}))
	expect(over.filter(Boolean)).toEqual([])
})

for (const width of [1440, 1024, 390, 320]) test(`the covers' last line keeps off the signature, ${width} px`, async ({ page }) => {
	await page.setViewportSize({ width, height: 900 })
	for (const path of ['/', '/it/']) {
		await page.goto(path)
		await page.evaluate(() => document.fonts.ready)
		const gaps = await page.locator('.face--front').evaluateAll((all) => all.map((el) => (el.querySelector('.f-author')!.getBoundingClientRect().left - el.querySelector('.f-series')!.getBoundingClientRect().right) / el.getBoundingClientRect().width))
		// As a part of the cover, which is 304 px wide in the mockup
		for (const gap of gaps) expect(gap * 304, path).toBeGreaterThan(12)
	}
})

test('a row keeps its hairline straight, whatever the radius', async ({ page }) => {
	await saved(page, { 'al-params': '{"radius":"16"}' })
	await page.emulateMedia({ reducedMotion: 'reduce' })
	for (const [width, css] of [[1440, '.wf__tab'], [1440, '.more__row'], [390, '.wf__tab']] as const) {
		await page.setViewportSize({ width, height: 900 })
		await page.goto('/')
		await page.evaluate(() => document.fonts.ready)
		const row = page.locator(css).first()
		await row.evaluate((el) => el.scrollIntoView({ block: 'center' }))
		const { x, y, width: wide, height } = (await row.boundingBox())!
		/** The row's last pixel, there and in the middle, off the grid's own lines */
		const pixel = (left: number) => page.screenshot({ clip: { x: Math.round(left), y: Math.round(y + height) - 1, width: 1, height: 1 } })
		expect((await pixel(x + 3)).equals(await pixel(x + wide * 0.55)), `${css} at ${width}`).toBe(true)
	}
})

for (const width of [390, 360, 320]) for (const path of ['/', '/it/']) test(`the projects stand on the phone's columns at ${path}, ${width} px`, async ({ page }) => {
	await page.setViewportSize({ width, height: 844 })
	await page.goto(path)
	await page.evaluate(() => document.fonts.ready)
	const at = grid(width, { cols: 4, gutter: 16, margin: 20 })
	const [first, second] = await spans(page, '.book')
	expect(first![0]).toBe(20)
	expect(width - second![0]!).toBeGreaterThan(24)
	// Only the Italian TV on the narrowest phones takes a second line
	expect(await heads(page)).toEqual([[1, true], [path === '/it/' && width < 360 ? 2 : 1, true]])
	close(await spans(page, '.row__links a'), Array.from({ length: 8 }, (_, i) => at(3 + (i % 2), 3 + (i % 2))), 'button')
	expect(await page.locator('.row__links a').evaluateAll((all) => all.map((el) => [el.clientHeight, el.scrollWidth <= el.clientWidth]))).toEqual(Array.from({ length: 8 }, () => [38, true]))
})

for (const width of [1440, 1280, 1279, 1024]) for (const path of ['/', '/it/']) test(`the TV's apps stand beside it or under it at ${path}, ${width} px`, async ({ page }) => {
	await page.setViewportSize({ width, height: 900 })
	await page.goto(path)
	await page.evaluate(() => document.fonts.ready)
	const { rows, measure, screen, base, remote, table } = await page.locator('.tv-set').evaluate((el) => {
		const box = (part: Element) => { const { top, right, bottom, left } = part.getBoundingClientRect(); return { top, right, bottom, left } }
		const one = (css: string) => box(el.querySelector(css)!)
		return { rows: [...el.querySelectorAll('.tv-set__app')].map(box), measure: one('.tv-set__size'), screen: one('.tv__screen'), base: one('.tv__base'), remote: one('.remote'), table: one('.tv-set__table') }
	})
	const at = grid(width, { cols: 12, gutter: 24, margin: 48 })
	// The remote lies on the table, clear of the TV's foot
	expect(remote.bottom).toBeCloseTo(table.top, 0)
	expect(remote.left - base.right).toBeGreaterThan(8)
	if (width >= 1280) {
		// The rows are as tall as the TV together, from its measurement to the table, and leave no room over it
		close(await spans(page, '.tv-set__app'), Array.from({ length: 4 }, () => at(9, 12)), 'row')
		expect(rows[0]!.top).toBeCloseTo(measure.top, 0)
		expect(rows[3]!.bottom).toBeCloseTo(table.top, 0)
		expect(remote.right).toBeCloseTo(screen.right, 0)
	} else {
		close(await spans(page, '.tv-set__app'), [at(1, 6), at(7, 12), at(1, 6), at(7, 12)], 'row')
		expect(rows[0]!.top - table.bottom).toBeCloseTo(24, 0)
		expect(rows[2]!.top).toBeCloseTo(rows[0]!.bottom, 0)
	}
})

test('the drawings on the cards measure what they say', async ({ page }) => {
	for (const width of [1440, 1200, 1024, 390]) {
		await page.setViewportSize({ width, height: 900 })
		await page.goto('/')
		await page.evaluate(() => document.fonts.ready)
		const wrong = await page.evaluate(() => {
			const all = (css: string) => [...document.querySelectorAll(css)].filter((el) => el.getClientRects().length > 0)
			const box = (el: Element | string) => (typeof el === 'string' ? document.querySelector(el)! : el).getBoundingClientRect()
			const says = (el: Element) => Number(el.textContent)
			const [save, cancel, select] = [box('.ds__btn'), box('.ds__btn--ghost'), box('.ds__select')]
			const lines = all('.modules__weeks > *').map(box).flatMap(({ left, right }) => [left, (left + right) / 2, right])
			const fromLine = (x: number) => Math.min(...lines.map((line) => Math.abs(line - x)))
			const pairs: [what: string, said: number, drawn: number][] = [
				...all('.ds__mark--beside').flatMap((mark): typeof pairs => [['gap between the buttons', says(mark), cancel.left - save.right], ['its mark', says(mark), box(mark).width], ['its place', save.right, box(mark).left]]),
				...all('.ds__mark--under').flatMap((mark): typeof pairs => [['gap under the buttons', says(mark), select.top - save.bottom], ['its mark', says(mark), box(mark).height], ['its place', save.bottom, box(mark).top]]),
				...all('.ds__scale > *').map((item): typeof pairs[0] => ['square', says(item), box(item.querySelector('i')!).width]),
				...all('.modules__bars > *').map(box).flatMap(({ left, right }): typeof pairs => [['bar\'s start, from a week or its half', 0, fromLine(left)], ['bar\'s end', 0, fromLine(right)]]),
			]
			return [...pairs.filter(([, said, drawn]) => Math.abs(said - drawn) > 0.6), ...(all('.modules__bars > *').length === 4 ? [] : ['no bars'])]
		})
		expect(wrong, `${width} px`).toEqual([])
	}
})
for (const path of ['/', '/it/']) test(`the drawings on the cards of ${path} hold their words, and the cards hold them`, async ({ page }) => {
	await saved(page, { 'al-params': '{"radius":"16"}' })
	for (const width of [1440, 1280, 1200, 1024, 768, 390, 360, 320]) {
		await page.setViewportSize({ width, height: 900 })
		await page.goto(path)
		await page.evaluate(() => document.fonts.ready)
		const { out, cut } = await page.evaluate(() => {
			const out: string[] = [], cut: string[] = []
			const holds = (outer: DOMRect, inner: DOMRect) => inner.left > outer.left - 0.6 && inner.right < outer.right + 0.6 && inner.top > outer.top - 0.6 && inner.bottom < outer.bottom + 0.6
			for (const card of document.querySelectorAll('.card')) {
				card.scrollIntoView({ block: 'center', behavior: 'instant' })
				const drawing = card.querySelector('.card__visual')!, around = card.getBoundingClientRect()
				if (!drawing.clientHeight) out.push('no drawing')
				// The card clips its corners: what is there is the page
				if ([around.left + 2, around.right - 2].some((x) => document.elementFromPoint(x, around.top + 2)?.closest('.card'))) out.push('a corner')
				for (const el of drawing.querySelectorAll('*')) if (el.getClientRects().length) {
					const holder = getComputedStyle(el).position === 'absolute' ? drawing : el.parentElement!
					if (!holds(holder.getBoundingClientRect(), el.getBoundingClientRect())) out.push(`${el.className || el.tagName} out of ${holder.className}`)
				}
				const words = document.createTreeWalker(drawing, NodeFilter.SHOW_TEXT)
				while (words.nextNode()) {
					const text = words.currentNode as Text, range = document.createRange()
					range.selectNodeContents(text)
					// A fact is in its line, without a box of its own
					const holder = text.parentElement!.closest('.migration__facts') ?? text.parentElement!
					if (/\w/.test(text.data) && range.getClientRects().length && range.getBoundingClientRect().right > holder.getBoundingClientRect().right + 0.6) cut.push(text.data)
				}
			}
			return { out, cut }
		})
		expect(out, `${width} px`).toEqual([])
		// The smallest screens end the ticket's title with an ellipsis in Italian, as the product does with a long one
		expect(cut, `${width} px`).toEqual(path === '/it/' && width === 320 ? ['Template builder · layout di stampa'] : [])
	}
})

test.describe('the phone\'s sheets', () => {
	test.beforeEach(({ page }) => page.emulateMedia({ reducedMotion: 'reduce' }))
	const SHEETS = [['menu', 464], ['params', 368]] as const

	for (const width of [320, 360, 390, 768]) for (const path of ['/', '/it/']) test(`fit ${width} px at ${path}, with every target as big as a thumb`, async ({ page }) => {
		await page.setViewportSize({ width, height: 844 })
		await page.goto(path)
		await page.evaluate(() => document.fonts.ready)
		const sheet = page.getByRole('dialog')
		for (const [name, height] of SHEETS) {
			await page.locator(`.bar__${name}`).click()
			await expect.poll(async () => (await sheet.boundingBox())?.y, name).toBe(844 - height)
			expect(await sheet.evaluate((el) => {
				const targets = [...el.querySelectorAll('a, button')]
				return {
					wide: el.scrollWidth - el.clientWidth,
					small: targets.filter((target) => { const { width, height } = target.getBoundingClientRect(); return width < 44 || height < 44 }).map((target) => target.textContent),
					broken: [...targets, ...el.querySelectorAll('.params__row > span')].filter((part) => {
						const range = document.createRange()
						range.selectNodeContents(part)
						const lines = [...range.getClientRects()].map(({ top, height }) => Math.round(top + height / 2))
						return Math.max(...lines) - Math.min(...lines) > 8 || part.scrollWidth > part.clientWidth
					}).map((part) => part.textContent),
				}
			}), name).toEqual({ wide: 0, small: [], broken: [] })
			await sheet.getByRole('button', { name: '✕' }).click()
			await expect(sheet).toBeHidden()
		}
	})

	test('don\'t move a value as you choose another', async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/')
		await page.locator('.bar__params').click()
		const values = page.getByRole('dialog').locator('.params__row button')
		const places = () => values.evaluateAll((all) => all.map((el) => el.getBoundingClientRect().left))
		const before = await places()
		for (const value of await values.all()) {
			await value.click()
			expect(await places()).toEqual(before)
		}
	})

	test('scroll under their heads in a window shorter than they are', async ({ page }) => {
		await page.setViewportSize({ width: 667, height: 320 })
		await page.goto('/')
		const sheet = page.getByRole('dialog')
		for (const [name] of SHEETS) {
			await page.locator(`.bar__${name}`).click()
			await expect.poll(async () => { const box = await sheet.boundingBox(); return box && box.y + box.height }).toBe(320)
			// From the last thing in it back to the first, with the keyboard: none stops behind the head
			await sheet.locator('a, button').last().focus()
			const { top, scrolled } = await sheet.evaluate((el) => ({ top: el.getBoundingClientRect().top, scrolled: el.scrollTop }))
			expect(top).toBeGreaterThan(20)
			expect(scrolled).toBeGreaterThan(0)
			for (let i = await sheet.locator('a, button').count(); i > 2; i--) {
				await page.keyboard.press('Shift+Tab')
				const [head, focused] = await sheet.evaluate((el) => [el.querySelector('.sheet__head')!.getBoundingClientRect(), document.activeElement!.getBoundingClientRect()].map((box) => ({ top: box.top, bottom: box.bottom })))
				expect(head!.top).toBe(top)
				expect(focused!.top).toBeGreaterThanOrEqual(head!.bottom)
			}
			await sheet.getByRole('button', { name: '✕' }).click()
			await expect(sheet).toBeHidden()
		}
	})

	for (const [theme, accent] of [['light', 'blue'], ['dark', 'red'], ['light', 'lime'], ['dark', 'ink']]) test(`give axe nothing to say while open, ${theme} ${accent}`, async ({ page }) => {
		await saved(page, { 'al-params': JSON.stringify({ theme, accent }) })
		await page.setViewportSize({ width: 390, height: 844 })
		await page.goto('/')
		for (const [name] of SHEETS) {
			await page.locator(`.bar__${name}`).click()
			expect(await faults(page), name).toEqual([])
			await page.keyboard.press('Escape')
			await expect(page.getByRole('dialog')).toBeHidden()
		}
	})
})

for (const width of [320, 390, 768, 1023, 1024, 1280, 1440, 1920]) test(`the name ends on the grid and its block stands level with it, at ${width} px`, async ({ page }) => {
	await page.setViewportSize({ width, height: 900 })
	await page.emulateMedia({ reducedMotion: 'reduce' })
	for (const path of ['/', '/it/']) {
		await page.goto(path)
		await page.evaluate(() => document.fonts.ready)
		const [first, last] = [await page.locator('.hero__l1').evaluate(ink), await page.locator('.hero__l2').evaluate(ink)]
		const { name, block, cells, over } = await page.evaluate(() => {
			const box = (el: Element) => el.getBoundingClientRect().toJSON() as DOMRect
			const columns = [...document.querySelectorAll('.hero__colnums span')].map(box)
			return {
				name: box(document.querySelector('.hero__name')!), block: box(document.querySelector('.hero__role')!), cells: [columns[9]!.right, columns[10]!.left],
				// The figures and their words that pass their cell's side padding, or on phones the next line
				over: [...document.querySelectorAll('.hero__figures li > *')].filter((el) => {
					const range = document.createRange()
					range.selectNodeContents(el)
					const cell = el.parentElement!
					const room = innerWidth < 1024 ? 4 : parseFloat(getComputedStyle(cell).paddingLeft) - 1
					return range.getBoundingClientRect().right > cell.getBoundingClientRect().right - room
				}).map((el) => el.textContent),
			}
		})
		expect(over).toEqual([])
		for (const line of [first, last]) expect(Math.abs(line.left - name.left)).toBeLessThan(1.5)
		if (width < 1024) expect(Math.abs(first.right - name.right)).toBeLessThan(1 + name.width * 0.003)
		else {
			expect(first.right).toBeGreaterThan(cells[0]! - 0.5)
			expect(first.right).toBeLessThan(cells[0]! + 2.5)
			expect(Math.abs(block.top - last.top)).toBeLessThan(1.5)
			expect(Math.abs(block.height - last.height)).toBeLessThan(1)
			// The measurements, at rest and with the pointer at the far right
			const readout = page.locator('.hud__readout')
			expect(Math.abs((await readout.boundingBox())!.x - cells[1]!)).toBeLessThan(1)
			await expect(page.locator('.hud__dim')).toBeVisible()
			await expect(page.locator('.hud__note')).toBeVisible({ visible: width >= 1200 })
			await page.mouse.move(width - 2, 300)
			const { x, width: w } = (await readout.boundingBox())!
			expect(x + w).toBeLessThanOrEqual(width - 48)
			// Over the parameters it would cover the next ones to press
			await page.locator('.hero .swatch').first().hover()
			await expect(readout).toBeHidden()
		}
	}
})

test('the closing buttons show against their block as they are pointed at, in every theme and accent', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.goto('/')
	for (const theme of ['light', 'dark']) for (const accent of ['blue', 'red', 'lime', 'ink']) {
		await page.evaluate((now) => Object.assign(document.documentElement.dataset, now), { theme, accent })
		for (const button of await page.locator('.block .cta').all()) {
			await button.hover()
			const ratio = await button.evaluate((el) => {
				const luminance = (colour: string) => {
					const c = new OffscreenCanvas(1, 1).getContext('2d')!
					c.fillStyle = colour
					c.fillRect(0, 0, 1, 1)
					const [r, g, b] = [...c.getImageData(0, 0, 1, 1).data].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4))
					return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
				}
				const [edge, block] = [getComputedStyle(el).borderTopColor, getComputedStyle(el.parentElement!).backgroundColor].map(luminance)
				return (Math.max(edge!, block!) + 0.05) / (Math.min(edge!, block!) + 0.05)
			})
			expect(ratio, `${theme} ${accent}`).toBeGreaterThan(2.5)
		}
	}
})

test('with a contrast theme the colours, the open chapter and the section you are in still show', async ({ page }) => {
	await page.emulateMedia({ forcedColors: 'active', reducedMotion: 'reduce' })
	const paints = (css: string) => page.locator(css).filter({ visible: true }).evaluateAll((all) => all.map((el) => getComputedStyle(el).backgroundColor))
	for (const width of [1440, 390]) {
		await page.setViewportSize({ width, height: 900 })
		await page.goto('/')
		if (width < 1024) {
			await page.locator('.bar__menu').click()
			const [intro, work] = await paints('.menu a')
			expect(intro).not.toBe(work)
			await page.keyboard.press('Escape')
			await page.locator('.bar__params').click()
		}
		expect(new Set(await paints('.swatch')).size).toBe(4)
		const [first, , open] = await paints('.wf__tab')
		expect(open).not.toBe(first)
	}
	// Each line of the name on its own, with no plate that cuts the other
	expect(await page.locator('.hero__name .display').evaluateAll((all) => all.map((el) => getComputedStyle(el).forcedColorAdjust))).toEqual(['none', 'none'])
})

const views = [
	{ width: 1440, path: '/', theme: 'light', accent: 'blue' },
	{ width: 1440, path: '/it/', theme: 'dark', accent: 'blue' },
	{ width: 1440, path: '/', theme: 'light', accent: 'red' },
	{ width: 1440, path: '/', theme: 'light', accent: 'lime' },
	{ width: 1440, path: '/', theme: 'dark', accent: 'ink' },
	{ width: 390, path: '/', theme: 'light', accent: 'blue' },
	{ width: 390, path: '/it/', theme: 'dark', accent: 'red' },
]
for (const { width, path, theme, accent } of views) test(`axe finds nothing at ${path}, ${width} px, ${theme} ${accent}`, async ({ page }) => {
	await saved(page, { 'al-params': JSON.stringify({ theme, accent }) })
	await page.setViewportSize({ width, height: 900 })
	await page.emulateMedia({ reducedMotion: 'reduce' })
	await page.goto(path)
	await page.locator('.tv__screen').evaluate((el) => el.scrollIntoView())
	await page.waitForTimeout(300)
	expect(await faults(page)).toEqual([])
})
