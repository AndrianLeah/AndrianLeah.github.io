/// <reference types="vite/client" />
declare module '@fontsource/*'

interface WindowEventMap {
	/** The page of the other language has settled, still under the one you left: src/boot/place.js says so, once */
	arrive: CustomEvent<ViewTransition>
}
