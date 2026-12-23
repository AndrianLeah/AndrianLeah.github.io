import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import build from '../../src/data/github.json'

const MINUTE = 60_000
type Answer = { stars: number; tag: string } | 'refused' | 'offline'
let answer: Answer
let calls = 0
const respond = (url: string) => {
	calls++
	if (answer === 'offline') return Promise.reject(new TypeError('offline'))
	if (answer === 'refused') return Promise.resolve(new Response('{"message":"rate limit"}', { status: 403 }))
	return Promise.resolve(Response.json(url.endsWith('/releases/latest') ? { tag_name: answer.tag } : { stargazers_count: answer.stars }))
}
/** A visit: the module starts anew, the browser keeps its storage */
const visit = async () => {
	vi.resetModules()
	const { live, loadLive } = await import('../../src/composables/github')
	calls = 0
	await loadLive()
	return { live, calls }
}

beforeEach(() => {
	vi.useFakeTimers({ now: new Date('2026-12-23T10:00:00Z') })
	vi.stubGlobal('fetch', vi.fn(respond))
	localStorage.clear()
})
afterEach(() => { vi.useRealTimers() })

const versioned = Object.values(build.repos).filter((repo) => 'version' in repo).length
const requests = Object.keys(build.repos).length + versioned

describe('the numbers from GitHub', () => {
	it('replace the build\'s, one request a repository and one a release', async () => {
		answer = { stars: 42, tag: 'v9.9.9' }
		const { live, calls } = await visit()
		expect(calls).toBe(requests)
		expect(live['one-ai-memory'].stars).toBe(42)
		expect(Object.values(live).filter(({ version }) => version === 'v9.9.9')).toHaveLength(versioned)
	})
	it('are asked again after an hour, not before', async () => {
		answer = { stars: 42, tag: 'v9' }
		await visit()
		vi.advanceTimersByTime(59 * MINUTE)
		const kept = await visit()
		expect([kept.calls, kept.live['one-ai-memory'].stars]).toEqual([0, 42])
		vi.advanceTimersByTime(2 * MINUTE)
		expect((await visit()).calls).toBe(requests)
	})
	it.each(['refused', 'offline'] as const)('stay the build\'s when GitHub is %s, and wait ten minutes to ask again', async (kind) => {
		answer = kind
		const { live } = await visit()
		expect(live).toEqual(build.repos)
		vi.advanceTimersByTime(9 * MINUTE)
		expect((await visit()).calls).toBe(0)
		vi.advanceTimersByTime(2 * MINUTE)
		expect((await visit()).calls).toBe(requests)
	})
	/** What a visit saved half an hour ago, but for one repository */
	const kept = (one: unknown) => JSON.stringify({ until: Date.now() + 30 * MINUTE, data: { ...build.repos, 'one-ai-memory': one } })
	it('are read back from a good entry', async () => {
		localStorage.setItem('al-github', kept({ stars: 7, version: 'v7' }))
		expect(await visit()).toMatchObject({ calls: 0, live: { 'one-ai-memory': { stars: 7 } } })
	})
	it.each([['broken JSON', () => '{broken'], ['a list', () => '[]'], ['no repositories', () => '{"until":9e15,"data":{}}'], ['stars that are no number', () => kept({ stars: 'x' })]])('ignore %s in storage', async (_, text) => {
		localStorage.setItem('al-github', text())
		answer = { stars: 1, tag: 'v1' }
		expect((await visit()).calls).toBe(requests)
	})
})
