import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vitest/config'

// Two groups: `unit` needs no page and runs in Node, `dom` runs in jsdom, which takes a second or two a file to start.
// What needs a real browser (layout, colours, the build itself) is in tests/e2e, run by Playwright.
export default defineConfig({
	plugins: [vue()],
	test: {
		restoreMocks: true,
		unstubGlobals: true,
		maxWorkers: 4,
		projects: [
			{ extends: true, test: { name: 'unit', include: ['tests/unit/*.test.ts'], environment: 'node' } },
			{ extends: true, test: { name: 'dom', include: ['tests/dom/*.test.ts'], environment: 'jsdom' } },
		],
		coverage: { include: ['src/**/*.{ts,vue}'], exclude: ['src/tv/stage-art.ts', 'src/env.d.ts'] },
	},
})
