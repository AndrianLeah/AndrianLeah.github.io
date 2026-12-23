// One timed animation at a time: starting another, or stopping, ends the one before it. Frames stop in a hidden tab, so
// a timer finishes the run regardless, and `done` is called exactly once unless the run was stopped.

export interface Run {
	/** Calls `frame` with the milliseconds since the start, up to `duration`, then `done` */
	start(duration: number, frame: (ms: number) => void, done: () => void): void
	stop(): void
}

/** How long after its end a run is finished by the timer, when no frame came to do it */
const GRACE = 400

export function createRun(): Run {
	let raf = 0
	let timer: ReturnType<typeof setTimeout> | undefined
	const stop = () => {
		cancelAnimationFrame(raf)
		clearTimeout(timer)
	}
	return {
		start(duration, frame, done) {
			stop()
			const began = performance.now()
			const finish = () => {
				stop()
				done()
			}
			const step = (now: number) => {
				const ms = Math.min(duration, Math.max(0, now - began))
				frame(ms)
				if (ms < duration) raf = requestAnimationFrame(step)
				else finish()
			}
			raf = requestAnimationFrame(step)
			timer = setTimeout(finish, duration + GRACE)
		},
		stop,
	}
}
