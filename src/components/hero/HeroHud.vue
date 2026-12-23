<script setup lang="ts">
// Draws the hero's measuring layer (composables/hud.ts); the crosshair needs a mouse and the desktop layout
import { useMedia } from '../../composables/media'
import type { Hud } from '../../composables/hud'
import { QUERY } from '../../lib/media'

const props = defineProps<{ hud: Hud; note: string }>()
const { cap, free, cross, upright, readout, readoutLeft, wait } = props.hud
const crosshair = useMedia(QUERY.crosshair)
</script>

<template>
	<div class="hud hide-m no-print" :class="{ 'is-drawing': wait !== undefined }" :style="{ '--wait': `${wait ?? 0}ms` }" aria-hidden="true">
		<!-- As tall as the capitals, on the two columns the name leaves free -->
		<div v-if="cap.fits" class="hud__free" :style="{ left: `${free.left}px`, top: `${cap.top}px`, width: `${free.width}px`, height: `${cap.height}px` }">
			<div class="hud__dim" />
			<p class="margin-note hud__note">{{ note }}</p>
			<p class="hud__cap">CAP {{ cap.height }}</p>
		</div>
		<template v-if="crosshair">
			<div class="hud__h" :style="{ top: `${cross.y}px` }" />
			<div class="hud__v" :style="{ left: `${cross.x}px`, height: upright }" />
			<div class="hud__ring" :style="{ left: `${cross.x}px`, top: `${cross.y}px` }" />
			<div class="hud__readout" :style="{ left: `${readoutLeft}px`, top: `${cross.y + 16}px` }">{{ readout }}</div>
		</template>
	</div>
</template>

<style scoped>
/* Over the role block and the panel, as in the mockup; it never takes the pointer */
.hud { position: absolute; inset: 0; pointer-events: none; z-index: 3; }
.hud__free { position: absolute; }
/* In the gutter before the free columns; the words start where the columns' numbers do, clear of the crosshair at rest */
.hud__dim { position: absolute; left: -20px; top: 0; bottom: 0; width: 16px; border-top: 1px solid var(--red); border-bottom: 1px solid var(--red); }
.hud__dim::before { content: ''; position: absolute; left: 7.5px; top: 0; bottom: 0; border-left: 1px solid var(--red); }
.hud__note { padding-left: 6px; }
.hud__cap { position: absolute; left: 6px; top: 50%; transform: translateY(-50%); font: var(--t-label-strong); letter-spacing: var(--track-label); color: var(--red); white-space: nowrap; }
.hud__h, .hud__v { position: absolute; opacity: 0.8; }
.hud__h { left: 0; right: 0; border-top: 1px dashed var(--red); }
.hud__v { top: 0; height: 100%; border-left: 1px dashed var(--red); }
.hud__ring { position: absolute; width: 14px; height: 14px; margin: -7px 0 0 -7px; border: var(--border) solid var(--red); border-radius: 50%; }
.hud__readout { position: absolute; padding: 6px 8px; background: var(--ink); color: var(--paper); font: var(--t-label); letter-spacing: var(--track-label); white-space: pre; }
/* Two columns are too narrow for the note here: the dimension stays */
@media (max-width: 1199px) { .hud__note { display: none; } }

/* The first drawing of a visit (composables/drawing.ts): after the grid's lines, these, and each word once its line ends */
.is-drawing .hud__dim, .is-drawing .hud__v { animation: down 420ms var(--spring) var(--wait) backwards; }
.is-drawing .hud__h { animation: across 420ms var(--spring) var(--wait) backwards; }
.is-drawing .hud__note, .is-drawing .hud__cap, .is-drawing .hud__ring, .is-drawing .hud__readout { animation: not-yet calc(var(--wait) + 420ms); }
@keyframes down { from { clip-path: inset(0 0 100%); } to { clip-path: inset(0); } }
@keyframes across { from { clip-path: inset(0 100% 0 0); } to { clip-path: inset(0); } }
@keyframes not-yet { from, to { visibility: hidden; } }
</style>
