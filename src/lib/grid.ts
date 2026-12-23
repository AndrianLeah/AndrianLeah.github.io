// The page's grid as the measuring tools read it: the hero's crosshair snaps to its columns, the redlines count them.

export interface Column { left: number; right: number }

/** A measurement's width in Label Strong, set apart by its tracking: about 7.5 px a character */
export const labelWidth = (text: string): number => text.length * 7.5

/** A column edge attracts the crosshair from this far, in px */
const REACH = 10

/** `x` on the nearest column edge, when one is within reach */
export function snap(x: number, columns: readonly Column[]): number {
	return columns.flatMap(({ left, right }) => [left, right]).find((edge) => Math.abs(edge - x) < REACH) ?? x
}

/** The number of the column `x` is in, from 1; the gutter after a column counts with it */
export function columnAt(x: number, columns: readonly Column[]): number {
	return Math.max(1, columns.filter(({ left }) => left <= x + 0.5).length)
}

/** The left edge of every column, in a window this wide */
export function columnLefts(width: number, { cols, gutter, margin, maxw }: { cols: number; gutter: number; margin: number; maxw: number }): number[] {
	const page = Math.min(width, maxw)
	const step = (page - 2 * margin + gutter) / cols
	return Array.from({ length: cols }, (_, i) => (width - page) / 2 + margin + i * step)
}

/** How wide this many columns are, from the first one's left edge to the last one's right */
export const span = (columns: number, { inner, cols, gutter }: { inner: number; cols: number; gutter: number }): number => ((inner + gutter) / cols) * columns - gutter

/** How many columns a width covers, at least one: `inner` is the grid's own width, without its margins */
export function columnsCovered(width: number, { inner, cols, gutter }: { inner: number; cols: number; gutter: number }): number {
	return Math.max(1, Math.round((width + gutter) / ((inner + gutter) / cols)))
}
