// Lanternfish Launcher's start, Confluenza: two beams, amber and coral, cross the screen and fold into Marea, the
// lanternfish; then the home opens through a cookie-shaped hole at the fish's belly. A port of the launcher's motion
// reference (lanternfish-launcher, design/marea/confluenza.js), number for number: change the two together.
// It draws on a 1920 × 1080 screen scaled to the canvas, as the launcher draws on the TV.

/** The launcher's Cookie12 shape, its outline sampled at 256 angles (ShapeTable) */
const COOKIE = [
	0.98925, 0.98667, 0.98155, 0.97372, 0.96294, 0.9488, 0.93133, 0.91712, 0.90762, 0.9018, 0.8994, 0.89999, 0.90385, 0.91104, 0.92242, 0.93855,
	0.95372, 0.96543, 0.97412, 0.98006, 0.98345, 0.98438, 0.98285, 0.97879, 0.97215, 0.96271, 0.95015, 0.93398, 0.91771, 0.90642, 0.89915, 0.89537,
	0.89467, 0.89708, 0.90271, 0.9121, 0.9261, 0.9427, 0.95604, 0.96618, 0.97347, 0.97814, 0.98034, 0.98014, 0.97743, 0.97222, 0.96436, 0.95359,
	0.93955, 0.92237, 0.90874, 0.89965, 0.89413, 0.89194, 0.89271, 0.89669, 0.90398, 0.91545, 0.93168, 0.94712, 0.95909, 0.96803, 0.97424, 0.97792,
	0.97917, 0.97792, 0.97424, 0.96803, 0.95909, 0.94712, 0.93168, 0.91545, 0.90398, 0.89669, 0.89271, 0.89194, 0.89413, 0.89965, 0.90874, 0.92237,
	0.93955, 0.95359, 0.96436, 0.97222, 0.97743, 0.98014, 0.98034, 0.97814, 0.97347, 0.96618, 0.95604, 0.9427, 0.9261, 0.9121, 0.90271, 0.89708,
	0.89467, 0.89537, 0.89916, 0.90642, 0.91771, 0.93398, 0.95015, 0.96271, 0.97215, 0.97879, 0.98285, 0.98438, 0.98345, 0.98006, 0.97412, 0.96543,
	0.95372, 0.93855, 0.92242, 0.91104, 0.90385, 0.89999, 0.8994, 0.9018, 0.90762, 0.91712, 0.93133, 0.9488, 0.96294, 0.97372, 0.98155, 0.98667,
	0.98925, 0.98936, 0.98697, 0.982, 0.97433, 0.96373, 0.94982, 0.93299, 0.91987, 0.91131, 0.90634, 0.90465, 0.90607, 0.91077, 0.91907, 0.93173,
	0.94919, 0.96451, 0.97626, 0.98491, 0.99075, 0.99398, 0.9947, 0.99293, 0.98861, 0.98161, 0.97169, 0.95851, 0.94184, 0.92735, 0.91765, 0.91187,
	0.9094, 0.91013, 0.91406, 0.92154, 0.93325, 0.94999, 0.96601, 0.97835, 0.98751, 0.99381, 0.99745, 0.99855, 0.99714, 0.99317, 0.98648, 0.97688,
	0.96406, 0.94753, 0.93203, 0.92168, 0.91526, 0.91224, 0.91248, 0.91588, 0.92284, 0.93384, 0.95, 0.96635, 0.97898, 0.98838, 0.99489, 0.99872,
	1, 0.99872, 0.99489, 0.98838, 0.97898, 0.96635, 0.95, 0.93384, 0.92284, 0.91588, 0.91248, 0.91224, 0.91526, 0.92168, 0.93203, 0.94753,
	0.96406, 0.97688, 0.98648, 0.99317, 0.99714, 0.99855, 0.99745, 0.99381, 0.98751, 0.97835, 0.96601, 0.94999, 0.93325, 0.92154, 0.91406, 0.91013,
	0.9094, 0.91187, 0.91765, 0.92735, 0.94184, 0.95851, 0.97169, 0.98161, 0.98861, 0.99293, 0.9947, 0.99398, 0.99075, 0.98491, 0.97626, 0.96451,
	0.94919, 0.93173, 0.91907, 0.91077, 0.90607, 0.90465, 0.90634, 0.91131, 0.91987, 0.93299, 0.94982, 0.96373, 0.97433, 0.982, 0.98697, 0.98936,
]

type Point = [number, number]
type Segment = [number, number, number, number] | [number, number, number, number, number, number]

const TAU = 2 * Math.PI
const clamp = (x: number) => Math.min(1, Math.max(0, x))
const smooth = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const curve = (x: number) => { x = clamp(x); return x * x * (2.85 - 1.85 * x) }
const mix = (a: number, b: number, k: number) => a + (b - a) * k

/** A chain of quadratic and cubic Bézier segments from (x, y), walked in 48 steps a segment */
function chain(x: number, y: number, ...segments: Segment[]): Point[] {
	const points: Point[] = [[x, y]]
	for (const seg of segments) {
		for (let j = 1; j <= 48; j++) {
			const u = j / 48, v = 1 - u
			if (seg.length === 4) {
				const [a, b, c, d] = seg
				points.push([v * v * x + 2 * v * u * a + u * u * c, v * v * y + 2 * v * u * b + u * u * d])
			} else {
				const [a, b, c, d, e, f] = seg
				points.push([v * v * v * x + 3 * v * v * u * a + 3 * v * u * u * c + u * u * u * e, v * v * v * y + 3 * v * v * u * b + 3 * v * u * u * d + u * u * u * f])
			}
		}
		x = seg[seg.length - 2]!
		y = seg[seg.length - 1]!
	}
	return points
}

/** The line sampled at 201 points evenly along its length */
function sample(line: Point[], n = 200): Point[] {
	const arc = [0]
	for (let i = 1; i < line.length; i++) arc.push(arc[i - 1]! + Math.hypot(line[i]![0] - line[i - 1]![0], line[i]![1] - line[i - 1]![1]))
	let j = 0
	return Array.from({ length: n + 1 }, (_, i) => {
		const pos = (i / n) * arc[arc.length - 1]!
		while (j < line.length - 2 && arc[j + 1]! < pos) j++
		const q = (pos - arc[j]!) / (arc[j + 1]! - arc[j]!)
		return [mix(line[j]![0], line[j + 1]![0], q), mix(line[j]![1], line[j + 1]![1], q)] as Point
	})
}

// The fish's four edges in its own 100 units, and the same edges crossing the screen before they fold
const LARGE = [
	chain(-220, 92, [-99, 122, -52, 91, 1, 86], [23, 84, 20, 57, 42, 39], [40, 36, 36.5, 35], [43, 24.7, 56, 26], [75, 15, 92, 26]),
	chain(-220, 151, [-49, 146, 0, 133, 18, 91], [23, 79, 25, 70.75, 34, 64], [42, 58, 69, 55, 81, 49], [94, 37, 92, 26]),
	chain(-220, -40, [-130, 32, -56, -36, 2, 28], [22, 50, 33, 60, 81, 49]),
	chain(-220, 9, [-125, 65, -58, 7, 2, 49], [14, 57, 19, 67.5, 29, 68], [49, 69, 69, 60, 81, 49]),
].map((s) => sample(s))
const CROSS = [
	chain(-150, 724, [635, 1090, 1207, -210, 2100, 140]),
	chain(-150, 985, [682, 1225, 1330, 18, 2100, 250]),
	chain(-150, 60, [550, -63, 1550, 1164, 2100, 760]),
	chain(-150, 290, [450, 110, 1470, 1390, 2100, 983]),
].map((s) => sample(s))

/** The colour [f] of the way from [start] to [end], both #rrggbb */
function between(start: string, end: string, f: number) {
	if (!f) return start
	if (f >= 1) return end
	const c = start.slice(1).match(/../g)!.map((u, i) => Math.round(mix(parseInt(u, 16), parseInt(end.slice(1 + i * 2, 3 + i * 2), 16), f)))
	return `rgb(${c.join(',')})`
}

/** Draws the start at motion time [t] seconds; the home opens from motion time [ready] on */
export type StartFrame = (t: number, ready: number) => void

export function confluenza(ctx: CanvasRenderingContext2D, home: CanvasImageSource): StartFrame {
	const colour = <G extends CanvasGradient>(g: G, colours: string[]) => {
		colours.forEach((v, i) => g.addColorStop(i / (colours.length - 1), v))
		return g
	}
	const linear = (x: number, y: number, u: number, v: number, ...colours: string[]) => colour(ctx.createLinearGradient(x, y, u, v), colours)
	const paint = (path: Path2D, fill: CanvasGradient | string) => { ctx.fillStyle = fill; ctx.fill(path) }

	return function frame(t, ready) {
		const o = Math.max(0, t - ready), r = curve((o - 0.105) / 0.745)
		const s = (t / 2.5) * TAU, swell = 0.5 - 0.5 * Math.cos(t * 3.9)
		const form = smooth((t - 0.58) / 0.96)
		// The fish's place, swinging and turning a little as it swims
		const zoom = 8.18 + 0.24 * Math.cos(s)
		const dx = 1150 + 35 * Math.sin(s * 0.64), dy = 510 + 25 * Math.cos(s)
		const angle = 0.03 * Math.cos(s * 0.94)
		const cs = Math.cos(angle) * zoom, sn = Math.sin(angle) * zoom
		const X = (x: number, y: number) => dx + (x - 50) * cs - (y - 50) * sn
		const Y = (x: number, y: number) => dy + (y - 50) * cs + (x - 50) * sn
		const ex = X(43, 58), ey = Y(43, 58)

		ctx.save()
		ctx.setTransform(1, 0, 0, 1, 0, 0)
		ctx.scale(ctx.canvas.width / 1920, ctx.canvas.height / 1080)
		ctx.fillStyle = 'black'
		ctx.fillRect(0, 0, 1920, 1080)
		if (o >= 0.85) { ctx.drawImage(home, 0, 0, 1920, 1080); ctx.restore(); return }
		ctx.save()
		ctx.globalAlpha = 1 - smooth((o - 0.04) / 0.52)

		function ribbon(i: number) {
			const path = new Path2D()
			const reach = smooth((t + 0.115 - (i ? 0.055 : 0)) / 0.85)
			const tip = 200 * reach
			for (let side = 0; side < 2; side++) {
				const k = i + side
				for (let j = 0; j <= Math.ceil(tip); j++) {
					const n = side ? Math.min(tip, Math.ceil(tip) - j) : Math.min(tip, j)
					const at = (line: Point[]): Point => {
						const lo = Math.floor(n), hi = Math.min(lo + 1, 200)
						return [mix(line[lo]![0], line[hi]![0], n - lo), mix(line[lo]![1], line[hi]![1], n - lo)]
					}
					const [x, y] = at(LARGE[k]!), [a, b] = at(CROSS[k]!)
					let px = mix(a, X(x, y), form), py = mix(b, Y(x, y), form)
					// The tip is pointed as it travels, and rounds off once the fish has formed
					const head = (1 - Math.sin(Math.min(1, (tip - n) / 32) * Math.PI * 0.5)) * (1 - smooth((t - 1.26) / 0.2))
					if (head > 0) {
						const [xt, yt] = at(LARGE[i + 1 - side]!), [ap, bp] = at(CROSS[i + 1 - side]!)
						px = mix(px, mix(ap, X(xt, yt), form), head * 0.5)
						py = mix(py, mix(bp, Y(xt, yt), form), head * 0.5)
					}
					if (i === 2) {
						const curl = smooth((n - 134) / 66) * Math.sin(Math.PI * form)
						py -= curl * 207
						px -= curl * 79
					}
					const roll = form * Math.sin(s * 1.25 + n * 0.025 + i * 0.5) * 65 * (1 - smooth(n / 150)) + (1 - form) * Math.sin(s + n * 0.026 + i) * 68
					path.lineTo(px, py + roll)
				}
			}
			path.closePath()
			return path
		}

		const a = ribbon(0), b = ribbon(2)
		const x = mix(910, ex, form), y = mix(535, ey, form)
		const glow = (cx: number, cy: number, radius: number, intensity: number) => {
			ctx.fillStyle = colour(ctx.createRadialGradient(cx, cy, 0, cx, cy, radius), [`rgba(255,173,68,${intensity})`, `rgba(255,88,16,${0.34 * intensity})`, 'rgba(255,65,21,0)'])
			ctx.fillRect(cx - radius, cy - radius, 2 * radius, 2 * radius)
		}
		const pulse = smooth((t - 0.26) / 0.32)
		glow(x, y, mix(530, 750, form), pulse * (0.16 + 0.1 * swell + 0.24 * Math.exp(-((t - 0.47) ** 2) / 0.024)))
		ctx.save()
		const to = (x0: number, y0: number, u: number, v: number): Point => [mix(x0, X(u, v), form), mix(y0, Y(u, v), form)]
		const beam = (start: Point, end: Point, tones: string[]) => {
			const g = ctx.createLinearGradient(start[0], start[1], end[0], end[1])
			g.addColorStop(0, tones[0]!)
			g.addColorStop(mix(0.5, 1 / 3, form), tones[1]!)
			g.addColorStop(mix(1, 2 / 3, form), tones[2]!)
			if (form > 0) g.addColorStop(1, between(tones[2]!, tones[3]!, form))
			return g
		}
		paint(a, beam(to(1690, 24, 76, 15), to(140, 979, -128, 148), ['#ffdf8a', '#ffab36', '#ff6229', '#96123c']))
		paint(b, beam(to(1710, 900, 74, 63), to(170, 150, -130, 5), ['#ff5e7d', '#ef305f', '#ab135d', '#470f41']))
		// Where they overlap: the belly's light, its glow, and the flash as they meet
		ctx.save()
		ctx.clip(a)
		ctx.clip(b)
		ctx.fillStyle = linear(x + 120, y - 55, x - 140, y + 65, '#fffde4', '#ffcb63')
		ctx.fillRect(0, 0, 1920, 1080)
		glow(x, y, 260, 0.4 * swell)
		ctx.fillStyle = `rgba(255,255,255,${0.82 * Math.exp(-((t - 0.48) ** 2) / 0.03)})`
		ctx.fillRect(0, 0, 1920, 1080)
		ctx.restore()
		const eye = smooth((t - 1.245) / 0.26)
		if (eye > 0) {
			ctx.fillStyle = '#000'
			ctx.beginPath()
			ctx.arc(X(74, 32), Y(74, 32), 5.75 * zoom * eye, 0, TAU)
			ctx.fill()
		}
		ctx.restore()
		ctx.restore()
		// The home, through a cookie that grows from the belly with a warm rim
		if (o > 0) {
			const cookie = (rad: number) => {
				const path = new Path2D()
				COOKIE.forEach((q, i) => {
					const an = (i * TAU) / COOKIE.length + 0.46 * r, px = ex + rad * q * Math.cos(an), py = ey + rad * q * Math.sin(an)
					if (i) path.lineTo(px, py)
					else path.moveTo(px, py)
				})
				path.closePath()
				return path
			}
			const radius = 1660 * r, ring = 33 * smooth(o / 0.105) * (1 - r) + 65 * Math.sin(Math.PI * r)
			paint(cookie(radius + ring), linear(ex, ey - radius - 55, ex, ey + radius + 55, '#fff0c8', '#ffd27a', '#ffad45'))
			if (radius > 0) {
				ctx.clip(cookie(radius))
				ctx.drawImage(home, 0, 0, 1920, 1080)
			}
		}
		ctx.restore()
	}
}

// The launcher's timing (design/marea/preview.html) with a home that is ready at once: the beams come in at motion
// time 0.23 s, the fish forms over 850 ms, then the home opens through it over 650 ms
const INTRO = 850
const OPEN = 650
export const START_MS = INTRO + OPEN

/** The frame at [ms] milliseconds into the start, as the launcher times it */
export function startAt(frame: StartFrame, ms: number) {
	const q = Math.min(1, ms / INTRO)
	const motion = 0.23 + 1.31 * q + 0.46 * q * q * (1 - q) + Math.max(0, ms - INTRO) / 1000
	const opening = (Math.max(0, ms - INTRO) / OPEN) * 0.85
	frame(motion, motion - opening)
}
