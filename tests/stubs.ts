// What the browser answers, as each test wants it; vitest puts the real ones back after every test
import { vi } from 'vitest'

/** The media queries that match; the rest don't. Returns how to change the answers and tell the listeners */
export function stubMedia(...matching: string[]) {
	const on = new Set(matching)
	const lists: { query: string; listeners: Set<(e: MediaQueryListEvent) => void> }[] = []
	vi.stubGlobal('matchMedia', (query: string) => {
		const listeners = new Set<(e: MediaQueryListEvent) => void>()
		lists.push({ query, listeners })
		return {
			get matches() { return on.has(query) },
			addEventListener: (_: string, listener: (e: MediaQueryListEvent) => void) => listeners.add(listener),
			removeEventListener: (_: string, listener: (e: MediaQueryListEvent) => void) => listeners.delete(listener),
		}
	})
	return (query: string, matches: boolean) => {
		on[matches ? 'add' : 'delete'](query)
		for (const list of lists) if (list.query === query) for (const listener of list.listeners) listener({ matches } as MediaQueryListEvent)
	}
}

/** Storage that refuses everything, as a browser with site data blocked does */
export function blockStorage() {
	const refuse = () => { throw new DOMException('blocked', 'SecurityError') }
	vi.stubGlobal('localStorage', { getItem: refuse, setItem: refuse })
}

/** IntersectionObservers the test drives by hand */
export function stubIntersection() {
	const all: { callback: IntersectionObserverCallback; options?: IntersectionObserverInit; targets: Element[]; disconnected: boolean }[] = []
	vi.stubGlobal('IntersectionObserver', class {
		private me
		constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
			all.push((this.me = { callback, options, targets: [] as Element[], disconnected: false }))
		}
		observe(el: Element) { this.me.targets.push(el) }
		disconnect() { this.me.disconnected = true }
	})
	return {
		all,
		/** Tells an element's observers, or one of them, what they would see */
		see(el: Element, ratio: number, which?: number) {
			const observers = all.filter(({ targets }) => targets.includes(el))
			for (const observer of which === undefined ? observers : observers.slice(which, which + 1)) observer.callback([{ target: el, isIntersecting: ratio > 0, intersectionRatio: ratio } as unknown as IntersectionObserverEntry], {} as IntersectionObserver)
		},
	}
}
