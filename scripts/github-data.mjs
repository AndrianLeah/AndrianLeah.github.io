// Refreshes src/data/github.json with the stars and latest release of every repository it lists,
// so the page opens with current numbers even before (or without) its own live request to GitHub.
//
// The file is the list: an entry with a "version" also gets its latest release. Runs before every
// build in .github/workflows/deploy.yml (which also rebuilds once a day). Locally: npm run data
// (set GITHUB_TOKEN to avoid the API's limit for anonymous requests). If GitHub can't be reached,
// the file keeps its previous values and the build goes on.

import { readFile, writeFile } from 'node:fs/promises'

const FILE = new URL('../src/data/github.json', import.meta.url)
const OWNER = 'AndrianLeah'

const headers = {
	Accept: 'application/vnd.github+json',
	'User-Agent': 'andrianleah.github.io',
	...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }),
}

/** @param {string} path */
async function api(path) {
	const response = await fetch(`https://api.github.com${path}`, { headers })
	if (!response.ok) throw new Error(`${path}: ${response.status}`)
	return response.json()
}

const data = JSON.parse(await readFile(FILE, 'utf8'))
let changed = false
for (const [repo, entry] of Object.entries(data.repos)) {
	try {
		const info = await api(`/repos/${OWNER}/${repo}`)
		const next = { ...entry, stars: info.stargazers_count }
		if ('version' in entry) next.version = (await api(`/repos/${OWNER}/${repo}/releases/latest`)).tag_name
		if (JSON.stringify(next) !== JSON.stringify(entry)) changed = true
		data.repos[repo] = next
		console.log(`${repo}: ★ ${next.stars}${next.version ? ` · ${next.version}` : ''}`)
	} catch (error) {
		console.warn(`${repo}: kept the previous values (${error instanceof Error ? error.message : error})`)
	}
}
if (changed) {
	data.updated = new Date().toISOString().slice(0, 10)
	await writeFile(FILE, JSON.stringify(data, null, '\t') + '\n')
}
