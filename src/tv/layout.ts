// Where things are on the launcher's home, on its own 1920 × 1080 screen: tv/stage.ts draws the dock from these numbers
// and the page lays its buttons and the apps' numbers over it, as shares of the screen, so they fit it at any size.
import type { TvAppId } from '../data/projects'

/** The apps on the dock, from the left. The launcher itself is the home, and the pack is its icons */
export const DOCK_APPS = ['xtra', 'pack'] as const satisfies readonly TvAppId[]
export type DockId = (typeof DOCK_APPS)[number]

const SCREEN = { width: 1920, height: 1080 }
/** A tile is a circle's worth of space; the one in focus grows into a pill */
export const DOCK = { left: 96, top: 852, size: 132, grow: 100, gap: 16 }

export type Box = { left: string; top: string; width?: string; height?: string }
const share = (v: number, of: number) => `${(v / of) * 100}%`

/** Each tile's box while `focus` is the pill */
export function dockTiles(focus: DockId): Record<DockId, Box> {
	let x = DOCK.left
	return Object.fromEntries(DOCK_APPS.map((app) => {
		const width = DOCK.size + (app === focus ? DOCK.grow : 0)
		const box = { left: share(x, SCREEN.width), top: share(DOCK.top, SCREEN.height), width: share(width, SCREEN.width), height: share(DOCK.size, SCREEN.height) }
		x += width + DOCK.gap
		return [app, box]
	})) as Record<DockId, Box>
}

/** The middle of an app's pill, where BACK shrinks its screen to */
export function tileCentre(app: DockId): string {
	const x = DOCK.left + DOCK_APPS.indexOf(app) * (DOCK.size + DOCK.gap) + (DOCK.size + DOCK.grow) / 2
	return `${share(x, SCREEN.width)} ${share(DOCK.top + DOCK.size / 2, SCREEN.height)}`
}

// The numbers pinned to the home as margin notes, measured on the mockup's 864 × 486 screen: the launcher's under the
// clock, the focused app's above its pill, the others' under their tiles
const at = (x: number, y: number): Box => ({ left: share(x, 864), top: share(y, 486) })
const NOTE_X: Record<DockId, { focused: number; other: number }> = { xtra: { focused: 43, other: 50 }, pack: { focused: 110, other: 166 } }

export const LAUNCHER_NOTE = at(52, 88)
export const dockNote = (app: DockId, focused: boolean): Box => (focused ? at(NOTE_X[app].focused, 356) : at(NOTE_X[app].other, 452))
