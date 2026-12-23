// Which item a scrolling row is showing, from measures alone. The row snaps its items to its starting edge, which the
// last ones never reach: the row's end shows the last one.

export interface Scroll { left: number; width: number; content: number; padding: number }

/** Where the row scrolls to for a whole item, from `start` and `width` wide; undefined when it is all in view */
export function wholeItem({ start, width }: { start: number; width: number }, row: Scroll): number | undefined {
	return start >= row.left && start + width <= row.left + row.width ? undefined : start - row.padding
}

/** From where each item starts along the row */
export function shownItem(starts: readonly number[], row: Scroll): number {
	if (row.left >= row.content - row.width - 1) return Math.max(0, starts.length - 1)
	const edge = row.left + row.padding
	return starts.reduce((best, start, i) => (Math.abs(start - edge) < Math.abs((starts[best] ?? Infinity) - edge) ? i : best), 0)
}
