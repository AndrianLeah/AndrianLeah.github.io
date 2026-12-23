// Stars and latest release of my repositories. The page starts from src/data/github.json, refreshed at every build and
// once a day (scripts/github-data.mjs), then asks GitHub's API for the current numbers, kept for an hour in the browser:
// one request a repository and one more for its release, well inside the 60 an hour GitHub allows a visitor. What GitHub
// refuses stays the build's, and is asked again after ten minutes instead of at every page.
import { reactive } from 'vue'
import build from '../data/github.json'
import { OWNER, type RepoId } from '../data/projects'
import { isRecord, readStored, STORAGE, writeStored } from '../lib/storage'

export interface RepoInfo { stars: number; version?: string }
type Repos = Record<RepoId, RepoInfo>

const MINUTE = 60 * 1000
/** How long the numbers are kept: all of them answered, or some refused */
const KEEP = { whole: 60 * MINUTE, partial: 10 * MINUTE }
const BUILD: Repos = build.repos
const REPOS = Object.keys(BUILD) as RepoId[]

export const live = reactive(Object.fromEntries(REPOS.map((repo) => [repo, { ...BUILD[repo] }])) as Repos)

const isRepoInfo = (value: unknown): value is RepoInfo => isRecord(value) && typeof value.stars === 'number' && (value.version === undefined || typeof value.version === 'string')

/** The numbers kept by an earlier visit, while they last */
function fresh(now: number): Repos | null {
	const kept = readStored(STORAGE.github)
	if (!isRecord(kept) || typeof kept.until !== 'number' || now >= kept.until || kept.until - now > KEEP.whole) return null
	const { data } = kept
	return isRecord(data) && REPOS.every((repo) => isRepoInfo(data[repo])) ? (data as Repos) : null
}

async function api(path: string): Promise<Record<string, unknown> | null> {
	const response = await fetch(`https://api.github.com/repos/${OWNER}/${path}`, { headers: { Accept: 'application/vnd.github+json' } })
	const body: unknown = response.ok ? await response.json() : null
	return isRecord(body) ? body : null
}

/** What GitHub said about a repository, null for what it refused */
async function ask(repo: RepoId): Promise<{ stars: number | null; version: string | null }> {
	const [info, release] = await Promise.all([
		api(repo).catch(() => null),
		'version' in BUILD[repo] ? api(`${repo}/releases/latest`).catch(() => null) : null,
	])
	return {
		stars: typeof info?.stargazers_count === 'number' ? info.stargazers_count : null,
		version: typeof release?.tag_name === 'string' ? release.tag_name : null,
	}
}

export async function loadLive(): Promise<void> {
	const kept = fresh(Date.now())
	if (kept) {
		Object.assign(live, kept)
		return
	}
	const answers = await Promise.all(REPOS.map(ask))
	let whole = true
	REPOS.forEach((repo, i) => {
		const { stars, version } = answers[i]!
		if (stars !== null) live[repo].stars = stars
		if (version !== null) live[repo].version = version
		if (stars === null || ('version' in BUILD[repo] && version === null)) whole = false
	})
	writeStored(STORAGE.github, { until: Date.now() + (whole ? KEEP.whole : KEEP.partial), data: live })
}
