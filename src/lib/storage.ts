// The browser's storage, which may be blocked, full or hold anything: reading and writing never throw, so nothing on
// the page stops working without it.

/** The keys this page uses, all in one place; src/boot/*.js read all but the last before the app loads, and keep one of
    their own for the tab's session, 'al-drawn' (drawing.js) */
export const STORAGE = { params: 'al-params', lang: 'al-lang', place: 'al-place', github: 'al-github' } as const

/** Kept for good, or in this tab alone until it closes */
type Keep = 'localStorage' | 'sessionStorage'

/** What was saved under a key, as parsed JSON of any shape: check it before use. Null when there is nothing readable */
export function readStored(key: string): unknown {
	try {
		return JSON.parse(localStorage.getItem(key) ?? 'null')
	} catch {
		return null
	}
}

/** Saves a value as JSON; false when the browser refuses */
export function writeStored(key: string, value: unknown, keep?: Keep): boolean {
	return writeStoredText(key, JSON.stringify(value), keep)
}

/** Saves plain text, as the language is */
export function writeStoredText(key: string, value: string, keep: Keep = 'localStorage'): boolean {
	try {
		globalThis[keep].setItem(key, value)
		return true
	} catch {
		return false
	}
}

export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value)
