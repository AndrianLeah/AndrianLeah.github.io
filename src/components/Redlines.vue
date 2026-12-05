<script setup lang="ts">
// With the margin notes on, pointing at a heading shows its measurements, as in a design handoff.
// Nothing covers the text under the heading: the width runs on a dimension line just above it, with the font
// tag at the other end of that line, and the height runs on a line at its right. Every label sits on a solid chip,
// so it reads over whatever is behind it, and stays in the window: the height goes inside the box's right edge
// when there is no room beside it, and the tag moves up a row when the line is too short for both labels.
import { computed, onBeforeUnmount, onMounted, reactive } from 'vue'
import { params } from '../composables/params'
import { UI } from '../data/content'

const box = reactive({ on: false, x: 0, y: 0, w: 0, h: 0, font: '', cols: 0, hInside: false, stacked: false })
const width = computed(() => `${box.w} · ${box.cols} ${UI.columns(box.cols)}`)
// Label Strong 11 with 8 % tracking is about 7.5 px a character; chips add 6 px padding a side
const chip = (text: string) => text.length * 7.5 + 14

function show(e: PointerEvent) {
	const el = (e.target as HTMLElement).closest<HTMLElement>('[data-redline]')
	if (!el || !params.notes || !matchMedia('(pointer: fine)').matches) { box.on = false; return }
	const range = document.createRange()
	range.selectNodeContents(el)
	const r = range.getBoundingClientRect()
	const cs = getComputedStyle(el)
	const family = cs.fontFamily.split(',')[0].replace(/['"]/g, '').toUpperCase()
	const gutter = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gutter')) || 24
	const cols = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--cols')) || 12
	const wrap = document.querySelector('.wrap') as HTMLElement
	const inner = wrap.clientWidth - parseFloat(getComputedStyle(wrap).paddingLeft) * 2
	const col = (inner - gutter * (cols - 1)) / cols
	const font = `${family} ${cs.fontWeight} · ${Math.round(parseFloat(cs.fontSize))}/${Math.round(parseFloat(cs.lineHeight) || parseFloat(cs.fontSize))}`
	Object.assign(box, {
		on: true, x: r.left, y: r.top, w: Math.round(r.width), h: Math.round(r.height), font,
		cols: Math.max(1, Math.round((r.width + gutter) / (col + gutter))),
		hInside: r.right + 64 > document.documentElement.clientWidth,
	})
	box.stacked = chip(width.value) + chip(font) + 16 > r.width
}
const hide = () => { box.on = false }

onMounted(() => {
	document.addEventListener('pointerover', show)
	window.addEventListener('scroll', hide, { passive: true })
})
onBeforeUnmount(() => {
	document.removeEventListener('pointerover', show)
	window.removeEventListener('scroll', hide)
})
</script>

<template>
	<div
		v-if="box.on" class="rl no-print" :class="{ 'rl--h-inside': box.hInside, 'rl--stacked': box.stacked }" aria-hidden="true"
		:style="{ left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` }"
	>
		<span class="rl__wline"><b>{{ width }}</b></span>
		<span class="rl__font">{{ box.font }}</span>
		<span class="rl__hline"><b>{{ box.h }}</b></span>
	</div>
</template>

<style scoped>
/* S3 · Redlines on the States page: the box, a width line above with the font tag at its end, a height line on the right */
.rl { position: fixed; z-index: 40; pointer-events: none; outline: 1px solid var(--red); }
.rl span { position: absolute; font: var(--t-label-strong); letter-spacing: var(--track-label); color: var(--red); white-space: nowrap; }
.rl b { font-weight: inherit; padding: 2px 6px; background: var(--paper); box-shadow: 0 0 0 1px var(--red); }

/* Width: a dimension line 12 px above the box, with end ticks; its label on a chip at the left end */
.rl__wline { left: 0; right: 0; bottom: calc(100% + 12px); border-top: 1px solid var(--red); }
.rl__wline::before, .rl__wline::after { content: ''; position: absolute; top: -4px; height: 9px; border-left: 1px solid var(--red); }
.rl__wline::before { left: 0; }
.rl__wline::after { right: 0; }
.rl__wline b { position: absolute; left: 8px; top: 0; transform: translateY(-50%); }

/* Font: a filled tag on the same line, at the right end; a row higher when the line is too short for both */
.rl__font { right: 8px; bottom: calc(100% + 12px); transform: translateY(50%); padding: 2px 6px; background: var(--red); color: #fff !important; }
.rl--stacked .rl__font { right: auto; left: 8px; bottom: calc(100% + 36px); }

/* Height: a dimension line 14 px right of the box, its label on a chip beside it */
.rl__hline { left: calc(100% + 14px); top: 0; bottom: 0; border-left: 1px solid var(--red); }
.rl__hline b { position: absolute; left: 6px; top: 50%; transform: translateY(-50%); }
.rl--h-inside .rl__hline { left: auto; right: 8px; }
.rl--h-inside .rl__hline b { left: auto; right: 6px; }
</style>
