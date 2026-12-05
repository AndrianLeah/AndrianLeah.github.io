import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// User site (andrianleah.github.io): served at the root, so the base stays '/'.
export default defineConfig({
	plugins: [vue()],
	build: { target: 'es2022', assetsInlineLimit: 0 },
})
