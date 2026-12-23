// Every media query the scripts ask, and the breakpoints the styles may use. CSS can't read these numbers, so
// tests/unit/styles.test.ts checks that no component invents another breakpoint.

/** The first width of each layout; below `phone` the smallest screens, below `tablet` a phone, below `desktop` the phone
    layout on a wider screen */
export const BREAKPOINTS = { phone: 360, tablet: 600, desktop: 1024, medium: 1200, wide: 1280 } as const

export const QUERY = {
	reducedMotion: '(prefers-reduced-motion: reduce)',
	dark: '(prefers-color-scheme: dark)',
	/** A mouse or a trackpad */
	finePointer: '(pointer: fine)',
	/** The phone layout, on phones and tablets */
	phone: `(max-width: ${BREAKPOINTS.desktop - 1}px)`,
	/** Where the hero draws its crosshair */
	crosshair: `(pointer: fine) and (min-width: ${BREAKPOINTS.desktop}px)`,
} as const

export const matches = (query: string): boolean => typeof matchMedia === 'function' && matchMedia(query).matches

/** Asked at every use, so a change in the system's settings counts at once */
export const reducedMotion = (): boolean => matches(QUERY.reducedMotion)

/** Calls back when the answer to a query changes; returns how to stop */
export function onMediaChange(query: string, callback: (matches: boolean) => void): () => void {
	if (typeof matchMedia !== 'function') return () => {}
	const list = matchMedia(query)
	const listener = (e: MediaQueryListEvent) => callback(e.matches)
	list.addEventListener('change', listener)
	return () => list.removeEventListener('change', listener)
}
