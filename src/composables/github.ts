// Stars and latest release of my repositories, live from GitHub's API, kept for six hours in the browser.
// Until they arrive, and if GitHub refuses (60 requests an hour per visitor), the page shows the build-time values.

import { reactive } from 'vue'
import { OWNER } from '../data/content'

export interface RepoInfo { stars: number; version: string }

const KEY = 'al-github'
const TTL = 6 * 60 * 60 * 1000

export const live = reactive<Record<string, RepoInfo>>({})

async function fetchRepo(repo: string, withRelease: boolean): Promise<RepoInfo | null> {
	const headers = { Accept: 'application/vnd.github+json' }
	const [info, release] = await Promise.all([
		fetch(`https://api.github.com/repos/${OWNER}/${repo}`, { headers }),
		withRelease ? fetch(`https://api.github.com/repos/${OWNER}/${repo}/releases/latest`, { headers }) : null,
	])
	if (!info.ok) return null
	const stars = (await info.json()).stargazers_count as number
	const version = release?.ok ? ((await release.json()).tag_name as string) : ''
	return { stars, version }
}

/** `released`: the repositories that publish releases (the others only get their stars) */
export async function loadLive(repos: string[], released: string[]) {
	try {
		const cached = JSON.parse(localStorage.getItem(KEY) ?? 'null')
		if (cached && Date.now() - cached.at < TTL) {
			Object.assign(live, cached.data)
			return
		}
	} catch { /* a broken cache is refetched */ }
	const results = await Promise.allSettled(repos.map((r) => fetchRepo(r, released.includes(r))))
	const data: Record<string, RepoInfo> = {}
	results.forEach((r, i) => { if (r.status === 'fulfilled' && r.value) data[repos[i]] = r.value })
	Object.assign(live, data)
	if (Object.keys(data).length === repos.length) localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data }))
}

/** v0.4.4 → "0.4": the edition printed on a cover */
export function edition(version: string) {
	const m = /^v?(\d+)\.(\d+)/.exec(version)
	return m ? `${m[1]}.${m[2]}` : ''
}
