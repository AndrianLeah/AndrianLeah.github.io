// Xtra TV's opening, as the app draws it (xtra-tv, core/designsystem/Opening.kt): first the window Android shows at
// once, the mark's two beams of light full screen with the name; then, over 900 ms, the room lights up on the app
// below while each beam swings aside around its source outside the screen and goes out. Change the two together.

/** `xtra.motion.opening`: the opening's 900 ms linear tween */
export const LEAVE_MS = 900

// The lights' pictures reach 320 units past every edge of the 1920 × 1080 screen, and each beam comes from one point
// there (design/opening/light.py)
const W = 1920, H = 1080, PAD = 320
type Point = [number, number]
const STEEP_SOURCE: Point = [146, -197]
const FLAT_SOURCE: Point = [2111, -317]
/** How far each beam has swung aside when it is gone, in degrees */
const STEEP_SWING = 48
const FLAT_SWING = -44

/** Where a light's picture sits on the screen, and the point it turns around, in its own box */
const box = (source?: Point) => ({
	left: `${(-PAD / W) * 100}%`,
	top: `${(-PAD / H) * 100}%`,
	width: `${((W + 2 * PAD) / W) * 100}%`,
	height: `${((H + 2 * PAD) / H) * 100}%`,
	transformOrigin: source ? `${((source[0] + PAD) / (W + 2 * PAD)) * 100}% ${((source[1] + PAD) / (H + 2 * PAD)) * 100}%` : undefined,
})
export const LIGHT_BOX = { steep: box(STEEP_SOURCE), flat: box(FLAT_SOURCE), cross: box() }

/** The name's place in the window (opening_window.xml: 302 × 58 dp at 500, 263 on a 960 × 540 dp screen) */
export const NAME_BOX = { left: `${(500 / 960) * 100}%`, top: `${(263 / 540) * 100}%`, width: `${(302 / 960) * 100}%` }

/** Compose's FastOutSlowInEasing, cubic-bezier(0.4, 0, 0.2, 1) */
function fastOutSlowIn(x: number) {
	const [x1, y1, x2, y2] = [0.4, 0, 0.2, 1]
	const bez = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3
	let lo = 0, hi = 1, t = x
	for (let i = 0; i < 24; i++) {
		t = (lo + hi) / 2
		if (bez(t, x1, x2) < x) lo = t
		else hi = t
	}
	return bez(t, y1, y2)
}

/** Every layer's look at [done], from 0 (the window) to 1 (gone) */
export function openingAt(done: number) {
	const swing = done * done * (2 - done)
	const light = 1 - done * done
	// Where they cross, and the name: gone before the beams have parted
	const first = Math.max(0, 1 - done * 3)
	return {
		// The room lights up first, so the beams are seen passing over the screen below
		room: 1 - fastOutSlowIn(Math.min(1, done * 1.5)),
		steep: { opacity: light, transform: `rotate(${STEEP_SWING * swing}deg)` },
		flat: { opacity: light, transform: `rotate(${FLAT_SWING * swing}deg)` },
		cross: first,
		name: first,
	}
}
