// Stars and latest release of my repositories. The page starts from src/data/github.json, refreshed at
// every build and once a day (scripts/github-data.mjs), then asks GitHub's API for the current numbers,
// kept for six hours in the browser. If GitHub refuses (60 requests an hour per visitor), the build's
// values stay.

import { reactive } from 'vue'
import { OWNER } from '../data/content'
import build from '../data/github.json'

export interface RepoInfo { stars: number; version?: string }

const KEY = 'al-github'
const TTL = 6 * 60 * 60 * 1000

export const live = reactive<Record<string, RepoInfo>>({ ...build.repos })

async function fetchRepo(repo: string, withRelease: boolean): Promise<RepoInfo | null> {
	const headers = { Accept: 'application/vnd.github+json' }
	const [info, release] = await Promise.all([
		fetch(`https://api.github.com/repos/${OWNER}/${repo}`, { headers }),
		withRelease ? fetch(`https://api.github.com/repos/${OWNER}/${repo}/releases/latest`, { headers }) : null,
	])
	if (!info.ok) return null
	const stars = (await info.json()).stargazers_count as number
	if (!withRelease) return { stars }
	return { stars, version: release?.ok ? ((await release.json()).tag_name as string) : live[repo]?.version }
}

export async function loadLive() {
	try {
		const cached = JSON.parse(localStorage.getItem(KEY) ?? 'null')
		if (cached && Date.now() - cached.at < TTL) {
			Object.assign(live, cached.data)
			return
		}
	} catch { /* a broken cache is refetched */ }
	const repos = Object.entries(build.repos) as [string, RepoInfo][]
	const results = await Promise.allSettled(repos.map(([repo, entry]) => fetchRepo(repo, 'version' in entry)))
	const data: Record<string, RepoInfo> = {}
	results.forEach((r, i) => { if (r.status === 'fulfilled' && r.value) data[repos[i][0]] = r.value })
	Object.assign(live, data)
	if (Object.keys(data).length === repos.length) localStorage.setItem(KEY, JSON.stringify({ at: Date.now(), data }))
}

/** v0.4.4 → "0.4": the edition printed on a cover */
export function edition(version = '') {
	const m = /^v?(\d+)\.(\d+)/.exec(version)
	return m ? `${m[1]}.${m[2]}` : ''
}
