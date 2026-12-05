import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// User site (andrianleah.github.io): served at the root, so the base stays '/'.
// Two pages, one app: / in English and /it/ in Italian; the app reads the language from <html lang>.
export default defineConfig({
	plugins: [vue()],
	build: {
		target: 'es2022',
		assetsInlineLimit: 0,
		rollupOptions: {
			input: {
				en: fileURLToPath(new URL('./index.html', import.meta.url)),
				it: fileURLToPath(new URL('./it/index.html', import.meta.url)),
			},
		},
	},
})
