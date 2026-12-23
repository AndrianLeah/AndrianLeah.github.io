// Coming from the other language through the top bar's switch: before the first frame the line you were at goes back
// where it stood on the screen, and once the page has settled the app opens it over the one you left
// (src/composables/repaint.ts). src/composables/place.ts left the place, for one use. Any other way here changes nothing.
// Inlined in <head> by build/page-head.ts, as is the end of the page, which says `whole` when the content is all there.
;(function () {
	var root = document.documentElement
	// A page so slow that the browser gives up crossing to it is simply there
	if (document.activeViewTransition) document.activeViewTransition.ready.catch(function () {})
	var place = null
	try {
		var kept = sessionStorage.getItem('al-place')
		sessionStorage.removeItem('al-place')
		place = JSON.parse(kept)
	} catch (e) {}
	// A place left for the other page, or by a switch that was stopped halfway, is dropped
	if (!place || place.to !== root.lang || document.referrer.indexOf(location.origin + '/') !== 0 || !(place.through >= 0 && place.through <= 1) || !isFinite(place.y)) place = null

	// The first frame waits for the whole content, for a second at most
	var wait = document.createElement('link')
	if (place) {
		wait.rel = 'expect'
		wait.href = '#end'
		wait.setAttribute('blocking', 'render')
		document.head.appendChild(wait)
		setTimeout(function () { wait.remove() }, 1000)
	}

	/** Kept once the line is back, with the fonts and the app that settle the page's height */
	var settled = null
	addEventListener('whole', function () {
		var section = place && document.getElementById(place.id)
		if (!section) return
		// Without the #section, which is where the link goes and not where you are: a reload then keeps your place too
		history.replaceState(history.state, '', location.pathname + location.search)
		var y
		var put = function () {
			var box = section.getBoundingClientRect()
			scrollTo({ top: scrollY + box.top + place.through * box.height - place.y, behavior: 'instant' })
			y = scrollY
		}
		put()
		// Again when it has settled, unless you moved: the end of a page grown shorter is not a move
		root.style.overflowAnchor = 'none'
		settled = Promise.all([document.fonts.ready, new Promise(function (done) { document.addEventListener('DOMContentLoaded', done) })]).then(function () {
			if (Math.abs(scrollY - Math.min(y, root.scrollHeight - innerHeight)) < 2) put()
			root.style.overflowAnchor = ''
		})
		// The keyboard stays on the switch; after the mouse, Tab goes on from the section, as the #section would have it
		if (place.keys) document.querySelector('.lang a').focus({ preventScroll: true })
		else {
			section.tabIndex = -1
			section.focus({ preventScroll: true })
			section.blur()
			section.removeAttribute('tabindex')
		}
	})
	addEventListener('pagereveal', function (e) {
		var transition = e.viewTransition
		var ready = settled
		// Once: this page can come back from the browser's memory, and then it is not the switch
		settled = null
		// Shown before it was whole: what is still to come may find you reading, and the link's own #section will do
		if (!ready && !wait.isConnected) place = null
		if (!transition) return
		if (!ready) {
			transition.ready.catch(function () {})
			return transition.skipTransition()
		}
		transition.types.add('language')
		// The page you left stays over this one until it has settled. One that takes too long is simply there: the styles
		// hold it for half a second (base.css), and then the crossing is over
		var over = false
		transition.finished.then(function () { over = true })
		Promise.all([ready, transition.ready]).then(function () {
			// Two frames more: the app says which section you are in the first
			requestAnimationFrame(function () {
				requestAnimationFrame(function () {
					if (!over) dispatchEvent(new CustomEvent('arrive', { detail: transition }))
				})
			})
		}, function () {})
	})
})()
