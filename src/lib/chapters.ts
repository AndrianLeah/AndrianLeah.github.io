// One chapter taking another's place, worked out from where things were on screen and where they are now. All of it is
// a straight line from a start to an end, so what shares the block's clock keeps its edge at every moment of the way.

export interface Box { top: number; height: number }

/** The cuts that uncover a chapter from the side its block comes from: its top going down the list, its bottom going up.
    Backwards, they cover it from the other side */
export const uncover = (down: boolean): string[] => [down ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)', 'inset(0 0 0 0)']

/** How far from its new place each box sets off to come from its old one: 0 for what stays where it was, or never crosses
    a screen this tall */
export const strides = (before: readonly Box[], after: readonly Box[], screen: number): number[] => after.map((now, i) => {
	const was = before[i] ?? now
	const crosses = Math.min(was.top, now.top) < screen && Math.max(was.top + was.height, now.top + now.height) > 0
	return crosses && Math.abs(was.top - now.top) >= 1 ? was.top - now.top : 0
})

/** The block's way down the page, from the row it leaves to the one it marks, and the way of each row inside it: they
    follow the real ones, so a word changes colour exactly where the block's edge passes */
export function blockWay(before: readonly Box[], after: readonly Box[], from: number, to: number): { block: number[]; rows: number[][] } {
	const block = [before[from]!.top, after[to]!.top]
	return { block, rows: after.map((now, i) => [before[i]!.top - block[0]!, now.top - block[1]!]) }
}
