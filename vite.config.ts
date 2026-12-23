import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { pageHead, preloadFonts } from './build/page-head.ts'

const page = (path: string) => fileURLToPath(new URL(path, import.meta.url))

// User site (andrianleah.github.io): served at the root, so the base stays '/'.
// Two pages, one app: / in English and /it/ in Italian; the app reads the language from <html lang>.
export default defineConfig(({ isSsrBuild }) => ({
	plugins: [vue(), pageHead(), preloadFonts()],
	build: {
		target: 'es2022',
		assetsInlineLimit: 0,
		...(!isSsrBuild && { rollupOptions: { input: { en: page('./index.html'), it: page('./it/index.html') } } }),
	},
}))
