<script setup lang="ts">
// The remote, lying on the table: its buttons work like the keyboard's
import { useContent } from '../../composables/content'

defineEmits<{ move: [by: -1 | 1]; ok: []; back: []; power: [] }>()
const { tv: { remote, keys } } = useContent()
</script>

<template>
	<div class="remote" role="group" :aria-label="remote">
		<span class="remote__pad" aria-hidden="true"><i class="up" /><i class="down" /></span>
		<button class="remote__key remote__left" type="button" :aria-label="keys.left" @click="$emit('move', -1)"><i /></button>
		<button class="remote__key remote__right" type="button" :aria-label="keys.right" @click="$emit('move', 1)"><i /></button>
		<button class="remote__key remote__ok" type="button" :aria-label="keys.ok" @click="$emit('ok')" />
		<button class="remote__back" type="button" @click="$emit('back')">{{ keys.back }}</button>
		<button class="remote__power" type="button" :aria-label="keys.power" @click="$emit('power')">
			<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.6 6.6a4.8 4.8 0 1 0 6.8 0M10 3.8v5.4" /></svg>
		</button>
		<span class="remote__light" aria-hidden="true" />
	</div>
</template>

<style scoped>
/* Components · Remote: 240 × 44, a D-pad with OK, BACK and power */
.remote { position: relative; width: 240px; height: 44px; border: var(--border) solid var(--edge); border-radius: 22px; background: var(--paper-2); }
.remote__pad { position: absolute; left: 8px; top: 4px; width: 36px; height: 36px; border: var(--border) solid var(--edge); border-radius: 50%; }
.remote__pad i { position: absolute; left: 50%; width: 0; height: 0; border: 3.5px solid transparent; transform: translateX(-50%); }
.remote__pad .up { top: 2px; border-bottom: 4px solid var(--ink); border-top: 0; }
.remote__pad .down { bottom: 2px; border-top: 4px solid var(--ink); border-bottom: 0; }
/* The three keys share the pad: their areas reach out to its edge and meet without overlapping */
.remote__key { position: absolute; }
.remote__key::before { content: ''; position: absolute; inset: -6px -2px; }
.remote__left, .remote__right { top: 15px; width: 10px; height: 14px; }
.remote__left { left: 10px; }
.remote__right { left: 32px; }
.remote__left::before { inset: -6px 2px -6px -8px; }
.remote__right::before { inset: -6px -8px -6px 2px; }
.remote__left i, .remote__right i { position: absolute; top: 3.5px; width: 0; height: 0; border: 3.5px solid transparent; }
.remote__left i { left: 1.5px; border-right: 4px solid var(--ink); border-left: 0; }
.remote__right i { right: 1.5px; border-left: 4px solid var(--ink); border-right: 0; }
.remote__ok { left: 20px; top: 16px; width: 12px; height: 12px; border-radius: 50%; background: var(--ink); }
.remote__back { position: absolute; left: 56px; top: 11px; padding: 2px 7px; border: var(--border) solid var(--edge); border-radius: 10px; font: var(--t-label); letter-spacing: var(--track-label); }
.remote__power { position: absolute; left: 110px; top: 11px; width: 21px; height: 21px; border: var(--border) solid var(--edge); border-radius: 50%; }
.remote__power svg { display: block; width: 100%; height: 100%; fill: none; stroke: var(--ink); stroke-width: 1.4; stroke-linecap: round; }
.remote__light { position: absolute; right: 14px; top: 18px; width: 4px; height: 4px; border-radius: 50%; background: var(--ink); }
@media (hover: hover) {
	.remote button:hover { background-color: color-mix(in srgb, var(--ink) 8%, transparent); }
	.remote .remote__ok:hover { background: var(--accent); }
}
.remote button:active { transform: translateY(1px); }
</style>
