// How an app with an opening of its own comes onto the TV: Android puts its window over the home at once, the app takes a
// moment to start, then its opening plays. With reduced motion the app is simply there.
import { onBeforeUnmount, onMounted, reactive, type Ref } from 'vue'
import { reducedMotion } from '../lib/media'
import { createRun } from '../lib/run'

const WINDOW_MS = 150
const LAUNCH_MS = 350

/** `on` while the opening covers the app's screen; `ms` since it began to play, up to `duration` */
export function useOpening(app: Ref<HTMLElement | undefined>, duration: number) {
	const opening = reactive({ on: false, ms: 0 })
	const run = createRun()
	onMounted(() => {
		if (reducedMotion()) return
		opening.on = true
		// The app comes in as a whole, already covered: its screen never shows before its opening
		app.value?.animate([{ opacity: 0 }, { opacity: 1 }], WINDOW_MS)
		run.start(WINDOW_MS + LAUNCH_MS + duration, (ms) => { opening.ms = Math.max(0, ms - WINDOW_MS - LAUNCH_MS) }, () => { opening.on = false })
	})
	onBeforeUnmount(() => run.stop())
	return opening
}
