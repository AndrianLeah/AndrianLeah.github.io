// The display face leaves a blank before every letter, which at a title's size reads as a step in the margin. Each line is
// pulled left by its own, so its ink, and not its box, stands on the grid.

/** In em, by first letter; most capitals and digits leave about the same */
const BLANK: Readonly<Record<string, number>> = { A: 0.012, H: 0.044, T: 0.006 }

/** The blank before a line in the display face, in em */
export const blankBefore = (line: string): number => BLANK[line.charAt(0).toUpperCase()] ?? 0.031
