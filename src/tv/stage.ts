// Lanternfish Launcher's home, Stage, drawn live on the TV as the launcher draws it: a port of the launcher landing's
// StageScene (lanternfish-launcher, site/screens-v3.js), its springs number for number. At rest the two shapes keep
// turning; on a new focus the colour springs to the app's, the shape becomes the app's and bounces, its glyph pops in,
// its name slides in and the dock's pill rolls to it. Measures are the launcher's, on its 1920 × 1080 screen; the
// colours are the mockup's for each app, sprung from one to the other in OKLab as the launcher's Hue does.
import { DOCK as TILES, DOCK_APPS as APPS, type DockId as StageApp } from './layout'
import { CHIP, GLYPHS, SHAPES, TEXT, type Glyph, type Words } from './stage-art'

type DockItem = StageApp | 'plus'

const N = 256
const decode = (hex: string) => Float32Array.from(hex.match(/.{3}/g)!, (h) => parseInt(h, 16) / 4000)
const SHAPE: Record<DockItem, Float32Array> = { xtra: decode(SHAPES.puffy), pack: decode(SHAPES.cookie4), cathode: decode(SHAPES.cookie12), plus: decode(SHAPES.cookie9) }
const COS = Float32Array.from({ length: N }, (_, i) => Math.cos((i / N) * 2 * Math.PI))
const SIN = Float32Array.from({ length: N }, (_, i) => Math.sin((i / N) * 2 * Math.PI))
const DOCK: DockItem[] = [...APPS, 'plus']
/** One of each app's own, by app */
const each = <T>(make: (app: StageApp) => T) => Object.fromEntries(APPS.map((app) => [app, make(app)])) as Record<StageApp, T>
/** The mockup's 864 × 486 screen, where the words were outlined, to the launcher's 1920 × 1080 */
const K = 1920 / 864

/** An outline as a path, through the middle of each pair of points, so that no straight side shows */
function outline(radii: Float32Array, size: number, x: number, y: number, turn = 0) {
	const c = Math.cos(turn) * size, s = Math.sin(turn) * size
	const px = (i: number) => x + radii[i]! * (COS[i]! * c - SIN[i]! * s)
	const py = (i: number) => y + radii[i]! * (COS[i]! * s + SIN[i]! * c)
	let path = `M${((px(N - 1) + px(0)) / 2).toFixed(1)} ${((py(N - 1) + py(0)) / 2).toFixed(1)}`
	for (let i = 0; i < N; i++) {
		const next = (i + 1) % N
		path += `Q${px(i).toFixed(1)} ${py(i).toFixed(1)} ${((px(i) + px(next)) / 2).toFixed(1)} ${((py(i) + py(next)) / 2).toFixed(1)}`
	}
	return path + 'Z'
}

/** A number on a spring, as Compose has them */
class Spring {
	to: number
	speed = 0
	readonly drag: number
	constructor(public at: number, readonly stiffness = 380, damping = 1) {
		this.to = at
		this.drag = 2 * Math.sqrt(stiffness) * damping
	}
	step(seconds: number) {
		// Two steps a frame: a stiff spring would not hold with one, where frames are few
		for (let i = 0; i < 2; i++) {
			this.speed += ((this.to - this.at) * this.stiffness - this.speed * this.drag) * (seconds / 2)
			this.at += this.speed * (seconds / 2)
		}
	}
	settle() {
		this.at = this.to
		this.speed = 0
	}
}

/** A shape that can become another, and turns */
class Blob {
	radii: Float32Array
	speed = new Float32Array(N)
	turn = 0
	constructor(public target: Float32Array, readonly pace = 0) {
		this.radii = target.slice()
	}
	step(seconds: number) {
		this.turn += this.pace * seconds
		for (let i = 0; i < N; i++) {
			this.speed[i]! += ((this.target[i]! - this.radii[i]!) * 120 - this.speed[i]! * 12) * seconds
			this.radii[i]! += this.speed[i]! * seconds
		}
	}
	settle() {
		this.radii = this.target.slice()
		this.speed.fill(0)
	}
}

// ---- Colour: each app's tones from the mockup, mixed in OKLab
type Tone = 'bg' | 'back' | 'front' | 'glyph' | 'text' | 'sub' | 'chip'
const PALETTE: Record<StageApp, Record<Tone, string>> = {
	xtra: { bg: '#12002E', back: '#22005A', front: '#CFB6FF', glyph: '#1C0049', text: '#F3EBFF', sub: '#E2D3FF', chip: '#3A1490' },
	pack: { bg: '#1E1300', back: '#382400', front: '#FFC56B', glyph: '#261800', text: '#FFF3E2', sub: '#FFE3BC', chip: '#573A00' },
	cathode: { bg: '#250103', back: '#3D050A', front: '#FF9997', glyph: '#330003', text: '#FFE6E4', sub: '#FFD9D6', chip: '#621C1E' },
}
const TONES = Object.keys(PALETTE.xtra) as Tone[]
const TOOL = '#141416', TOOL_GLYPH = '#D9D9E0', PILL = '#EEEEF2'

/** Red, green, blue; or OKLab's L, a, b */
type Triple = [number, number, number]
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const gamma = (x: number) => Math.round(255 * Math.min(1, Math.max(0, x <= 0.0031308 ? x * 12.92 : 1.055 * x ** (1 / 2.4) - 0.055)))
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Triple
const hex = (c: number[]) => `#${c.map((v) => v.toString(16).padStart(2, '0')).join('')}`
function lab(color: string): Triple {
	const [r, g, b] = rgb(color).map((v) => linear(v / 255)) as Triple
	const l = Math.cbrt(0.4122215 * r + 0.5363325 * g + 0.051446 * b)
	const m = Math.cbrt(0.2119035 * r + 0.6806995 * g + 0.107397 * b)
	const s = Math.cbrt(0.0883025 * r + 0.2817188 * g + 0.6299787 * b)
	return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779985 * l - 2.4285922 * m + 0.4505937 * s, 0.025904 * l + 0.7827718 * m - 0.8086758 * s]
}
function fromLab([L, a, b]: Triple) {
	const l = (L + 0.3963378 * a + 0.2158038 * b) ** 3
	const m = (L - 0.1055613 * a - 0.0638542 * b) ** 3
	const s = (L - 0.0894842 * a - 1.2914855 * b) ** 3
	return hex([4.0767417 * l - 3.3077116 * m + 0.2309699 * s, -1.268438 * l + 2.6097574 * m - 0.3413194 * s, -0.0041961 * l - 0.7034186 * m + 1.7076147 * s].map(gamma))
}
const LAB = each((app) => Object.fromEntries(TONES.map((name) => [name, lab(PALETTE[app][name])])) as Record<Tone, Triple>)
/** The way from [from] to [to], both #rrggbb, through sRGB, as the landing's colour-mix */
const blend = (from: string, to: string, t: number) => {
	const a = rgb(from), b = rgb(to), k = Math.min(1, Math.max(0, t))
	return hex(a.map((v, i) => Math.round(v + (b[i]! - v) * k)))
}

const NS = 'http://www.w3.org/2000/svg'
function el<T extends SVGElement>(name: string, attributes: Record<string, string | number>, parent: Element): T {
	const node = document.createElementNS(NS, name) as T
	for (const [k, v] of Object.entries(attributes)) node.setAttribute(k, String(v))
	parent.append(node)
	return node
}
/** Words outlined on the mockup's screen, placed on the launcher's */
const words = (w: Words, parent: Element) => el<SVGPathElement>('path', { d: w.d, transform: `scale(${K.toFixed(5)}) translate(${w.x} ${w.y})` }, parent)
/** A glyph's transform: [size] across, centred on (cx, cy) */
const place = (g: Glyph, cx: number, cy: number, size: number) =>
	`translate(${(cx - size / 2 + (size * g.pad) / g.unit).toFixed(2)} ${(cy - size / 2 + (size * g.pad) / g.unit).toFixed(2)}) scale(${(size / g.unit).toFixed(4)})`

type Dock = Record<DockItem, { open: Spring; blob: Blob; plate: SVGPathElement; mark: SVGPathElement }>

export class Stage {
	private hue = new Spring(1, 60)
	/** Each tone where it set off from, in OKLab: the colour on screen when the focus last moved */
	private start: Record<Tone, Triple>
	private blob: Blob
	private grown = new Spring(1, 150, 0.5)
	private icons: Record<StageApp, Spring>
	private slide = new Spring(0, 260, 0.75)
	private shown = 1
	private dock: Dock
	private ground: SVGRectElement
	private back: SVGPathElement
	private front: SVGPathElement
	private marks: Record<StageApp, SVGPathElement>
	private time: SVGPathElement
	private date: SVGPathElement
	private names: Record<StageApp, SVGGElement>
	private chip: SVGRectElement
	private used: Record<StageApp, SVGPathElement>

	constructor(svg: SVGSVGElement, public at: StageApp) {
		this.start = LAB[at]
		this.blob = new Blob(SHAPE[at], 0.07)
		this.icons = each((app) => new Spring(app === at ? 1 : 0, 260, 0.55))
		svg.replaceChildren()
		this.ground = el('rect', { width: 1920, height: 1080 }, svg)
		this.back = el('path', {}, svg)
		this.front = el('path', {}, svg)
		this.marks = each((app) => el('path', { d: GLYPHS[app].d }, svg))
		this.time = words(TEXT.time, svg)
		this.date = words(TEXT.date, svg)
		el('rect', { x: 1670, y: 84, width: 74, height: 74, rx: 26, fill: TOOL }, svg)
		el('rect', { x: 1750, y: 84, width: 74, height: 74, rx: 26, fill: TOOL }, svg)
		el('path', { d: GLYPHS.apps.d, fill: TOOL_GLYPH, transform: place(GLYPHS.apps, 1707, 121, 30) }, svg)
		el('path', { d: GLYPHS.settings.d, fill: TOOL_GLYPH, transform: place(GLYPHS.settings, 1787, 121, 30) }, svg)
		this.names = each((app) => {
			const name = el<SVGGElement>('g', {}, svg)
			TEXT.name[app].forEach((line) => words(line, name))
			return name
		})
		this.chip = el('rect', { x: 116, y: 722, height: 60, rx: 30 }, svg)
		this.used = each((app) => words(TEXT.used[app], svg))
		this.dock = Object.fromEntries(DOCK.map((item) => [item, {
			open: new Spring(item === at ? 1 : 0),
			blob: new Blob(SHAPE[item]),
			plate: el<SVGPathElement>('path', {}, svg),
			mark: el<SVGPathElement>('path', { d: GLYPHS[item].d }, svg),
		}])) as Dock
		this.draw()
	}

	/** The focus moves to [to]: its colour, shape, glyph and name come in, and the pill rolls to it */
	go(to: StageApp) {
		if (to === this.at) return
		const last = this.at
		// The colour sets off from where it is now, as the launcher's Hue does
		this.start = Object.fromEntries(TONES.map((name) => [name, this.lab(name)])) as Record<Tone, Triple>
		this.at = to
		Object.assign(this.hue, { at: 0, to: 1, speed: 0 })
		this.blob.target = SHAPE[to]
		Object.assign(this.grown, { at: 0.92, speed: 1.5 })
		for (const app of APPS) {
			this.icons[app].to = app === to ? 1 : 0
			if (app !== to) this.icons[app].settle()
		}
		for (const item of DOCK) this.dock[item].open.to = item === to ? 1 : 0
		Object.assign(this.slide, { at: DOCK.indexOf(to) > DOCK.indexOf(last) ? 100 : -100, speed: 0 })
		this.shown = 0
	}

	step(seconds: number) {
		for (const spring of [this.hue, this.grown, this.slide, ...Object.values(this.icons), ...DOCK.map((i) => this.dock[i].open)]) spring.step(seconds)
		this.blob.step(seconds)
		this.shown = Math.min(1, this.shown + seconds / 0.16)
	}

	/** Every spring where it was going, the shapes not turned: the frame the start opens onto */
	settle(turn = true) {
		for (const spring of [this.hue, this.grown, this.slide, ...Object.values(this.icons), ...DOCK.map((i) => this.dock[i].open)]) spring.settle()
		this.blob.settle()
		if (turn) this.blob.turn = 0
		this.shown = 1
		this.start = LAB[this.at]
	}

	private lab(name: Tone) {
		const t = Math.min(1, Math.max(0, this.hue.at)), a = this.start[name], b = LAB[this.at][name]
		return a.map((v, i) => v + (b[i]! - v) * t) as Triple
	}

	private tone(name: Tone) {
		return this.hue.at >= 1 ? PALETTE[this.at][name] : fromLab(this.lab(name))
	}

	draw() {
		const tone = (name: Tone) => this.tone(name)
		const grown = this.grown.at
		this.ground.setAttribute('fill', tone('bg'))
		this.back.setAttribute('d', outline(this.blob.radii, 690 * grown, 1400, 430, -0.6 * this.blob.turn))
		this.back.setAttribute('fill', tone('back'))
		this.front.setAttribute('d', outline(this.blob.radii, 440 * grown, 1400, 430, this.blob.turn))
		this.front.setAttribute('fill', tone('front'))
		for (const app of APPS) {
			const size = this.icons[app].at
			this.marks[app].setAttribute('display', size > 0.005 ? 'inline' : 'none')
			this.marks[app].setAttribute('transform', place(GLYPHS[app], 1400, 430, Math.max(0.01, 390 * size)))
			this.marks[app].setAttribute('fill', tone('glyph'))
			this.names[app].setAttribute('display', app === this.at ? 'inline' : 'none')
			this.used[app].setAttribute('display', app === this.at ? 'inline' : 'none')
		}
		this.time.setAttribute('fill', tone('text'))
		this.date.setAttribute('fill', tone('sub'))
		const name = this.names[this.at]
		name.setAttribute('transform', `translate(${this.slide.at.toFixed(2)} 0)`)
		name.setAttribute('opacity', this.shown.toFixed(3))
		name.setAttribute('fill', tone('text'))
		this.chip.setAttribute('width', String(CHIP[this.at]))
		this.chip.setAttribute('fill', tone('chip'))
		this.used[this.at].setAttribute('fill', tone('sub'))
		const { size, top, grow, gap } = TILES
		const r = size / 2, middle = top + r
		let x = TILES.left
		for (const item of DOCK) {
			const { open, blob, plate, mark } = this.dock[item]
			const p = Math.min(1, Math.max(0, open.at))
			const width = size + grow * open.at
			plate.setAttribute('d', p > 0.12
				? `M${(x + r).toFixed(2)} ${top}h${(width - size).toFixed(2)}a${r} ${r} 0 0 1 0 ${size}h${(size - width).toFixed(2)}a${r} ${r} 0 0 1 0-${size}z`
				: outline(blob.radii, r, x + width / 2, middle))
			plate.setAttribute('fill', blend(tone('chip'), PILL, p))
			mark.setAttribute('transform', place(GLYPHS[item], x + width / 2, middle, 56 + 12 * p))
			mark.setAttribute('fill', blend(tone('sub'), tone('glyph'), p))
			x += width + gap
		}
	}
}
