// Cathode's opening, as the app draws it (cathode, app/…/Opening.kt): first the window Android shows at once, a point of
// light on black; then the point stretches into a line as wide as the screen, as a tube's does, and the line opens into
// the app: two black curtains part from the middle, each with its lit edge, which goes out on the way. Change the two
// together.
import { share } from './layout'

/** `motion.openingLine` and `motion.openingScreen`: the line reaches both sides, the screen is open */
export const LINE_MS = 185
export const OPEN_MS = 520

// The app's screen in dp. The point is 10 across, the light round it 64 (opening_point.xml)
const W = 960, H = 540
const X = W / 2, Y = H / 2

function smooth(value: number) {
	const t = Math.min(1, Math.max(0, value))
	return t * t * (3 - 2 * t)
}

/** How far the line has stretched, the curtains have parted and the light still shines, each from 0 to 1 */
export function frameAt(ms: number) {
	const stretch = smooth(ms / LINE_MS)
	const reveal = smooth((ms - LINE_MS) / (OPEN_MS - LINE_MS))
	return { stretch, reveal, light: 1 - smooth((reveal - 0.58) / 0.42) }
}

/** A box this far each way from the middle of an edge at [y] */
const around = (y: number, x: number, up: number) => ({ left: share(X - x, W), top: share(y - up, H), width: share(2 * x, W), height: share(2 * up, H) })

/** Everything's look at [ms]: what shows of the app's screen, and the lit edges over it, one until the line opens */
export function openingAt(ms: number) {
	const { stretch, reveal, light } = frameAt(ms)
	return {
		screen: { clipPath: `inset(${share(1 - reveal, 2)} 0)` },
		edges: (reveal > 0 ? [Y - Y * reveal, Y + Y * reveal] : [Y]).map((y) => ({
			glow: { ...around(y, 32 + X * 1.35 * stretch, 32 + 35 * reveal), opacity: 0.71 * light },
			line: { ...around(y, 5 + X * stretch, 5 - 3.7 * stretch), opacity: light },
		})),
	}
}
