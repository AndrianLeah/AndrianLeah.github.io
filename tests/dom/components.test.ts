import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import { render } from '../../src/entry-server'
import { createLandingApp } from '../../src/app'
import GuidesSection from '../../src/components/GuidesSection.vue'
import HeroSection from '../../src/components/HeroSection.vue'
import LanguageSwitch from '../../src/components/LanguageSwitch.vue'
import ParametersPanel from '../../src/components/ParametersPanel.vue'
import StackSection from '../../src/components/StackSection.vue'
import TopBar from '../../src/components/TopBar.vue'
import CathodeScreen from '../../src/components/tv/CathodeScreen.vue'
import TvSet from '../../src/components/tv/TvSet.vue'
import XtraScreen from '../../src/components/tv/XtraScreen.vue'
import WorkflowSection from '../../src/components/WorkflowSection.vue'
import WorkSection from '../../src/components/WorkSection.vue'
import { params } from '../../src/composables/params'
import { LANGS } from '../../src/data/content'
import { columnLefts } from '../../src/lib/grid'
import { QUERY } from '../../src/lib/media'
import { place, press, show } from './dom'
import { stubIntersection, stubMedia } from '../stubs'

/** jsdom doesn't know `inert`, so Vue writes it as text */
const inert = (el: Element) => el.getAttribute('inert') === 'true'

beforeEach(() => {
	stubMedia(QUERY.reducedMotion)
	stubIntersection()
	vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
	vi.stubGlobal('fetch', () => Promise.reject(new TypeError('offline')))
	Element.prototype.scrollIntoView = () => {}
	// jsdom has no layout: everything is on screen, below the bar
	Element.prototype.getBoundingClientRect = Range.prototype.getBoundingClientRect = () => new DOMRect(0, 100, 1000, 400)
})

describe.each(LANGS)('the whole page in $lang', ({ lang }) => {
	it('is written before the scripts, and the app takes it over without a difference', async () => {
		const [warn, error] = [vi.spyOn(console, 'warn').mockImplementation(() => {}), vi.spyOn(console, 'error').mockImplementation(() => {})]
		const html = await render(lang)
		document.body.innerHTML = `<div id="app">${html}</div>`
		const app = createLandingApp(lang)
		app.mount('#app')
		await nextTick()
		expect(warn.mock.calls.concat(error.mock.calls)).toEqual([])
		expect(document.querySelectorAll('main > section')).toHaveLength(7)
		expect(document.querySelectorAll('h1')).toHaveLength(1)
		app.unmount()
	})
})

describe('the drawings on the cards', () => {
	it('are pictures: a screen reader skips them and nothing in them takes focus', () => {
		const drawings = show(WorkSection).findAll('.card__visual')
		expect(drawings.map((drawing) => [drawing.attributes('aria-hidden'), drawing.findAll('a, button, input, select, [tabindex], [role]').length])).toEqual(Array(3).fill(['true', 0]))
	})
})

describe('the hero', () => {
	it('says its figures as they are read', () => {
		const wrapper = show(HeroSection)
		expect(wrapper.findAll('.hero__figures li').map((li) => li.element.textContent)).toEqual(['3,000+ USERS', '99 COMPONENTS', '10,000+ COMMITS'])
	})

	/** The hero in a window this wide, its name ending `past` where the tokens put it */
	const open = async (width: number, past = 0) => {
		stubMedia(QUERY.crosshair)
		const page = Math.min(width, 1440)
		const lefts = columnLefts(width, { cols: 12, gutter: 24, margin: 48, maxw: 1440 })
		vi.stubGlobal('getComputedStyle', () => ({ fontSize: `${(page - 96) * 340 / 1344}px`, paddingRight: '48px' }))
		Element.prototype.getBoundingClientRect = function () {
			const left = this.parentElement?.matches('.hero__colnums') ? lefts[[...this.parentElement.children].indexOf(this)]! : 0
			return new DOMRect(left, 56, left ? (page - 96 - 264) / 12 : width, 1000)
		}
		Range.prototype.getBoundingClientRect = () => new DOMRect(lefts[0], 20, (page - 96) * 0.8455 + past, 400)
		const wrapper = show(HeroSection)
		await nextTick()
		const px = (selector: string, side: 'left' | 'top' | 'height' = 'left') => Math.round(parseFloat(wrapper.find<HTMLElement>(selector).element.style[side]))
		const point = async (x: number) => {
			wrapper.find('.hero').element.dispatchEvent(new PointerEvent('pointermove', { clientX: x, clientY: 400, bubbles: true }))
			await nextTick()
		}
		return { wrapper, px, point }
	}
	it.each([[1920, 1428, false], [1440, 1188, false], [1280, 1055, true], [1024, 841, true]])('has its measurements in the two columns the name leaves free, at %d px', async (width, eleven, twoLines) => {
		const { wrapper, px } = await open(width)
		expect(wrapper.find('.hud__dim').exists()).toBe(true)
		expect([px('.hud__free'), px('.hud__v'), px('.hud__readout')]).toEqual([eleven, eleven, eleven])
		expect(wrapper.find('.hud__readout').text()).toMatch(twoLines ? /^X \d{4} {2}Y \d{4}\nCOL 11$/ : /^X \d{4} {2}Y \d{4} {2}· {2}COL 11$/)
	})
	it('has a crosshair that rests above the words, and is as tall as the hero once the pointer is there', async () => {
		const { wrapper, px, point } = await open(1440)
		// The name's box is 36 px above the hero's here and its capitals 63 px in it; the second line, then 26 px past it
		expect(px('.hud__v', 'height')).toBe(-36 + 63 + 276 + 272 + 26)
		await point(700)
		expect(wrapper.find<HTMLElement>('.hud__v').element.style.height).toBe('')
	})
	it('has no dimension where another font takes the name into those columns', async () => {
		const { wrapper } = await open(1440, 60)
		expect(wrapper.find('.hud__dim').exists()).toBe(false)
	})
	it.each([[1440, 1188], [1920, 1668]])('has a readout that follows the pointer to a stop at the margin, at %d px', async (width, stop) => {
		const { px, point } = await open(width)
		const seen: number[] = []
		for (const x of [700, stop - 20, stop + 5, width - 1]) {
			await point(x)
			seen.push(px('.hud__readout') - px('.hud__v'))
		}
		expect(seen.slice(0, 2)).toEqual([16, 16])
		expect(px('.hud__readout')).toBe(stop)
	})

	describe('on the first page of a visit', () => {
		const root = document.documentElement
		beforeEach(() => {
			root.dataset.drawing = ''
			vi.useFakeTimers()
		})
		afterEach(() => {
			delete root.dataset.drawing
			vi.useRealTimers()
		})
		it('draws its measurements, then leaves the page as any other', async () => {
			const { wrapper } = await open(1440)
			expect(wrapper.find('.hud').classes()).toContain('is-drawing')
			vi.advanceTimersByTime(600)
			await nextTick()
			expect(wrapper.find('.hud').classes()).not.toContain('is-drawing')
			expect(root.dataset.drawing).toBeUndefined()
		})
		it('cuts to the live crosshair when the pointer moves first', async () => {
			const { wrapper, px, point } = await open(1440)
			await point(660)
			expect(wrapper.find('.hud').classes()).not.toContain('is-drawing')
			expect(px('.hud__v')).toBe(660)
			// The grid's lines go on
			expect(root.dataset.drawing).toBe('')
		})
	})
})

describe('the chapters', () => {
	const tabs = () => [...document.querySelectorAll<HTMLElement>('[role="tab"]')]
	const open = () => tabs().findIndex((tab) => tab.getAttribute('aria-selected') === 'true')
	it('turn with ← → and with ↑ ↓ Home End on the tabs, round the ends', async () => {
		show(WorkflowSection)
		tabs()[open()]!.focus()
		const seen: number[] = [open()]
		for (const key of ['ArrowRight', 'ArrowDown', 'ArrowRight', 'ArrowLeft', 'Home', 'End']) {
			press(key)
			await nextTick()
			await nextTick()
			seen.push(open())
			expect(document.activeElement).toBe(tabs()[open()])
		}
		expect(seen).toEqual([2, 3, 4, 0, 4, 0, 4])
	})
	it('leave Alt+← to the browser', () => {
		show(WorkflowSection)
		tabs()[2]!.focus()
		expect(press('ArrowLeft', { altKey: true }).defaultPrevented).toBe(false)
		expect(open()).toBe(2)
	})
	it('keep focus on the panel\'s button at the end, and name where it goes', async () => {
		const wrapper = show(WorkflowSection)
		const next = wrapper.findAll<HTMLButtonElement>('.wf__nav button')[1]!
		next.element.focus()
		await next.trigger('click')
		expect(next.text()).toMatch(/^5 → \w/)
		await next.trigger('click')
		await next.trigger('click')
		expect(open()).toBe(4)
		expect(document.activeElement).toBe(next.element)
		expect([next.attributes('aria-disabled'), next.text()]).toEqual(['true', '→'])
	})
	it('are an accordion on phones, with no tab roles left', async () => {
		stubMedia(QUERY.phone, QUERY.reducedMotion)
		const wrapper = show(WorkflowSection)
		await nextTick()
		expect(wrapper.findAll('[role="tab"], [role="tablist"]')).toHaveLength(0)
		const rows = wrapper.findAll('[aria-expanded]')
		await rows[0]!.trigger('click')
		expect(rows.map((row) => row.attributes('aria-expanded'))).toEqual(['true', 'false', 'false', 'false', 'false'])
	})
})

describe('the panel', () => {
	it('holds every chapter and gives only the open one to the keys and to a screen reader', async () => {
		const wrapper = show(WorkflowSection)
		const shown = () => wrapper.findAll('.wf__page').map(({ element }) => !inert(element))
		expect(shown()).toEqual([false, false, true, false, false])
		await wrapper.findAll('[role="tab"]')[0]!.trigger('click')
		await nextTick()
		expect(shown()).toEqual([true, false, false, false, false])
	})
})

describe('the block that marks the open chapter', () => {
	/** What the browser was asked to move, and what of it is still on its way */
	let moves: { el: Element; frames: Keyframe[]; timing: KeyframeAnimationOptions; on: boolean }[]
	const moving = () => moves.filter(({ on }) => on)
	beforeEach(() => {
		moves = []
		stubMedia()
		Element.prototype.animate = function (this: Element, frames, timing) {
			const move = { el: this, frames: frames as Keyframe[], timing: timing as KeyframeAnimationOptions, on: true }
			moves.push(move)
			return { cancel: () => { move.on = false } } as Animation
		}
	})
	afterEach(() => { Reflect.deleteProperty(Element.prototype, 'animate') })
	const setup = () => {
		const wrapper = show(WorkflowSection)
		const list = wrapper.find<HTMLElement>('.wf__list')
		return {
			wrapper,
			tab: (i: number) => wrapper.findAll<HTMLElement>('.wf__tab')[i]!,
			state: () => [list.element.style.getPropertyValue('--at'), list.classes('is-turning')],
		}
	}
	it('slides to a chapter you press and is there at once from the keyboard', async () => {
		const { tab, state } = setup()
		await tab(4).trigger('click')
		await nextTick()
		expect(state()).toEqual(['4', true])
		expect(moving()).toHaveLength(2)
		tab(4).element.focus()
		press('ArrowUp')
		await nextTick()
		await nextTick()
		expect(state()).toEqual(['3', false])
		expect(moving()).toHaveLength(0)
	})
	it('turns the panel with it: the same way, for as long', async () => {
		const { wrapper, tab } = setup()
		for (const [i, from] of [[4, 'inset(0 0 100% 0)'], [1, 'inset(100% 0 0 0)']] as const) {
			await tab(i).trigger('click')
			await nextTick()
			// The one before it was cut to its end
			const [block, page] = moving()
			expect(moving()).toHaveLength(2)
			expect([block!.el, page!.el]).toEqual([wrapper.find('.wf__block').element, wrapper.findAll('.wf__page')[i]!.element])
			expect(page!.frames[0]!.clipPath).toBe(from)
			expect(page!.timing).toEqual(block!.timing)
		}
	})
	it('leaves the old chapter underneath until it lands', async () => {
		vi.useFakeTimers()
		const { wrapper, tab, state } = setup()
		await tab(3).trigger('click')
		await nextTick()
		expect(wrapper.findAll('.wf__page')[2]!.classes('is-under')).toBe(true)
		vi.advanceTimersByTime(1000)
		vi.useRealTimers()
		await nextTick()
		expect(wrapper.find('.is-under').exists()).toBe(false)
		expect(state()).toEqual(['3', false])
		expect(moving()).toHaveLength(0)
	})
	it('is there at once with reduced motion', async () => {
		stubMedia(QUERY.reducedMotion)
		const { tab, state } = setup()
		await tab(4).trigger('click')
		await nextTick()
		expect(state()).toEqual(['4', false])
		expect(moves).toEqual([])
	})
})

describe('the row you tap on a phone', () => {
	/** Rows of 58 px and the open chapter's text, 170 tall, under its own; as the page scrolls they move */
	function setup(...media: string[]) {
		let scrolled = 0
		stubMedia(QUERY.phone, ...media)
		vi.stubGlobal('scrollBy', ({ top, behavior }: ScrollToOptions) => { if (behavior === 'instant') scrolled += top! })
		const wrapper = show(WorkflowSection)
		const rows = wrapper.findAll<HTMLElement>('.wf__tab').map(({ element }) => element)
		const top = (i: number) => 300 + i * 58 + (i > rows.findIndex((row) => row.getAttribute('aria-expanded') === 'true') ? 170 : 0) - scrolled
		rows.forEach((row, i) => { row.getBoundingClientRect = () => new DOMRect(20, top(i), 350, 58) })
		return { rows, top, scrolled: () => scrolled }
	}
	it('stays where it is: the page scrolls by what closes above it, at once', async () => {
		const { rows, top, scrolled } = setup(QUERY.reducedMotion)
		await nextTick()
		for (const [i, by] of [[4, -170], [0, -170], [2, -340]] as const) {
			const before = top(i)
			rows[i]!.click()
			await nextTick()
			await nextTick()
			expect(rows[i]!.getAttribute('aria-expanded')).toBe('true')
			expect([top(i), scrolled()]).toEqual([before, by])
		}
	})
	it('stays open when tapped again', async () => {
		const { rows, scrolled } = setup(QUERY.reducedMotion)
		await nextTick()
		rows[2]!.click()
		await nextTick()
		expect([rows[2]!.getAttribute('aria-expanded'), scrolled()]).toEqual(['true', 0])
	})
})

describe('the keys that scroll the page', () => {
	it.each([['the chapters', WorkflowSection], ['the projects', GuidesSection]])('stay the page\'s over %s, with focus elsewhere', async (_, component) => {
		show(component)
		await nextTick()
		for (const key of ['ArrowDown', 'ArrowUp', ' ', 'PageDown', 'PageUp', 'Home', 'End']) expect(press(key).defaultPrevented, key).toBe(false)
		// While its own are taken
		expect(press('ArrowRight').defaultPrevented).toBe(true)
	})
})

describe('the shelf', () => {
	it('moves with ← → and digits, and turns a book over with focus on the visible side', async () => {
		const wrapper = show(GuidesSection)
		const fronts = wrapper.findAll<HTMLButtonElement>('.face--front').map(({ element }) => element)
		fronts[0]!.focus()
		press('ArrowLeft')
		expect(document.activeElement).toBe(fronts[3])
		press('2')
		expect(document.activeElement).toBe(fronts[1])
		expect(press('5').defaultPrevented).toBe(false)
		fronts[1]!.click()
		await nextTick()
		await nextTick()
		expect(document.activeElement?.className).toBe('b-turn')
		expect(inert(fronts[1]!)).toBe(true)
	})
	it('has a head like the TV\'s, with the numbers its projects have', () => {
		const wrapper = show(GuidesSection)
		expect(wrapper.findAll('.part-head').map((head) => head.find('h3').text())).toEqual(['AI TOOLS', 'INSTALLED ON MY TV', 'ALSO ON GITHUB'])
		expect(wrapper.findAll('.head .label').map((label) => label.text())).toEqual(['01–04', '05–08'])
		// Every heading one level under the one before it, or back up
		const levels = wrapper.findAll('h2, h3, h4').map(({ element }) => Number(element.tagName[1]))
		expect(levels).toEqual([2, 3, 4, 4, 4, 4, 3, 3])
	})
	it('names each front by what it shows', () => {
		const wrapper = show(GuidesSection)
		const front = wrapper.find('.face--front')
		expect(front.attributes('aria-label')).toBeUndefined()
		expect(front.text()).toContain('One AI')
	})
})

describe('a book turned by hand', () => {
	/** A drag along the cover, 300 px wide; each move takes 16 ms */
	function hold(book: Element) {
		const lift = book.querySelector<HTMLElement>('.book__lift')!
		Object.defineProperty(lift, 'clientWidth', { value: 300 })
		lift.setPointerCapture = () => {}
		let time = 1000
		const send = (type: string, x: number, init: PointerEventInit = {}, after = 16) => {
			const e = new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, pointerType: 'mouse', ...init })
			Object.defineProperty(e, 'timeStamp', { value: (time += after) })
			book.querySelector(book.classList.contains('is-flipped') ? '.b-title' : '.face--front')!.dispatchEvent(e)
			return e
		}
		return { send, angle: () => book.querySelector<HTMLElement>('.book__inner')!.style.transform }
	}
	const shelf = () => {
		stubMedia()
		return show(GuidesSection).findAll('.book').map(({ element }) => element)
	}
	const click = (book: Element) => book.querySelector<HTMLElement>('.face--front')!.click()

	it('follows the pointer, half a turn for its width, and stays on the side it is let go on', async () => {
		const [book] = shelf()
		const { send, angle } = hold(book!)
		send('pointerdown', 280)
		send('pointermove', 270)
		for (const x of [240, 200, 160, 120, 90]) send('pointermove', x)
		expect(angle()).toBe('rotateY(108.00deg)')
		send('pointerup', 90, {}, 200)
		await nextTick()
		expect(book!.classList).toContain('is-flipped')
		// The click a drag ends with is not another turn
		click(book!)
		await nextTick()
		expect(book!.classList).toContain('is-flipped')
	})
	it('goes back when let go early, and over when thrown', async () => {
		const [book, other] = shelf()
		const slow = hold(book!)
		slow.send('pointerdown', 280)
		slow.send('pointermove', 270)
		slow.send('pointermove', 200)
		slow.send('pointerup', 200, {}, 200)
		await nextTick()
		expect(book!.classList).not.toContain('is-flipped')
		const fast = hold(other!)
		fast.send('pointerdown', 280)
		fast.send('pointermove', 270)
		fast.send('pointermove', 235)
		fast.send('pointermove', 200)
		fast.send('pointerup', 200)
		await nextTick()
		expect(other!.classList).toContain('is-flipped')
	})
	it('still turns with a click, when the pointer hardly moved', async () => {
		const [book] = shelf()
		const { send } = hold(book!)
		send('pointerdown', 100)
		send('pointermove', 103)
		send('pointerup', 103)
		click(book!)
		await nextTick()
		expect(book!.classList).toContain('is-flipped')
	})
	it('leaves a finger on the phone\'s shelf to the shelf', () => {
		stubMedia(QUERY.phone)
		const book = show(GuidesSection).find('.book').element
		const { send, angle } = hold(book)
		send('pointerdown', 280, { pointerType: 'touch' })
		send('pointermove', 200, { pointerType: 'touch' })
		send('pointermove', 100, { pointerType: 'touch' })
		expect(angle()).toBe('')
	})
})

describe('the TV', () => {
	it('keeps keyboard focus inside as an app opens and closes', async () => {
		const wrapper = show(TvSet)
		await nextTick()
		const dock = wrapper.findAll<HTMLButtonElement>('.dock')
		dock[0]!.element.focus()
		press('ArrowRight')
		await nextTick()
		await nextTick()
		expect(document.activeElement).toBe(dock[1]!.element)
		await dock[1]!.trigger('click')
		await nextTick()
		expect(document.activeElement?.getAttribute('aria-label')).toBe(wrapper.find('.tv__back').attributes('aria-label'))
		expect(wrapper.findAll('.dock').every(({ element }) => inert(element))).toBe(true)
		press('Escape')
		await nextTick()
		await nextTick()
		expect(document.activeElement).toBe(dock[1]!.element)
	})
	it('leaves focus on the remote\'s key you press, ⏻ included', async () => {
		const wrapper = show(TvSet)
		await nextTick()
		for (const [key, app] of [['right', false], ['ok', true], ['power', false]] as const) {
			const button = wrapper.find<HTMLButtonElement>(`.remote__${key}`)
			// As a click does in a browser
			button.element.focus()
			await button.trigger('click')
			await nextTick()
			expect(wrapper.find('.tv__back').exists(), key).toBe(app)
			expect(document.activeElement, key).toBe(button.element)
		}
	})
	it('says nothing to a screen reader until it has been on screen', async () => {
		const io = stubIntersection()
		const wrapper = show(TvSet)
		await nextTick()
		const said = () => wrapper.find('[aria-live]').text()
		expect(said()).toBe('')
		io.see(wrapper.find('.tv__screen').element, 0.6)
		await nextTick()
		expect(said()).not.toBe('')
	})
	it('starts by itself once it stays in view, not when a jump to a far section flies past it', async () => {
		vi.useFakeTimers()
		onTestFinished(() => { vi.useRealTimers() })
		stubMedia()
		const io = stubIntersection()
		const wrapper = show(TvSet)
		const screen = wrapper.find('.tv__screen')
		/** What is on after `ms` with this much of the TV on screen, and what a screen reader was told */
		const see = async (ratio: number, ms: number) => {
			io.see(screen.element, ratio)
			vi.advanceTimersByTime(ms)
			await nextTick()
			return [screen.classes()[1], screen.find('[aria-live]').text() !== '']
		}
		expect(await see(0.6, 200)).toEqual(['is-off', false])
		expect(await see(0.2, 5000)).toEqual(['is-off', false])
		expect(await see(0.6, 500)).toEqual(['is-start', true])
	})
	/** Whether the opening hides the whole of the app's screen, and how many things are on it */
	const covered = (app: Element): [boolean, number] => {
		const [picture, room] = [app.querySelector('img')!, app.querySelector<HTMLElement>('.room')]
		return [Number(room?.style.opacity ?? 0) > 0.99 || picture.style.clipPath === 'inset(50% 0)', app.childElementCount]
	}
	it.each([['Xtra TV', XtraScreen], ['Cathode', CathodeScreen]])('brings %s in already under its opening, which then goes', async (_, screen) => {
		vi.useFakeTimers()
		const animate = vi.fn()
		Object.assign(Element.prototype, { animate })
		onTestFinished(() => {
			vi.useRealTimers()
			Reflect.deleteProperty(Element.prototype, 'animate')
		})
		stubMedia()
		const app = show(screen).element as Element
		// Before the first frame: the app as a whole starts from nothing, covered
		await nextTick()
		expect(animate.mock.contexts).toEqual([app])
		expect(animate.mock.calls[0]![0]).toEqual([{ opacity: 0 }, { opacity: 1 }])
		expect(covered(app)[0]).toBe(true)
		vi.advanceTimersByTime(400)
		await nextTick()
		expect(covered(app)[0]).toBe(true)
		vi.advanceTimersByTime(2000)
		await nextTick()
		expect(covered(app)).toEqual([false, 1])
	})
	it.each([['Xtra TV', XtraScreen], ['Cathode', CathodeScreen]])('has %s there at once with reduced motion', async (_, screen) => {
		const app = show(screen).element as Element
		await nextTick()
		expect(covered(app)).toEqual([false, 1])
	})
})

describe('the stack', () => {
	/** The technology that is on in each group, and the one whose use is shown */
	const on = (wrapper: ReturnType<typeof show>) => ['button.is-on', '.use.is-on b'].map((css) => wrapper.findAll(css).map((el) => el.text()))
	const first = ['Vue 3', 'Konva', 'Vitest', 'Electron', 'Claude Code']
	it('says where the first of each group was used, before the scripts too', async () => {
		expect(on(show(StackSection))).toEqual([first, first])
		document.body.innerHTML = await render('en')
		expect([...document.querySelectorAll('.use.is-on b')].map((b) => b.textContent)).toEqual(first)
	})
	it('says it of the one pointed at or in focus, and keeps the last', async () => {
		const wrapper = show(StackSection)
		const chip = (name: string) => wrapper.findAll('button.chip').find((el) => el.text() === name)!
		await chip('React').trigger('mouseenter')
		await chip('MCP').trigger('focus')
		const now = ['React', 'Konva', 'Vitest', 'Electron', 'MCP']
		expect(on(wrapper)).toEqual([now, now])
		await chip('React').trigger('mouseleave')
		await chip('MCP').trigger('blur')
		expect(on(wrapper)).toEqual([now, now])
		await chip('Vue 3').trigger('focus')
		expect(on(wrapper)[0]![0]).toBe('Vue 3')
	})
	it('describes every technology by its own use', () => {
		const wrapper = show(StackSection)
		for (const chip of wrapper.findAll('button.chip')) {
			const where = document.getElementById(chip.attributes('aria-describedby')!)!
			expect(where.parentElement!.querySelector('b')!.textContent).toBe(chip.text())
		}
	})
})

describe('a sheet', () => {
	beforeEach(() => {
		vi.useFakeTimers()
		stubMedia(QUERY.phone)
		// jsdom has the element without its methods. As in a browser, the close event comes a moment later
		Object.assign(HTMLDialogElement.prototype, {
			showModal(this: HTMLDialogElement) { this.open = true },
			close(this: HTMLDialogElement) {
				this.open = false
				setTimeout(() => this.dispatchEvent(new Event('close')))
			},
		})
	})
	afterEach(() => { vi.useRealTimers() })

	/** The menu, open, and its state after some time */
	async function menu() {
		const wrapper = show(TopBar)
		const [opener, sheet] = [wrapper.find('.bar__menu'), wrapper.find<HTMLDialogElement>('dialog')]
		await opener.trigger('click')
		return {
			opener, sheet, button: sheet.find('button'),
			after: async (ms: number) => {
				vi.advanceTimersByTime(ms)
				await nextTick()
				return !sheet.element.open ? 'closed' : sheet.classes('is-leaving') ? 'leaving' : 'open'
			},
		}
	}

	it('closes once it is down, also when pressed twice', async () => {
		const { button, after } = await menu()
		expect(await after(1000)).toBe('open')
		await button.trigger('click')
		expect(await after(200)).toBe('leaving')
		await button.trigger('click')
		expect(await after(80)).toBe('closed')
	})
	it('closes in a hidden tab, where no frame comes', async () => {
		vi.stubGlobal('requestAnimationFrame', () => 1)
		const { button, after } = await menu()
		await button.trigger('click')
		expect(await after(1000)).toBe('closed')
	})
	it('stays when it is asked back on its way down', async () => {
		const { opener, button, after } = await menu()
		await button.trigger('click')
		await after(100)
		await opener.trigger('click')
		expect(await after(1000)).toBe('open')
	})
	it('goes down on Escape, and a second one, which the browser doesn\'t ask about, leaves nothing behind', async () => {
		const { opener, sheet, after } = await menu()
		const escape = new Event('cancel', { cancelable: true })
		sheet.element.dispatchEvent(escape)
		expect([escape.defaultPrevented, await after(100)]).toEqual([true, 'leaving'])
		sheet.element.close()
		await after(1)
		await opener.trigger('click')
		expect(await after(1000)).toBe('open')
	})
	it('closes on a press outside it, not on one inside', async () => {
		const { sheet, after } = await menu()
		// Its box starts at 100, see above
		await sheet.trigger('click', { clientY: 300 })
		expect(await after(0)).toBe('open')
		await sheet.trigger('click', { clientY: 40 })
		expect(await after(0)).toBe('leaving')
	})
	it('goes down as a tapped link moves the page, and at once for one followed from the keyboard', async () => {
		const { opener, sheet, after } = await menu()
		await sheet.find('a').trigger('click', { detail: 1 })
		expect(await after(100)).toBe('leaving')
		await after(300)
		await opener.trigger('click')
		await sheet.find('a').trigger('click', { detail: 0 })
		expect(sheet.element.open).toBe(false)
	})
	it('closes at once with reduced motion, and in a window that grows to the desktop layout', async () => {
		const change = stubMedia(QUERY.phone)
		const { opener, sheet, button } = await menu()
		change(QUERY.phone, false)
		await nextTick()
		expect(sheet.element.open).toBe(false)
		change(QUERY.reducedMotion, true)
		await opener.trigger('click')
		await button.trigger('click')
		expect(sheet.element.open).toBe(false)
	})
})

describe('the parameters', () => {
	it('show the chosen value in brackets and change it', async () => {
		const wrapper = show(ParametersPanel)
		const row = wrapper.findAll('.params__options')[0]!
		expect(row.findAll('button').map((b) => b.element.textContent)).toEqual(['[0]', ' 2 ', ' 8 ', ' 16 '])
		await row.findAll('button')[2]!.trigger('click')
		expect(params.radius).toBe('8')
		expect(row.findAll('button').map((b) => b.attributes('aria-pressed'))).toEqual(['false', 'false', 'true', 'false'])
		params.radius = '0'
	})
})

describe('the language switch', () => {
	it('is a plain link that keeps the choice', async () => {
		const wrapper = show(LanguageSwitch)
		const link = wrapper.find('a')
		expect(link.attributes()).toMatchObject({ href: '/it/', hreflang: 'it', lang: 'it' })
		link.element.addEventListener('click', (e) => e.preventDefault())
		await link.trigger('click')
		expect(localStorage.getItem('al-lang')).toBe('it')
	})

	/** On a page read as far as 30 % of its first section, whose bar ends at 56 px */
	const reading = () => {
		const wrapper = show(LanguageSwitch)
		document.body.insertAdjacentHTML('beforeend', '<header class="bar"></header><section id="top"></section>')
		place(document.querySelector('.bar')!, 0, 56)
		place(document.getElementById('top')!, -244, 1000)
		const link = wrapper.find('a')
		link.element.addEventListener('click', (e) => e.preventDefault())
		sessionStorage.clear()
		return link
	}
	const kept = () => JSON.parse(sessionStorage.getItem('al-place') ?? 'null') as unknown
	/** Another page takes this one's place, crossing over it */
	const swap = () => {
		const viewTransition = { ready: Promise.reject(new DOMException('skipped', 'AbortError')), types: new Set<string>(), skipTransition: vi.fn() }
		window.dispatchEvent(Object.assign(new Event('pageswap'), { viewTransition }))
		return viewTransition
	}

	it('takes your place along, and whether a key did it', async () => {
		const link = reading()
		await link.trigger('click', { detail: 1 })
		expect(kept()).toEqual({ to: 'it', keys: false, id: 'top', through: 0.3, y: 56 })
		await link.trigger('click', { detail: 0 })
		expect(kept()).toMatchObject({ keys: true })
	})
	it('leaves nothing behind when it opens in another tab', async () => {
		const link = reading()
		await link.trigger('click', { ctrlKey: true })
		expect(localStorage.getItem('al-lang')).toBe('it')
		expect(kept()).toBeNull()
		expect(swap().skipTransition).toHaveBeenCalled()
	})
	it('crosses over once, from where you have scrolled to; any other page is simply opened', async () => {
		const link = reading()
		await link.trigger('click', { detail: 1 })
		place(document.getElementById('top')!, -444, 1000)
		const { types, skipTransition } = swap()
		expect([...types]).toEqual(['language'])
		expect(skipTransition).not.toHaveBeenCalled()
		expect(kept()).toMatchObject({ through: 0.5 })
		// Back here from the browser's memory, and away by another link
		sessionStorage.clear()
		const other = swap()
		expect(other.types.size).toBe(0)
		expect(other.skipTransition).toHaveBeenCalled()
		expect(kept()).toBeNull()
	})
})
