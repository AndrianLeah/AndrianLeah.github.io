// Components on a page, for the tests that run in jsdom
import { mount } from '@vue/test-utils'
import { afterEach } from 'vitest'
import type { Component } from 'vue'
import { contentProvider } from '../../src/composables/content'
import { createContent, type Lang } from '../../src/data/content'

/** Puts an element's box where the test wants it; jsdom has no layout of its own */
export function place(el: Element, top: number, height: number) {
	el.getBoundingClientRect = () => ({ top, bottom: top + height, left: 0, right: 1000, width: 1000, height, x: 0, y: top, toJSON: () => ({}) })
}

const mounted: { unmount: () => void }[] = []
afterEach(() => {
	for (const wrapper of mounted.splice(0)) wrapper.unmount()
	document.body.innerHTML = ''
})

/** A component on the page, with its content in one language */
export function show(component: Component, lang: Lang = 'en') {
	const wrapper = mount(component, { attachTo: document.body, global: { provide: contentProvider(createContent(lang)) } })
	mounted.push(wrapper)
	return wrapper
}

export const press = (key: string, init: KeyboardEventInit = {}, on: Element = document.activeElement ?? document.body) => {
	const e = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...init })
	on.dispatchEvent(e)
	return e
}
