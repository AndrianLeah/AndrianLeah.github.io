// The first page of a visit draws its grid: the lines come down the window (GridOverlay.vue), then the hero's red layer.
// Decided before the first paint. A visit is the tab's own session, and storage that can't remember it draws nothing.
// Inlined in <head> by build/page-head.ts, after language.js, which may be leaving for the other page: that one draws.
;(function () {
	var root = document.documentElement
	if (root.dataset.leaving !== undefined) return
	var first
	try {
		first = !sessionStorage.getItem('al-drawn')
		if (first) sessionStorage.setItem('al-drawn', '1')
	} catch (e) {
		first = false
	}
	// Further down the lines are the ones you are looking at: at a section's address, or where a reload or the way back puts you
	var top = !location.hash || location.hash === '#top'
	var way = performance.getEntriesByType('navigation')[0]
	if (way && way.type !== 'navigate') top = false
	if (first && top && root.dataset.grid !== 'off' && !matchMedia('(prefers-reduced-motion: reduce)').matches) root.dataset.drawing = ''
})()
