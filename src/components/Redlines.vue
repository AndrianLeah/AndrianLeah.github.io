<script setup lang="ts">
// With the margin notes on, pointing at a heading shows its measurements, as in a design handoff.
import { onBeforeUnmount, onMounted, reactive } from 'vue'
import { params } from '../composables/params'

const box = reactive({ on: false, x: 0, y: 0, w: 0, h: 0, font: '', cols: 0 })

function show(e: PointerEvent) {
	const el = (e.target as HTMLElement).closest<HTMLElement>('[data-redline]')
	if (!el || !params.notes || !matchMedia('(pointer: fine)').matches) { box.on = false; return }
	const range = document.createRange()
	range.selectNodeContents(el)
	const r = range.getBoundingClientRect()
	const cs = getComputedStyle(el)
	const family = cs.fontFamily.split(',')[0].replace(/['"]/g, '').toUpperCase()
	const gutter = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gutter')) || 24
	const wrap = document.querySelector('.wrap') as HTMLElement
	const inner = wrap.clientWidth - parseFloat(getComputedStyle(wrap).paddingLeft) * 2
	const col = (inner - gutter * 11) / 12
	Object.assign(box, {
		on: true, x: r.left, y: r.top, w: Math.round(r.width), h: Math.round(r.height),
		font: `${family} ${cs.fontWeight} · ${Math.round(parseFloat(cs.fontSize))}/${Math.round(parseFloat(cs.lineHeight) || parseFloat(cs.fontSize))}`,
		cols: Math.max(1, Math.round((r.width + gutter) / (col + gutter))),
	})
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
	<div v-if="box.on" class="rl no-print" aria-hidden="true" :style="{ left: `${box.x}px`, top: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` }">
		<span class="rl__font">{{ box.font }}</span>
		<span class="rl__h">{{ box.h }}</span>
		<span class="rl__w">{{ box.w }} · {{ box.cols }} {{ box.cols === 1 ? 'COLUMN' : 'COLUMNS' }}</span>
	</div>
</template>

<style scoped>
.rl { position: fixed; z-index: 40; pointer-events: none; outline: 1px solid var(--red); }
.rl span { position: absolute; font: 600 11px var(--mono); color: var(--red); white-space: nowrap; }
.rl__font { right: 0; bottom: calc(100% + 6px); padding: 3px 6px; background: var(--red); color: #fff !important; }
.rl__h { left: calc(100% + 10px); top: 50%; transform: translateY(-50%); padding-left: 10px; border-left: 1px solid var(--red); }
.rl__w { left: 50%; top: calc(100% + 8px); transform: translateX(-50%); }
</style>
