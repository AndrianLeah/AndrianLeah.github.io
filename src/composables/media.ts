import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { matches, onMediaChange } from '../lib/media'

/** Whether a media query matches, kept current. `initial` is what the prerendered page assumes, until it runs */
export function useMedia(query: string, initial = false): Readonly<Ref<boolean>> {
	const on = ref(initial)
	let stop = () => {}
	onMounted(() => {
		on.value = matches(query)
		stop = onMediaChange(query, (now) => { on.value = now })
	})
	onBeforeUnmount(() => stop())
	return on
}
