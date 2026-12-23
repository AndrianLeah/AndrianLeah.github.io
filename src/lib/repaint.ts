// The page changing as a whole crosses the grid column by column: a new accent spreads sideways and a new theme falls
// like light, both from the control that was pressed; the other language opens from the first column or from the last.
// The columns are cut out of the new page as one outline, so the browser moves a single layer.

/** One column takes this long, and the next one sets off this much later, in ms */
const COLUMN = 260
const STAGGER = 26
/** Steps the outline is worked out at; the browser goes from one to the next */
const STEPS = 28

/** Fast off the mark, then settles */
const ease = (t: number) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3

/** How each column opens: `aside` away from the one pressed, `down` from the top, `forward` from its left edge, `back`
    from its right one */
export type Way = 'aside' | 'down' | 'forward' | 'back'

export interface Repaint { frames: string[]; duration: number }

/** The outline at every step, for a page of this width: `lefts` are its columns' left edges and `from` the x it leaves from */
export function repaintFrames(width: number, lefts: readonly number[], from: number, way: Way): Repaint {
	// From edge to edge: the margins go with the first and the last column, each gutter with the column before it
	const edges = [0, ...lefts.slice(1), width]
	const start = Math.max(0, lefts.filter((left) => left <= from).length - 1)
	const columns = lefts.map((_, i) => ({
		left: edges[i]!, right: edges[i + 1]!, after: Math.abs(i - start) * STAGGER,
		// Sideways each grows away from the one pressed, which opens from its middle
		side: way === 'forward' ? 1 : way === 'back' ? -1 : Math.sign(i - start),
	}))
	const duration = COLUMN + Math.max(...columns.map(({ after }) => after))
	const frames = Array.from({ length: STEPS + 1 }, (_, step) => {
		const now = (step / STEPS) * duration
		const points = columns.flatMap(({ left, right, after, side }) => {
			const open = ease((now - after) / COLUMN)
			const wide = way === 'down' ? right - left : open * (right - left)
			const foot = way === 'down' ? `${(open * 100).toFixed(2)}%` : '100%'
			const l = side > 0 ? left : side < 0 ? right - wide : (left + right - wide) / 2
			return [`${l.toFixed(1)}px 0`, `${l.toFixed(1)}px ${foot}`, `${(l + wide).toFixed(1)}px ${foot}`, `${(l + wide).toFixed(1)}px 0`]
		})
		return `polygon(${points.join(', ')})`
	})
	return { frames, duration }
}
