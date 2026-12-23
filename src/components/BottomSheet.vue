<script setup lang="ts">
// A sheet from the bottom of the screen, on phones and tablets: opened by its parent, closed by its head's button, a tap
// outside it, a link in it, Escape, or the phone's back gesture where the browser offers it
import { ref } from 'vue'
import { useContent } from '../composables/content'
import { useSheet } from '../composables/sheet'

defineProps<{ label: string }>()

const { ui } = useContent()
const dialog = ref<HTMLDialogElement>()
const { leaving, open, close, settle } = useSheet(dialog)

/** A press outside the sheet's box lands on the dialog too, as its backdrop. A link followed from the keyboard closes at
    once: closing gives focus back to the sheet's button, and only then does the link move it on to its section */
function onPress(e: MouseEvent) {
	if (e.target instanceof Element && e.target.closest('a')) close(!e.detail)
	else if (e.target === dialog.value && e.clientY < dialog.value.getBoundingClientRect().top) close()
}

defineExpose({ open })
</script>

<template>
	<dialog ref="dialog" class="sheet" :class="{ 'is-leaving': leaving }" :aria-label="label" @click="onPress" @cancel.prevent="close()" @close="settle">
		<div class="sheet__head"><span>{{ label }}</span><button type="button" @click="close()">{{ ui.close }}</button></div>
		<slot />
	</dialog>
</template>

<style scoped>
/* It rises as one block, from its own height below the screen, and goes down on the TV's closing curve. In a window
   shorter than it, it scrolls under its head. Where the page runs under the phone's home bar, it stops above it */
.sheet {
	margin: auto 0 0; width: 100%; max-width: none; padding: 0 0 env(safe-area-inset-bottom);
	border: 0; background: var(--paper); color: var(--ink); scroll-padding-top: 44px;
	transform: translateY(100%); transition: transform 260ms cubic-bezier(0.4, 0, 0.2, 1);
}
.sheet::backdrop { background: var(--backdrop); opacity: 0; transition: opacity 160ms; }
.sheet[open]:not(.is-leaving) { transform: none; transition: transform 340ms var(--spring); }
.sheet[open]:not(.is-leaving)::backdrop { opacity: 1; }
@starting-style {
	.sheet[open]:not(.is-leaving) { transform: translateY(100%); }
	.sheet[open]:not(.is-leaving)::backdrop { opacity: 0; }
}

.sheet__head {
	position: sticky; top: 0; z-index: 1; display: flex; justify-content: space-between; align-items: center;
	height: 44px; padding-left: var(--margin); background: var(--ink); color: var(--paper);
	font: var(--t-ui-strong); text-transform: uppercase; --focus: var(--paper);
}
/* As tall as the head and out to the screen's edge, with the keyboard's ring inside */
.sheet__head button { height: 44px; padding: 0 var(--margin); font: var(--t-ui); outline-offset: -5px; }
</style>
