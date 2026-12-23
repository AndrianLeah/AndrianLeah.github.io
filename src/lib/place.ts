// The place you are at when the language changes. The two languages' texts have different lengths, so what is kept is a
// line of a section and where it stands on the screen, not a distance from the top of the page.

export interface Place {
	/** How far through its section the line is, from 0 to 1 */
	through: number
	/** Where the line stands, in px from the top of the window */
	y: number
}

/** The line of a section to keep, from the section's box: the one at the top bar's foot or, while the section starts
    below it, the section's first */
export const placeIn = ({ top, height }: { top: number; height: number }, foot: number): Place => (
	top >= foot ? { through: 0, y: top } : { through: Math.min(1, (foot - top) / height), y: foot }
)
