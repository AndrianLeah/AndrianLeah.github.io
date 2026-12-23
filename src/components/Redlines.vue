<script setup lang="ts">
// With the margin notes on, pointing at a heading shows its measurements, as in a design handoff.
// Nothing covers the text under the heading: the width runs on a dimension line just above it, with the font
// tag at the other end of that line, and the height runs on a line at its right. Every label sits on a solid chip,
// so it reads over whatever is behind it, and stays in the window: the height goes inside the box's right edge
// when there is no room beside it, and the tag moves up a row when the line is too short for both labels.
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { columnsUnder } from '../composables/columns'
import { useContent } from '../composables/content'
import { params } from '../composables/params'
import { labelWidth } from '../lib/grid'
import { matches, QUERY } from '../lib/media'

const { ui } = useContent()

interface Measures { x: number; y: number; w: number; h: number; width: string; font: string; hInside: boolean; stacked: boolean }
const box = ref<Measures | null>(null)

/** A label's width on its chip, with 6 px of padding each side and its line */
const chip = (text: string) => labelWidth(text) + 14

function measure(el: HTMLElement): Measures {
	const range = document.createRange()
	range.selectNodeContents(el)
	const r = range.getBoundingClientRect()
	const style = getComputedStyle(el)
	const family = (style.fontFamily.split(',')[0] ?? '').replace(/['"]/g, '').toUpperCase()
	const size = parseFloat(style.fontSize)
	const font = `${family} ${style.fontWeight} · ${Math.round(size)}/${Math.round(parseFloat(style.lineHeight) || size)}`
	// The blanks the display face leaves around a line may hang out of the heading's box (DisplayLines): they don't count
	const own = el.getBoundingClientRect()
	const left = Math.max(r.left, own.left)
	const right = Math.min(r.right, own.right)
	const w = right - left
	const columns = columnsUnder(el, w)
	const width = `${Math.round(w)} · ${columns} ${ui.columns(columns)}`
	return {
		x: left, y: r.top, w: Math.round(w), h: Math.round(r.height), width, font,
		hInside: right + 64 > document.documentElement.clientWidth,
		stacked: chip(width) + chip(font) + 16 > w,
	}
}

function show(e: PointerEvent) {
	const el = e.target instanceof Element ? e.target.closest<HTMLElement>('[data-redline]') : null
	box.value = el && params.notes && matches(QUERY.finePointer) ? measure(el) : null
}
const hide = () => { box.value = null }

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
		v-if="box" class="rl no-print" :class="{ 'rl--h-inside': box.hInside, 'rl--stacked': box.stacked }" aria-hidden="true"
		:style="{ left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` }"
	>
		<span class="rl__wline"><b>{{ box.width }}</b></span>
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
.rl .rl__font { right: 8px; bottom: calc(100% + 12px); transform: translateY(50%); padding: 2px 6px; background: var(--red); color: var(--on-red); }
.rl--stacked .rl__font { right: auto; left: 8px; bottom: calc(100% + 36px); }

/* Height: a dimension line 14 px right of the box, its label on a chip beside it */
.rl__hline { left: calc(100% + 14px); top: 0; bottom: 0; border-left: 1px solid var(--red); }
.rl__hline b { position: absolute; left: 6px; top: 50%; transform: translateY(-50%); }
.rl--h-inside .rl__hline { left: auto; right: 8px; }
.rl--h-inside .rl__hline b { left: auto; right: 6px; }
</style>
