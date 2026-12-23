/** 3 → "03", as the page numbers its sections, projects and chapters */
export const pad2 = (n: number): string => String(n).padStart(2, '0')

/** The numbers a group of projects holds: "01–04", or the only one */
export const range = (numbers: readonly string[]): string => [...new Set([numbers[0], numbers.at(-1)])].join('–')

/** v0.4.4 → "0.4": the edition printed on a cover */
export function edition(version = ''): string {
	const m = /^v?(\d+)\.(\d+)/.exec(version)
	return m ? `${m[1]}.${m[2]}` : ''
}
