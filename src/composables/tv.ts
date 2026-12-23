// The TV's state, apart from how it looks: what is on, which app has focus, what each button of the remote does.
import { computed, reactive, ref } from 'vue'
import type { TvAppId } from '../data/projects'
import { reducedMotion } from '../lib/media'
import { DOCK_APPS, type DockId } from '../tv/layout'

/** Off until it is first seen, then the launcher's start, its home, or an open app */
export type TvState = 'off' | 'start' | 'home' | DockId

/** How long half the TV must stay on screen before it starts by itself, in ms: a jump to a far section goes past it in
    two tenths of a second, and its one start would be over by the time you get there */
export const STAY = 400

const isApp = (state: TvState): state is DockId => DOCK_APPS.some((app) => app === state)

export function useTv() {
	const state = ref<TvState>('off')
	const focus = ref<DockId>(DOCK_APPS[0])
	/** Counts the starts: ⏻ during one begins it again */
	const starts = ref(0)
	const app = computed(() => (isApp(state.value) ? state.value : null))

	let stay: ReturnType<typeof setTimeout> | undefined
	/** Half the TV has come on screen, or gone: the first time it stays, the TV starts */
	function show(half: boolean) {
		clearTimeout(stay)
		if (half && state.value === 'off') stay = setTimeout(power, STAY)
	}
	/** ⏻: the launcher's start, or straight to its home with reduced motion */
	function power() {
		clearTimeout(stay)
		starts.value++
		state.value = reducedMotion() ? 'home' : 'start'
	}
	/** The start has played, or couldn't */
	function ready() {
		state.value = 'home'
	}
	/** Focus on an app of the home */
	function point(to: DockId) {
		if (state.value === 'home') focus.value = to
	}
	/** Along the home, which doesn't wrap: Left on the first app and Right on the last stay put */
	function move(by: -1 | 1) {
		const to = DOCK_APPS[DOCK_APPS.indexOf(focus.value) + by]
		if (to) point(to)
	}
	function open(id: DockId) {
		if (state.value !== 'home') return
		focus.value = id
		state.value = id
	}
	/** Back to a home already loaded: no start, as on the TV */
	function back() {
		if (app.value) state.value = 'home'
	}
	/** Opens the app in focus; in an open app, whose screen is a picture, goes back */
	function ok() {
		if (app.value) back()
		else open(focus.value)
	}

	return reactive({
		state, focus, starts, app,
		/** The app the legend marks: the one on the screen, or in focus on the home, or the launcher while it starts */
		current: computed<TvAppId>(() => app.value ?? (state.value === 'home' ? focus.value : 'launcher')),
		show, power, ready, point, move, open, back, ok,
	})
}

export type Tv = ReturnType<typeof useTv>
