// What the page does on its own as you read it: the keys that follow the scroll, the section counter, the titles
import { defineComponent, h, nextTick, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from 'vitest'
import SectionBlock from '../../src/components/SectionBlock.vue'
import { REST_AFTER, useAwake } from '../../src/composables/awake'
import { isPlainKey, useKeyPart } from '../../src/composables/keys'
import { currentSection, smoothLinks, watchSections } from '../../src/composables/sections'
import type { Content } from '../../src/data/content'
import { place, press, show } from './dom'
import { stubIntersection } from '../stubs'

describe('the keys that follow the scroll', () => {
	/** A part with one button, taking →; `own` counts the keys its own listener got */
	const part = (name: string) => {
		const taken: string[] = []
		const own: string[] = []
		const wrapper = show(defineComponent({
			setup() {
				const el = ref<HTMLElement>()
				useKeyPart({ el, take: (e, idle) => { if (e.key !== 'ArrowRight' && !(e.key === 'Enter' && idle)) return false; taken.push(e.key); return true } })
				return () => h('div', { ref: el, onKeydown: (e: KeyboardEvent) => own.push(e.key) }, [h('button', name)])
			},
		}))
		const el = wrapper.element as HTMLElement
		return { el, button: el.querySelector('button')!, taken, own }
	}
	let a: ReturnType<typeof part>
	let b: ReturnType<typeof part>
	beforeEach(() => {
		vi.stubGlobal('innerHeight', 900)
		;[a, b] = [part('a'), part('b')]
		place(a.el, 100, 400)
		place(b.el, 700, 400)
	})

	it('go to the part most on screen', () => {
		expect(press('ArrowRight').defaultPrevented).toBe(true)
		expect([a.taken, b.taken]).toEqual([['ArrowRight'], []])
		place(a.el, -380, 400)
		place(b.el, 220, 400)
		press('ArrowRight')
		expect(b.taken).toEqual(['ArrowRight'])
	})
	it('go nowhere when no part is half in view, nor when the part doesn\'t want them', () => {
		place(a.el, 800, 400)
		place(b.el, 1300, 400)
		expect(press('ArrowRight').defaultPrevented).toBe(false)
		place(a.el, 100, 400)
		expect(press('ArrowDown').defaultPrevented).toBe(false)
	})
	it.each(['altKey', 'ctrlKey', 'metaKey', 'shiftKey'] as const)('leave a shortcut with %s to the browser', (key) => {
		expect(press('ArrowRight', { [key]: true }).defaultPrevented).toBe(false)
		expect(a.taken).toEqual([])
	})
	it('take a digit typed with Shift, as on a French keyboard', () => {
		expect(isPlainKey(new KeyboardEvent('keydown', { key: '2', shiftKey: true }))).toBe(true)
	})
	it('leave the part with focus its own keys', () => {
		a.button.focus()
		press('ArrowRight')
		expect([a.taken, a.own]).toEqual([[], ['ArrowRight']])
	})
	it('do not come back to a part scrolled out of sight with focus in it', () => {
		a.button.focus()
		place(a.el, -900, 400)
		place(b.el, 1200, 400)
		press('ArrowRight')
		expect([a.own, b.taken]).toEqual([[], []])
		place(b.el, 100, 400)
		press('ArrowRight')
		expect([a.own, b.taken]).toEqual([[], ['ArrowRight']])
	})
	it('stay with a field you are typing in, an open sheet, and a link Enter opens', () => {
		document.body.insertAdjacentHTML('beforeend', '<input><a href="#x">x</a>')
		document.querySelector('input')!.focus()
		press('ArrowRight')
		document.querySelector('a')!.focus()
		press('Enter')
		expect(a.taken).toEqual([])
		document.body.insertAdjacentHTML('beforeend', '<dialog open></dialog>')
		press('ArrowRight')
		expect(a.taken).toEqual([])
	})
})

describe('the section you are reading', () => {
	const sections = ['top', 'work', 'contact'].map((id) => ({ id })) as unknown as Content['sections']
	let stop = () => {}
	let io: ReturnType<typeof stubIntersection>
	const el = (id: string) => document.getElementById(id)!
	beforeEach(() => {
		io = stubIntersection()
		document.body.innerHTML = sections.map(({ id }) => `<section id="${id}"></section>`).join('')
		stop = watchSections(sections)
	})
	afterEach(() => stop())

	it('is the one across the middle; around an edge, the lower one, both ways', () => {
		io.see(el('top'), 0.5)
		expect(currentSection.value).toBe('top')
		io.see(el('work'), 0.1)
		expect(currentSection.value).toBe('work')
		io.see(el('work'), 0)
		expect(currentSection.value).toBe('top')
	})
	it('is the last once it is wholly in view, even if it never reaches the middle', () => {
		io.see(el('work'), 0.5)
		// Told at that point, not at 1, which a fraction of a pixel can keep from coming
		expect(io.all.find(({ targets }) => targets.length === 1)?.options?.threshold).toContain(0.99)
		io.see(el('contact'), 0.995, 1)
		expect(currentSection.value).toBe('contact')
		io.see(el('contact'), 0.6, 1)
		expect(currentSection.value).toBe('work')
	})
	it('is the one a link took you to, even if it ends above the middle, until the page moves on', () => {
		location.hash = '#work'
		place(el('work'), 72, 300)
		io.see(el('contact'), 0.4)
		expect(currentSection.value).toBe('work')
		place(el('work'), -40, 300)
		document.dispatchEvent(new Event('scrollend'))
		expect(currentSection.value).toBe('contact')
		location.hash = ''
	})
	it('stops watching', () => {
		stop()
		expect(io.all.every(({ disconnected }) => disconnected)).toBe(true)
	})
})

describe('a link\'s way to its section', () => {
	it('glides only once the page has loaded, with its fonts', async () => {
		const { dataset } = document.documentElement
		let arrive = () => {}
		vi.spyOn(document, 'readyState', 'get').mockReturnValue('interactive')
		Object.defineProperty(document, 'fonts', { value: { ready: new Promise<void>((done) => { arrive = done }) }, configurable: true })
		onTestFinished(() => {
			Reflect.deleteProperty(document, 'fonts')
			delete dataset.smooth
		})
		const settled = smoothLinks()
		dispatchEvent(new Event('load'))
		await nextTick()
		expect(dataset.smooth).toBeUndefined()
		arrive()
		await settled
		expect(dataset.smooth).toBe('')
	})
})

describe('a title\'s measurement', () => {
	it('says how many columns the title covers, and only to the eye', async () => {
		vi.stubGlobal('ResizeObserver', class { observe() {} disconnect() {} })
		vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(790)
		vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(1440)
		const wrapper = show(defineComponent({ setup: () => () => h(SectionBlock, { id: 'work', title: 'WORK' }) }))
		await nextTick()
		const size = wrapper.find('.sh__size')
		expect(size.text()).toMatch(/^\d+ COLUMNS$/)
		expect(size.attributes('aria-hidden')).toBe('true')
		expect(wrapper.find('h2').text()).toBe('01 / WORK')
	})
})

describe('what would move forever', () => {
	const Thing = defineComponent({
		props: { value: { type: Number, default: 0 } },
		setup(props) {
			const el = ref<HTMLElement>()
			const awake = useAwake(el, [() => props.value])
			return () => h('div', { ref: el }, String(awake.value))
		},
	})
	beforeEach(() => { vi.useFakeTimers() })
	afterEach(() => { vi.useRealTimers() })
	it('is awake in view and rests five seconds later, until it is used again', async () => {
		const io = stubIntersection()
		const wrapper = show(Thing)
		const el = wrapper.element as HTMLElement
		expect(wrapper.text()).toBe('false')
		io.see(el, 0.5)
		await nextTick()
		expect(wrapper.text()).toBe('true')
		await vi.advanceTimersByTimeAsync(REST_AFTER - 10)
		el.dispatchEvent(new Event('pointermove'))
		await vi.advanceTimersByTimeAsync(REST_AFTER - 10)
		expect(wrapper.text()).toBe('true')
		await vi.advanceTimersByTimeAsync(20)
		expect(wrapper.text()).toBe('false')
		for (const wakeUp of [() => el.dispatchEvent(new KeyboardEvent('keydown')), () => wrapper.setProps({ value: 1 })]) {
			void wakeUp()
			await nextTick()
			await nextTick()
			expect(wrapper.text()).toBe('true')
			await vi.advanceTimersByTimeAsync(REST_AFTER)
			expect(wrapper.text()).toBe('false')
		}
	})
	it('stops watching when it goes', () => {
		const io = stubIntersection()
		show(Thing).unmount()
		expect(io.all[0]?.disconnected).toBe(true)
	})
})
