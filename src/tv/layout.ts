// Where things are on the launcher's home, on its own 1920 × 1080 screen: tv/stage.ts draws the dock from these numbers
// and the page lays its buttons and the apps' numbers over it, as shares of the screen, so they fit it at any size.
import type { TvAppId } from '../data/projects'

/** The apps on the dock, from the left. The launcher itself is the home, and the pack is its icons */
export const DOCK_APPS = ['xtra', 'cathode', 'pack'] as const satisfies readonly TvAppId[]
export type DockId = (typeof DOCK_APPS)[number]

const SCREEN = { width: 1920, height: 1080 }
/** A tile is a circle's worth of space; the one in focus grows into a pill */
export const DOCK = { left: 96, top: 852, size: 132, grow: 100, gap: 16 }

export type Box = { left: string; top: string; width?: string; height?: string }
/** A length as a part of the screen's */
export const share = (v: number, of: number) => `${(v / of) * 100}%`

/** Where a tile starts while `focus` is the pill, which pushes the ones after it */
function tileLeft(app: DockId, focus: DockId): number {
	const place = DOCK_APPS.indexOf(app)
	return DOCK.left + place * (DOCK.size + DOCK.gap) + (place > DOCK_APPS.indexOf(focus) ? DOCK.grow : 0)
}

/** Each tile's box while `focus` is the pill */
export const dockTiles = (focus: DockId) => Object.fromEntries(DOCK_APPS.map((app) => [app, {
	left: share(tileLeft(app, focus), SCREEN.width), top: share(DOCK.top, SCREEN.height),
	width: share(DOCK.size + (app === focus ? DOCK.grow : 0), SCREEN.width), height: share(DOCK.size, SCREEN.height),
}])) as Record<DockId, Box>

/** The middle of an app's pill, where BACK shrinks its screen to */
export function tileCentre(app: DockId): string {
	const x = tileLeft(app, app) + (DOCK.size + DOCK.grow) / 2
	return `${share(x, SCREEN.width)} ${share(DOCK.top + DOCK.size / 2, SCREEN.height)}`
}

// The numbers pinned to the home as margin notes, measured on the mockup's 864 × 486 screen: the launcher's under the
// clock, the focused app's above its pill, the others' under their tiles
const NOTES = { width: 864, height: 486 }
const at = (x: number, y: number): Box => ({ left: share(x, NOTES.width), top: share(y, NOTES.height) })

export const LAUNCHER_NOTE = at(52, 88)
/** An app's number while `focus` is the pill: from the pill's left edge, or this far left of its tile's middle */
const NOTE_OFFSET = 18.5
export function dockNote(app: DockId, focus: DockId): Box {
	const x = (tileLeft(app, focus) / SCREEN.width) * NOTES.width
	const middle = (DOCK.size / 2 / SCREEN.width) * NOTES.width
	return app === focus ? at(x, 356) : at(x + middle - NOTE_OFFSET, 452)
}
