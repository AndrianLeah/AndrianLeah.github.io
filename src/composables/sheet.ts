// When a sheet is open, on its way down or gone; BottomSheet.vue draws the way. The dialog closes, and gives focus back to
// the button that opened it, once the sheet is down. The browser may also close it by itself, as a second Escape does.
import { onBeforeUnmount, ref, watch, type Ref } from 'vue'
import { QUERY, reducedMotion } from '../lib/media'
import { createRun } from '../lib/run'
import { useMedia } from './media'

/** How long the way down is; the styles say the same */
const LEAVE_MS = 260

export function useSheet(dialog: Ref<HTMLDialogElement | undefined>) {
	const run = createRun()
	const leaving = ref(false)
	const shut = () => { if (dialog.value?.open) dialog.value.close() }

	/** Off its way down: called back, or closed, by whatever closed it. A run left over would close the next one */
	function settle() {
		run.stop()
		leaving.value = false
	}
	function open() {
		settle()
		if (dialog.value?.open) return
		const root = document.documentElement
		root.style.setProperty('--scrollbar', `${innerWidth - root.clientWidth}px`)
		dialog.value?.showModal()
	}
	function close(atOnce = false) {
		if (atOnce || reducedMotion()) shut()
		else if (dialog.value?.open && !leaving.value) {
			leaving.value = true
			run.start(LEAVE_MS, () => {}, shut)
		}
	}

	// A window grown to the desktop layout has no sheets
	watch(useMedia(QUERY.phone, true), (phone) => { if (!phone) shut() })
	onBeforeUnmount(() => run.stop())

	return { leaving, open, close, settle }
}
