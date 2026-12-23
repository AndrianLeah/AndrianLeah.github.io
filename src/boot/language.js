// The language before anything draws: a choice made with the top bar's switch wins; otherwise an Italian browser opens
// /it/. Links to /it/ always stay Italian. Only the English page runs this. Inlined in <head> by build/page-head.ts.
;(function () {
	var lang = null
	try {
		lang = localStorage.getItem('al-lang')
	} catch (e) {}
	// Coming from the Italian page is the switch too, though a middle click or blocked storage kept nothing
	if (document.referrer.indexOf(location.origin + '/it/') === 0) {
		lang = 'en'
		try {
			localStorage.setItem('al-lang', lang)
		} catch (e) {}
	}
	lang = lang || ((navigator.languages && navigator.languages[0]) || navigator.language || '').slice(0, 2).toLowerCase()
	if (lang !== 'it') return
	// drawing.js, next, leaves the first drawing of the visit to that page
	document.documentElement.dataset.leaving = ''
	location.replace('/it/' + location.search + location.hash)
})()
