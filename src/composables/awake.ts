// What would move forever rests instead: it is awake while it is used and for five seconds after. In use is a key or the
// pointer on it, a change of what it shows, or its coming back into view.
import { onBeforeUnmount, onMounted, readonly, ref, watch, type Ref, type WatchSource } from 'vue'

export const REST_AFTER = 5000

export function useAwake(el: Ref<HTMLElement | undefined>, changes: WatchSource[] = []): Readonly<Ref<boolean>> {
	const awake = ref(false)
	let timer: ReturnType<typeof setTimeout> | undefined
	function wake() {
		awake.value = true
		clearTimeout(timer)
		timer = setTimeout(() => { awake.value = false }, REST_AFTER)
	}
	if (changes.length) watch(changes, wake)

	const USES = ['pointermove', 'pointerdown', 'keydown'] as const
	let io: IntersectionObserver | undefined
	onMounted(() => {
		const target = el.value
		if (!target) return
		for (const use of USES) target.addEventListener(use, wake, { passive: true })
		if (!('IntersectionObserver' in window)) {
			wake()
			return
		}
		io = new IntersectionObserver((entries) => { if (entries.at(-1)?.isIntersecting) wake() }, { threshold: 0.3 })
		io.observe(target)
	})
	onBeforeUnmount(() => {
		clearTimeout(timer)
		io?.disconnect()
		for (const use of USES) el.value?.removeEventListener(use, wake)
	})
	return readonly(awake)
}
