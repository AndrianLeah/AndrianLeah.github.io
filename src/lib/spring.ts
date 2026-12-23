// A spring as a function of time: where it is, and how fast, so many seconds after it set off. One run of a known
// length can then play it (lib/run.ts), and a second one can set off from wherever the first had got to.

export interface Launch {
	from: number
	to: number
	/** Its speed as it sets off, a second */
	speed?: number
}

/** Settles in about half a second, with hardly any bounce */
const STIFFNESS = 170
const DRAG = 24
const DECAY = DRAG / 2
const TURN = Math.sqrt(STIFFNESS - DECAY ** 2)

/** After this long, in ms, what is left of the way is too small to see */
export const SPRING_MS = 640

export function springAt({ from, to, speed = 0 }: Launch, ms: number): { at: number; speed: number } {
	const t = ms / 1000
	const a = from - to
	const b = (speed + DECAY * a) / TURN
	const fade = Math.exp(-DECAY * t)
	const cos = Math.cos(TURN * t)
	const sin = Math.sin(TURN * t)
	return {
		at: to + fade * (a * cos + b * sin),
		speed: fade * ((b * TURN - DECAY * a) * cos - (a * TURN + DECAY * b) * sin),
	}
}
