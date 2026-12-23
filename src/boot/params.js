// The saved parameters before the first paint, so a dark visit never flashes light. The same rules as
// src/composables/params.ts, which takes over once the app runs; tests/dom/boot.test.ts holds the two together.
// Inlined in <head> by build/page-head.ts.
;(function () {
	var saved = {}
	try {
		saved = JSON.parse(localStorage.getItem('al-params') || '{}') || {}
	} catch (e) {}
	var one = function (value, allowed, fallback) {
		return allowed.indexOf(value) < 0 ? fallback : value
	}
	var root = document.documentElement
	var theme = one(saved.theme, ['light', 'dark'], matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')
	root.dataset.theme = theme
	root.dataset.accent = one(saved.accent, ['blue', 'red', 'lime', 'ink'], 'blue')
	root.dataset.radius = one(saved.radius, ['0', '2', '8', '16'], '0')
	root.dataset.grid = saved.grid === false ? 'off' : 'on'
	root.dataset.notes = saved.notes === false ? 'off' : 'on'
	var bar = document.querySelector('meta[name="theme-color"]')
	if (bar) bar.setAttribute('content', theme === 'dark' ? '#0c0c0c' : '#ecece7')
})()
