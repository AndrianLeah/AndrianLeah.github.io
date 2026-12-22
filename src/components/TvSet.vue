<script setup lang="ts">
// The TV in 03: my three Android TV apps as they live together. The screen runs Lanternfish Launcher's home, its icons
// come from the Icon Pack, and Xtra TV is one of its apps. The launcher's start plays when the TV first comes into
// view (⏻ plays it again), each app opens with its own opening, BACK goes home. Every motion is cut to its last
// frame with reduced motion. The home is drawn live, as the launcher draws it (tv/stage.ts); the apps' screens are
// their own pictures, from the mockup's TV screen component.
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { TV_APPS, TV_TEXT as T, type TvAppId } from '../data/content'
import { live } from '../composables/github'
import { useKeyPart } from '../composables/keys'
import { confluenza, startAt, START_MS } from '../tv/confluenza'
import { LEAVE_MS, LIGHT_BOX, NAME_BOX, openingAt } from '../tv/xtra-opening'
import type { Stage } from '../tv/stage'
import following from '../assets/tv/xtra-following.webp'
import packIcons from '../assets/tv/pack-icons.webp'
import lightSteep from '../assets/tv/xtra-light-steep.webp'
import lightFlat from '../assets/tv/xtra-light-flat.webp'
import lightCross from '../assets/tv/xtra-light-cross.webp'
import xtraName from '../assets/tv/xtra-name.svg'

type Dock = 'xtra' | 'pack'
type State = 'off' | 'start' | 'home' | 'xtra' | 'pack'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
const NAMES: Record<Dock, string> = { xtra: 'Xtra TV', pack: 'Lanternfish Icon Pack' }

const state = ref<State>(reduced() ? 'home' : 'off')
const focus = ref<Dock>('xtra')
/** The legend row that goes blue: the app on the screen, or in focus on the home, or the launcher while it starts */
const current = computed<TvAppId>(() => (state.value === 'xtra' || state.value === 'pack' ? state.value : state.value === 'home' ? focus.value : 'launcher'))
const announce = computed(() => (state.value === 'start' || state.value === 'off' ? T.starting : T.shown(state.value === 'home' ? null : NAMES[state.value])))

// The dock as the launcher lays it out on its 1920 × 1080 screen: the app in focus is a 232 wide pill, the others
// 132 wide shapes, 16 apart. The buttons sit over the drawn tiles.
const pct = (v: number, of: number) => `${(v / of) * 100}%`
const tile = (x: number, w: number) => ({ left: pct(x, 1920), top: pct(852, 1080), width: pct(w, 1920), height: pct(132, 1080) })
const DOCK: Record<Dock, Record<Dock, ReturnType<typeof tile>>> = {
	xtra: { xtra: tile(96, 232), pack: tile(344, 132) },
	pack: { xtra: tile(96, 132), pack: tile(244, 232) },
}
// The apps' numbers on the home (margin notes, desktop only): the launcher's under the clock, the focused app's in blue
// above its pill, the other one under its tile. Measured on the mockup's 864 × 486 screen.
const at = (x: number, y: number) => ({ left: pct(x, 864), top: pct(y, 486) })
const NUM = Object.fromEntries(TV_APPS.map((a) => [a.id, a.number])) as Record<TvAppId, string>
const NOTES = computed(() => focus.value === 'xtra'
	? [{ n: NUM.launcher, s: at(52, 88) }, { n: `${NUM.xtra} · ${T.open}`, s: at(43, 356), on: true }, { n: NUM.pack, s: at(166, 452) }]
	: [{ n: NUM.launcher, s: at(52, 88) }, { n: `${NUM.pack} · ${T.open}`, s: at(110, 356), on: true }, { n: NUM.xtra, s: at(50, 452) }])

const root = ref<HTMLElement>()
const screen = ref<HTMLElement>()
const canvas = ref<HTMLCanvasElement>()
const pack = ref<HTMLElement>()
const dockButtons = reactive<Partial<Record<Dock, HTMLButtonElement>>>({})
const backButton = ref<HTMLButtonElement>()

// ---- The apps' screens are fetched once the TV is near
let preloaded = false
function preload() {
	if (preloaded) return
	preloaded = true
	for (const src of [following, packIcons, lightSteep, lightFlat, lightCross, xtraName]) new Image().src = src
}

// ---- The launcher's home, drawn live: its shapes turn while it is on screen, and a new focus springs in
const stageSvg = ref<SVGSVGElement>()
let stage: Stage | undefined
let loading: Promise<void> | undefined
/** The home's code and drawings come in their own file, once the TV is near */
function loadStage() {
	loading ??= import('../tv/stage').then(({ Stage }) => {
		stage = new Stage(stageSvg.value!, focus.value)
		run()
	})
	return loading
}
let inView = false
let stageFrame = 0
let last = 0
const running = () => !reduced() && inView && state.value === 'home' && document.visibilityState === 'visible'
function tick(now: number) {
	stage!.step(Math.min(0.05, (now - last) / 1000))
	last = now
	stage!.draw()
	stageFrame = running() ? requestAnimationFrame(tick) : 0
}
function run() {
	if (!stage || stageFrame || !running()) return
	last = performance.now()
	stageFrame = requestAnimationFrame(tick)
}
watch(focus, (to) => {
	if (!stage) return
	stage.go(to)
	if (reduced()) {
		stage.settle(false)
		stage.draw()
	}
	run()
})
watch(state, run)

/** The home as a picture, settled and not yet turned, for the start to open onto */
async function snapshot() {
	stage!.settle()
	stage!.draw()
	const copy = stageSvg.value!.cloneNode(true) as SVGSVGElement
	copy.setAttribute('width', '1920')
	copy.setAttribute('height', '1080')
	const img = new Image()
	img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`
	try { await img.decode() } catch { /* a picture that won't decode leaves the start's last frames black */ }
	return img
}

// ---- The launcher's start, on a canvas over the screen
let frame = 0
let timer = 0
function stopMotion() {
	cancelAnimationFrame(frame)
	clearTimeout(timer)
	frame = 0
	opening.on = false
}

async function playStart() {
	stopMotion()
	if (reduced()) { state.value = 'home'; return }
	state.value = 'start'
	preload()
	await loadStage()
	const home = await snapshot()
	await nextTick()
	const el = canvas.value
	const ctx = el?.getContext('2d')
	if (!el || !ctx || document.visibilityState !== 'visible') { state.value = 'home'; return }
	const scale = Math.min(devicePixelRatio || 1, 2)
	el.width = Math.round(el.clientWidth * scale)
	el.height = Math.round(el.clientHeight * scale)
	const draw = confluenza(ctx, home)
	const began = performance.now()
	// Frames stop in a hidden tab: the home comes back regardless
	timer = window.setTimeout(() => { if (state.value === 'start') finishStart() }, START_MS + 400)
	const step = (now: number) => {
		const ms = Math.min(START_MS, now - began)
		startAt(draw, ms)
		if (ms < START_MS) frame = requestAnimationFrame(step)
		else finishStart()
	}
	frame = requestAnimationFrame(step)
}
function finishStart() {
	stopMotion()
	state.value = 'home'
}

// ---- Xtra TV's opening: the window at once, a moment for the app to start, then 900 ms as its lights go out
const WINDOW_MS = 150
const LAUNCH_MS = 350
const opening = reactive({ on: false, window: 0, done: 0 })
const look = computed(() => openingAt(opening.done))

function playOpening() {
	if (reduced()) return
	opening.on = true
	opening.window = 0
	opening.done = 0
	const began = performance.now()
	const step = (now: number) => {
		const ms = now - began
		opening.window = Math.min(1, ms / WINDOW_MS)
		opening.done = Math.min(1, Math.max(0, (ms - WINDOW_MS - LAUNCH_MS) / LEAVE_MS))
		if (opening.done < 1 && state.value === 'xtra') frame = requestAnimationFrame(step)
		else opening.on = false
	}
	frame = requestAnimationFrame(step)
	timer = window.setTimeout(() => { opening.on = false }, WINDOW_MS + LAUNCH_MS + LEAVE_MS + 400)
}

// ---- The Icon Pack has no opening of its own: Android's plain open, its screen grows out of the tile
function playPackOpen() {
	if (reduced() || !pack.value) return
	pack.value.animate(
		[{ transform: 'scale(0.12)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }],
		{ duration: 280, easing: 'cubic-bezier(0.2, 0, 0, 1)' },
	)
}

async function open(id: Dock) {
	if (state.value !== 'home') return
	stopMotion()
	focus.value = id
	state.value = id
	await nextTick()
	if (id === 'xtra') playOpening()
	else playPackOpen()
	// Keyboard focus stays on the screen, now on the open app: Enter or BACK goes home
	if (root.value?.contains(document.activeElement)) backButton.value?.focus({ preventScroll: true })
}

async function back() {
	if (state.value !== 'xtra' && state.value !== 'pack') return
	stopMotion()
	const was = state.value
	const hadFocus = root.value?.contains(document.activeElement)
	// Coming back to a home already loaded: no start, as on the TV
	state.value = 'home'
	await nextTick()
	if (hadFocus) dockButtons[was]?.focus({ preventScroll: true })
}

function move(by: -1 | 1) {
	if (state.value !== 'home') return
	// The home doesn't wrap: Left on the first app and Right on the last stay put
	const next: Dock = by < 0 ? 'xtra' : 'pack'
	if (next === focus.value) return
	focus.value = next
	if (root.value?.contains(document.activeElement)) dockButtons[next]?.focus({ preventScroll: true })
}

function ok() {
	if (state.value === 'home') open(focus.value)
	else if (state.value === 'xtra' || state.value === 'pack') back()
}

// While the TV is the most on screen and focus is elsewhere, its keys work at once: focus comes onto the screen, then
// moves as it does from the remote (Enter only when focus is on nothing that answers it, such as a link)
useKeyPart({
	el: screen,
	root,
	take(e, idle) {
		const home = state.value === 'home'
		const app = state.value === 'xtra' || state.value === 'pack'
		const arrow = e.key === 'ArrowLeft' || e.key === 'ArrowRight'
		const enter = e.key === 'Enter' && idle
		const leave = e.key === 'Escape' || e.key === 'Backspace'
		if (!(home && (arrow || enter)) && !(app && (leave || enter))) return false
		;(home ? dockButtons[focus.value] : backButton.value)?.focus({ preventScroll: true })
		if (arrow) move(e.key === 'ArrowLeft' ? -1 : 1)
		else if (enter) ok()
		else back()
		return true
	},
})

function onKey(e: KeyboardEvent) {
	if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return
	if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
		if (state.value !== 'home') return
		e.preventDefault()
		move(e.key === 'ArrowLeft' ? -1 : 1)
	} else if ((e.key === 'Escape' || e.key === 'Backspace') && (state.value === 'xtra' || state.value === 'pack')) {
		e.preventDefault()
		back()
	}
}

// ---- The start plays the first time half the TV is on screen; before that the TV is off
let io: IntersectionObserver | undefined
onMounted(() => {
	document.addEventListener('visibilitychange', run)
	if (!('IntersectionObserver' in window) || !screen.value) {
		inView = true
		if (state.value === 'off') state.value = 'home'
		loadStage()
		return
	}
	io = new IntersectionObserver((entries) => {
		const entry = entries[entries.length - 1]
		inView = entry.isIntersecting
		if (inView) {
			preload()
			loadStage()
		}
		if (entry.intersectionRatio >= 0.5 && state.value === 'off') playStart()
		run()
	}, { threshold: [0, 0.5] })
	io.observe(screen.value)
})
onBeforeUnmount(() => {
	io?.disconnect()
	document.removeEventListener('visibilitychange', run)
	cancelAnimationFrame(stageFrame)
	stopMotion()
})
</script>

<template>
	<div ref="root" class="tv-set" @keydown="onKey">
		<div class="tv-set__head">
			<span class="label">{{ T.head }}</span>
			<span class="label hide-m">{{ T.headLong }}</span>
			<span class="label only-m">{{ T.headShort }}</span>
		</div>

		<div class="tv-set__body">
			<div class="tv-col">
				<!-- The screen's measurement, a margin note -->
				<div class="tv-dim hide-m" aria-hidden="true"><span>OLED · 3840 × 2160</span></div>
				<div class="tv">
					<div ref="screen" class="tv__screen" :class="`is-${state}`" role="group" :aria-label="T.screen">
						<!-- The launcher's home, drawn by tv/stage.ts -->
						<svg ref="stageSvg" class="scr" viewBox="0 0 1920 1080" aria-hidden="true" />
						<button
							v-for="d in (['xtra', 'pack'] as const)" :key="`b-${d}`" :ref="(el) => { dockButtons[d] = (el as HTMLButtonElement) ?? undefined }"
							class="tv-dock" type="button" :style="DOCK[focus][d]" :tabindex="state === 'home' && focus === d ? 0 : -1"
							:inert="state !== 'home'" :aria-label="T.openApp(NAMES[d])" :aria-current="focus === d ? 'true' : undefined"
							@click="open(d)" @focus="state === 'home' && (focus = d)"
						/>
						<div class="tv-notes hide-m" :hidden="state !== 'home'" aria-hidden="true">
							<span v-for="t in NOTES" :key="t.n" class="tv-tag" :class="{ 'is-focus': t.on }" :style="t.s">{{ t.n }}</span>
						</div>

						<!-- Xtra TV: Following under its opening's lights -->
						<Transition name="tv-close">
							<div v-if="state === 'xtra'" class="scr app app--xtra">
								<img class="scr" :src="following" alt="" />
								<div v-if="opening.on" class="scr opening" :style="{ opacity: opening.window }">
									<div class="scr opening__room" :style="{ opacity: look.room }" />
									<img class="light" :src="lightSteep" alt="" :style="{ ...LIGHT_BOX.steep, ...look.steep }" />
									<img class="light" :src="lightFlat" alt="" :style="{ ...LIGHT_BOX.flat, ...look.flat }" />
									<img class="light" :src="lightCross" alt="" :style="{ ...LIGHT_BOX.cross, opacity: look.cross }" />
									<img class="opening__name" :src="xtraName" alt="" :style="{ ...NAME_BOX, opacity: look.name }" />
								</div>
							</div>
						</Transition>
						<!-- The Icon Pack: its icons screen -->
						<Transition name="tv-close">
							<div v-if="state === 'pack'" ref="pack" class="scr app app--pack">
								<img class="scr" :src="packIcons" alt="" />
							</div>
						</Transition>
						<button v-if="state === 'xtra' || state === 'pack'" ref="backButton" class="scr tv-back" type="button" :aria-label="T.back" @click="back" />

						<canvas v-if="state === 'start'" ref="canvas" class="scr" aria-hidden="true" />
						<div v-if="state === 'off'" class="scr tv__off" />
						<p class="sr-only" aria-live="polite">{{ announce }}</p>
					</div>
					<span class="tv__neck" />
					<span class="tv__base" />
				</div>
			</div>

			<div class="tv-legend">
				<div v-for="app in TV_APPS" :key="app.id" class="tv-app" :class="{ 'is-focus': current === app.id }">
					<p class="tv-app__head">
						<span class="tv-tag">{{ app.number }}</span>
						<span class="tv-app__name display">{{ app.name }}</span>
					</p>
					<p class="tv-app__text">{{ app.text }}</p>
					<p class="tv-app__meta">
						<span class="tv-app__tags">{{ app.tags }}</span>
						<span class="tv-app__links">
							<span v-if="live[app.repo]?.version" class="tv-app__version">{{ live[app.repo].version }}</span>
							<a :href="app.apkHref" :aria-label="`${app.name}: ${T.apk}`">{{ T.apk }}</a>
							<a :href="app.siteHref" target="_blank" rel="noopener" :aria-label="`${app.name}: ${T.site}`">{{ T.site }}</a>
						</span>
					</p>
				</div>

				<!-- The remote, lying on the table: its buttons work like the keyboard's -->
				<div class="remote hide-m" role="group" :aria-label="T.remote">
					<span class="remote__pad" aria-hidden="true"><i class="up" /><i class="down" /></span>
					<button class="remote__key remote__left" type="button" :aria-label="T.keys.left" @click="move(-1)"><i /></button>
					<button class="remote__key remote__right" type="button" :aria-label="T.keys.right" @click="move(1)"><i /></button>
					<button class="remote__key remote__ok" type="button" :aria-label="T.keys.ok" @click="ok" />
					<button class="remote__back" type="button" @click="back">{{ T.keys.back }}</button>
					<button class="remote__power" type="button" :aria-label="T.keys.power" @click="playStart">
						<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6.6 6.6a4.8 4.8 0 1 0 6.8 0M10 3.8v5.4" /></svg>
					</button>
					<span class="remote__light" aria-hidden="true" />
				</div>
			</div>

			<span class="tv-table hide-m" aria-hidden="true" />
			<p class="tv-hint tv-keys hide-m">
				<template v-for="(key, i) in T.hint" :key="key"><span v-if="i" class="tv-keys__dot" aria-hidden="true">  ·  </span><span class="tv-keys__key">{{ key }}</span></template>
			</p>
			<p class="tv-hint only-m">{{ state === 'xtra' || state === 'pack' ? T.tapBack : T.tap }}</p>
		</div>
	</div>
</template>

<style scoped>
/* The TV block (mockup 03 · "On my TV"): a head over the 12 columns, the TV on columns 1–8 standing on the table rule,
   the legend on 9–12 with the remote lying at its foot, the keys under the rule */
.tv-set { margin-top: var(--space-40); }
.tv-set__head { display: flex; justify-content: space-between; gap: var(--space-24); padding-bottom: 12px; border-bottom: var(--border) solid var(--ink); }
.tv-set__body {
	display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); column-gap: var(--gutter);
	margin-top: var(--space-24);
}
.tv-col { grid-column: 1 / span 8; align-self: end; }
.tv-legend { grid-column: 9 / span 4; display: flex; flex-direction: column; padding-top: 28px; }
.tv-table { grid-column: 1 / -1; height: var(--border); background: var(--ink); }
.tv-hint { grid-column: 1 / -1; margin-top: var(--space-16); font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); white-space: pre; }

/* The screen's width as a margin note: a red dimension line with its ticks, the label on a chip */
.tv-dim { position: relative; height: 20px; margin-bottom: 8px; border-inline: 1px solid var(--red); background: linear-gradient(var(--red), var(--red)) center / 100% 1px no-repeat; }
.tv-dim { clip-path: inset(4px 0); }
.tv-dim span {
	position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); padding: 1px 6px;
	background: var(--paper); color: var(--red); font: var(--t-label); letter-spacing: var(--track-label); white-space: nowrap;
}
:root:not([data-notes='on']) .tv-dim { visibility: hidden; }

/* The TV: black in both themes, a 12 px bezel, a neck and a base in ink */
.tv { display: flex; flex-direction: column; align-items: center; }
.tv__screen {
	position: relative; width: 100%; aspect-ratio: 16 / 9; box-sizing: content-box; margin-inline: -12px;
	border: 12px solid #000; background: #000; outline: var(--border) solid var(--ink); overflow: hidden; isolation: isolate;
}
.tv { padding-inline: 12px; }
/* An open app has the focus as a whole: the ring goes round the screen */
.tv__screen:has(.tv-back:focus-visible) { outline: 2px solid var(--focus); outline-offset: 3px; }
.tv__neck { width: 40px; height: 48px; background: var(--ink); }
.tv__base { width: 280px; height: 6px; background: var(--ink); }

.scr { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.tv__off { background: #000; }
.app { overflow: hidden; background: #000; }
.app--pack { transform-origin: 18.75% 85%; }
.tv-close-leave-active { transition: opacity 150ms; }
.tv-close-leave-to { opacity: 0; }

/* Xtra TV's lights add up, as light does */
.opening__room { background: #000; }
.light { position: absolute; display: block; max-width: none; mix-blend-mode: plus-lighter; }
@supports not (mix-blend-mode: plus-lighter) { .light { mix-blend-mode: screen; } }
.opening__name { position: absolute; display: block; height: auto; }

/* The dock's buttons sit over the picture's tiles; the focus ring follows the pill */
.tv-dock { position: absolute; padding: 0; border: 0; background: none; border-radius: 999px; cursor: pointer; }
.tv-back { padding: 0; border: 0; background: none; cursor: pointer; }
.tv-back:focus-visible { outline: none; }

/* Numbers: paper with an ink edge on the TV and in the legend; the app in focus goes blue */
.tv-tag {
	display: inline-block; padding: 1.5px 4.5px; border: var(--border) solid #0b0b0c; background: var(--cover-paper); color: #0b0b0c;
	font: var(--t-label-strong); letter-spacing: var(--track-label); white-space: nowrap;
}
.tv-tag.is-focus { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
.tv-notes .tv-tag { position: absolute; }
:root:not([data-notes='on']) .tv-notes { display: none; }

/* The legend: one row per app, the one on the TV in blue */
.tv-app { display: flex; flex-direction: column; gap: var(--space-8); padding: var(--space-16) 0; border-bottom: 1px solid var(--hair); }
.tv-app__head { display: flex; align-items: center; gap: var(--space-12); }
.tv-app__name { font: var(--t-title); text-transform: uppercase; }
.tv-app.is-focus .tv-tag { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
.tv-app.is-focus .tv-app__name { color: var(--accent-text); }
.tv-app__text { font: var(--t-text); color: var(--ink-85); }
.tv-app__meta { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 6px var(--space-16); }
.tv-app__tags { font: var(--t-label); letter-spacing: var(--track-label); color: var(--muted); }
.tv-app__links { display: flex; align-items: center; gap: var(--space-16); }
.tv-app__version { font: var(--t-ui); }
.tv-app__links a { font: var(--t-button); color: var(--accent-text); text-decoration: none; text-transform: uppercase; }
.tv-app__links a:hover { text-decoration: underline; text-underline-offset: 3px; }

/* The remote (Components · Remote): 240 × 44 on the table, D-pad with OK, BACK and power */
.remote { position: relative; align-self: flex-end; margin-top: auto; width: 240px; height: 44px; border: var(--border) solid var(--ink); border-radius: 22px; background: var(--paper-2); }
.remote__pad { position: absolute; left: 8px; top: 4px; width: 36px; height: 36px; border: var(--border) solid var(--ink); border-radius: 50%; box-sizing: border-box; }
.remote__pad i { position: absolute; left: 50%; width: 0; height: 0; border: 3.5px solid transparent; transform: translateX(-50%); }
.remote__pad .up { top: 2px; border-bottom: 4px solid var(--ink); border-top: 0; }
.remote__pad .down { bottom: 2px; border-top: 4px solid var(--ink); border-bottom: 0; }
.remote__key { position: absolute; padding: 0; border: 0; background: none; cursor: pointer; }
.remote__key::before { content: ''; position: absolute; inset: -6px; }
.remote__left, .remote__right { top: 15px; width: 10px; height: 14px; }
.remote__left { left: 10px; }
.remote__right { left: 34px; }
.remote__left i, .remote__right i { position: absolute; top: 3.5px; width: 0; height: 0; border: 3.5px solid transparent; }
.remote__left i { left: 1.5px; border-right: 4px solid var(--ink); border-left: 0; }
.remote__right i { right: 1.5px; border-left: 4px solid var(--ink); border-right: 0; }
.remote__ok { left: 20px; top: 16px; width: 12px; height: 12px; border-radius: 50%; background: var(--ink); }
.remote__back {
	position: absolute; left: 56px; top: 11px; padding: 2px 7px; border: var(--border) solid var(--ink); border-radius: 10px; background: none;
	color: var(--ink); font: var(--t-label); letter-spacing: var(--track-label); cursor: pointer;
}
.remote__power { position: absolute; left: 110px; top: 11px; width: 21px; height: 21px; padding: 0; border: var(--border) solid var(--ink); border-radius: 50%; background: none; cursor: pointer; }
.remote__power svg { display: block; width: 100%; height: 100%; fill: none; stroke: var(--ink); stroke-width: 1.4; stroke-linecap: round; }
.remote__light { position: absolute; right: 14px; top: 18px; width: 4px; height: 4px; border-radius: 50%; background: var(--ink); }
.remote button:hover { background-color: color-mix(in srgb, var(--ink) 8%, transparent); }
.remote__ok:hover { background: var(--accent); }
.remote button:active { transform: translateY(1px); }

/* From 1024 to 1279 px (States S11): four columns on the right outgrow the TV, so the legend goes under the table,
   three across, and the keys stand by the remote, listed */
@media (min-width: 1024px) and (max-width: 1279px) {
	.tv-legend { display: contents; }
	.tv-col { grid-row: 1; }
	.remote { grid-row: 1; grid-column: 9 / -1; align-self: end; justify-self: end; margin-top: 0; }
	.tv-keys { grid-row: 1; grid-column: 9 / -1; align-self: end; display: flex; flex-direction: column; margin: 0 0 calc(44px + var(--space-24)); white-space: normal; }
	.tv-keys__dot { display: none; }
	.tv-table { grid-row: 2; }
	.tv-app { grid-row: 3; grid-column: span 4; margin-top: var(--space-24); }
}

/* Phones and tablets (Mobile · Light): the head, the TV, the hint, then the legend; no remote, no measurement */
@media (max-width: 1023px) {
	.tv-set { margin-top: var(--space-24); }
	.tv-set__body { display: flex; flex-direction: column; margin-top: var(--space-16); }
	/* The TV fills the column, centred, whatever the width; its bezel and stand keep the phone mockup's proportions
	   (5 px bezel, 16 × 23 neck and 120 × 4 base on a 350 px TV) */
	.tv-col { order: 1; align-self: stretch; width: 100%; }
	.tv-hint { order: 2; white-space: normal; }
	.tv-legend { order: 3; padding-top: var(--space-16); }
	.tv { --bezel: clamp(5px, 1.4vw, 12px); padding-inline: var(--bezel); }
	.tv__screen { margin-inline: calc(-1 * var(--bezel)); border-width: var(--bezel); }
	.tv__neck { width: 4.6%; height: auto; aspect-ratio: 16 / 23; }
	.tv__base { width: 34%; height: auto; aspect-ratio: 30; }
	.tv-app__name { font: var(--t-m-card); }
	/* The phone's tiles are small: the finger gets a few pixels more round each */
	.tv-dock::before { content: ''; position: absolute; inset: -6px; }
}
</style>
