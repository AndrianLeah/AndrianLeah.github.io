import { defineConfig } from '@playwright/test'

/** Its own port for a second copy of the project tested at the same time: an answer on it is taken for this build */
const PORT = Number(process.env.PORT ?? 4179)

// Runs against the built site, as GitHub Pages serves it: `npm run build` first (`npm run check` does both).
// Locally it uses the Chrome you have; CI installs Playwright's own.
export default defineConfig({
	testDir: 'tests/e2e',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	workers: process.env.CI ? 2 : 4,
	reporter: process.env.CI ? 'github' : 'list',
	use: {
		baseURL: `http://localhost:${PORT}`,
		locale: 'en-US',
		viewport: { width: 1440, height: 900 },
		...(!process.env.CI && { channel: 'chrome' }),
	},
	webServer: { command: `npx vite preview --port ${PORT} --strictPort`, port: PORT, reuseExistingServer: !process.env.CI },
})
