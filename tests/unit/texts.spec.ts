import 'fake-indexeddb/auto'
import {beforeEach, describe, expect, test, vi} from 'vitest'
import {computeContentHash, DATASET_FILE_PATHS, sha256Hex, type DatasetManifest} from 'breviarium'
import {createIndexedDbBlobStore, type BlobStore} from '../../src/modules/texts/blobStore'
import {loadInstalledDataset, type Bundled} from '../../src/modules/texts/installed'
import type {StateStore, TextsState} from '../../src/modules/texts/stateStore'
import {checkForUpdate, type UpdaterDeps} from '../../src/modules/texts/updater'
import {manualCheckWaitMs} from '../../src/modules/texts/config'

const SCHEMA = 1
const enc = new TextEncoder()

/** Minimal valid content for a dataset path: day objects for completorium, arrays for the rest. */
const contentOf = (path: string, tag: string): string =>
    path.startsWith('es/completorium/') ? JSON.stringify({tag, path}) : JSON.stringify([{id: 1, val: tag, path}])

interface Release {
    manifest: DatasetManifest
    /** sha256 -> bytes, as the server would serve them */
    served: Map<string, Uint8Array>
}

/** Builds a release where `changed` paths carry `tag` content and the rest is "base". */
async function release(version: string, tag: string, changed: string[] = [...DATASET_FILE_PATHS]): Promise<Release> {
    const served = new Map<string, Uint8Array>()
    const files = await Promise.all(DATASET_FILE_PATHS.map(async path => {
        const bytes = enc.encode(contentOf(path, changed.includes(path) ? tag : 'base'))
        const sha256 = await sha256Hex(bytes)
        served.set(sha256, bytes)
        return {path, sha256, size: bytes.length}
    }))
    const manifest: DatasetManifest = {
        schema: SCHEMA, version, publishedAt: '2026-01-01T00:00:00.000Z', files,
        contentHash: await computeContentHash(files),
    }
    return {manifest, served}
}

const memoryBlobs = (): BlobStore & { map: Map<string, string> } => {
    const map = new Map<string, string>()
    return {
        map,
        get: async k => map.get(k),
        has: async k => map.has(k),
        put: async (k, v) => void map.set(k, v),
        delete: async k => void map.delete(k),
        keys: async () => [...map.keys()],
    }
}

const memoryState = (initial: TextsState = {}): StateStore & { current: TextsState } => {
    const s = {
        current: initial,
        read: async () => s.current,
        write: async (state: TextsState) => void (s.current = structuredClone(state)),
    }
    return s
}

/** Fake server: serves `remote` at <base>/v1/..., counting file requests. */
const server = (remote: Release, opts: { corrupt?: (sha: string) => boolean, down?: boolean } = {}) => {
    const requests: string[] = []
    const fetchFn = vi.fn(async (input: any) => {
        const url = String(input)
        requests.push(url)
        if (opts.down) return new Response('nope', {status: 503})
        if (url === 'https://t.test/v1/manifest.json') return new Response(JSON.stringify(remote.manifest))
        const sha = url.match(/\/files\/([0-9a-f]{64})\.json$/)?.[1]
        const bytes = sha && remote.served.get(sha)
        if (!bytes) return new Response('missing', {status: 404})
        if (opts.corrupt?.(sha)) {
            const tampered = bytes.slice()
            tampered[tampered.length - 2] ^= 1 // same size, different content
            return new Response(tampered)
        }
        return new Response(bytes)
    })
    return {fetchFn: fetchFn as unknown as typeof fetch, requests}
}

const bundledFrom = (r: Release, version: string): Bundled => ({
    info: {
        version,
        contentHash: r.manifest.contentHash,
        files: Object.fromEntries(r.manifest.files.map(f => [f.path, f.sha256])),
    },
    loadFile: async path => JSON.parse(new TextDecoder().decode(r.served.get(r.manifest.files.find(f => f.path === path)!.sha256))),
})

const CHANGED = ['es/commons/himnos.json', 'all_laudes.json']

describe('checkForUpdate', () => {
    let bundledRelease: Release, newRelease: Release
    let store: ReturnType<typeof memoryBlobs>, state: ReturnType<typeof memoryState>
    let bundled: Bundled
    const deps = (fetchFn: typeof fetch, extra: Partial<UpdaterDeps> = {}): UpdaterDeps => ({
        baseUrl: 'https://t.test', fetch: fetchFn, store, state, bundled, schema: SCHEMA,
        now: () => 1000, retries: 1, retryDelayMs: 0, ...extra,
    })

    beforeEach(async () => {
        bundledRelease = await release('3.2.0', 'base', [])
        newRelease = await release('3.2.5', 'new', CHANGED)
        bundled = bundledFrom(bundledRelease, '3.2.0')
        store = memoryBlobs()
        state = memoryState()
    })

    test('downloads only the files that differ from the bundle, then activates', async () => {
        const {fetchFn, requests} = server(newRelease)
        const result = await checkForUpdate(deps(fetchFn))

        expect(result.status).toBe('updated')
        const files = requests.filter(u => u.includes('/files/'))
        expect(files).toHaveLength(CHANGED.length)
        expect(state.current.active?.version).toBe('3.2.5')
        expect(state.current.lastCheckAt).toBe(1000)
        expect(store.map.size).toBe(CHANGED.length)
        if (result.status === 'updated') {
            expect(result.dataset.commons.himnos[0]).toMatchObject({val: 'new'})
            expect(result.dataset.commons.salmos_textos[0]).toMatchObject({val: 'base'}) // came from the bundle
        }
    })

    test('a tampered file rolls everything back and leaves the installed texts untouched', async () => {
        const before: TextsState = {lastCheckAt: 5}
        state.current = before
        const {fetchFn} = server(newRelease, {corrupt: sha => sha === newRelease.manifest.files.find(f => f.path === CHANGED[1])!.sha256})
        const result = await checkForUpdate(deps(fetchFn))

        expect(result).toMatchObject({status: 'failed'})
        expect((result as any).error).toMatch(/sha256 mismatch/)
        expect(state.current).toEqual(before) // nothing activated
    })

    test('server down: fails without touching the state', async () => {
        const {fetchFn} = server(newRelease, {down: true})
        expect(await checkForUpdate(deps(fetchFn))).toMatchObject({status: 'failed'})
        expect(state.current).toEqual({})
    })

    test('a file that is not valid dataset content is not activated even if its hash matches', async () => {
        // The server really serves this (valid hash) but it is not a JSON array.
        const bad = enc.encode('{"not":"an array"}')
        const badSha = await sha256Hex(bad)
        const entry = newRelease.manifest.files.find(f => f.path === 'es/commons/himnos.json')!
        newRelease.served.delete(entry.sha256)
        newRelease.served.set(badSha, bad)
        entry.sha256 = badSha
        entry.size = bad.length
        newRelease.manifest.contentHash = await computeContentHash(newRelease.manifest.files)

        const result = await checkForUpdate(deps(server(newRelease).fetchFn))
        expect(result).toMatchObject({status: 'failed'})
        expect((result as any).error).toMatch(/es\/commons\/himnos\.json/)
        expect(state.current.active).toBeUndefined()
    })

    test('a failing smoke test blocks the activation', async () => {
        const result = await checkForUpdate(deps(server(newRelease).fetchFn, {smokeTest: async () => { throw new Error('boom') }}))
        expect(result).toEqual({status: 'failed', error: 'boom'})
        expect(state.current.active).toBeUndefined()
    })

    test('a retry reuses what the failed attempt already downloaded', async () => {
        // concurrency 1 downloads in manifest order: all_laudes.json is stored, then himnos.json is tampered with
        const failing = server(newRelease, {corrupt: sha => sha === newRelease.manifest.files.find(f => f.path === 'es/commons/himnos.json')!.sha256})
        await checkForUpdate(deps(failing.fetchFn, {concurrency: 1}))
        expect(store.map.size).toBe(1)
        const retry = server(newRelease)
        const result = await checkForUpdate(deps(retry.fetchFn))
        expect(result.status).toBe('updated')
        expect(retry.requests.filter(u => u.includes('/files/'))).toHaveLength(1)
    })

    test('does nothing when the server has the same or older texts', async () => {
        const same = server(bundledRelease)
        expect(await checkForUpdate(deps(same.fetchFn))).toEqual({status: 'up-to-date'})
        expect(same.requests.filter(u => u.includes('/files/'))).toHaveLength(0)

        const older = await release('3.1.0', 'old', CHANGED)
        expect(await checkForUpdate(deps(server(older).fetchFn))).toEqual({status: 'up-to-date'})
        expect(state.current.active).toBeUndefined()
    })

    test('compares versions numerically: 3.2.10 is newer than 3.2.9', async () => {
        const result = await checkForUpdate(deps(server(await release('3.2.10', 'new', CHANGED)).fetchFn, {bundled: bundledFrom(bundledRelease, '3.2.9')}))
        expect(result.status).toBe('updated')
    })

    test('updating again keeps the previous version and cleans unreferenced files', async () => {
        await checkForUpdate(deps(server(newRelease).fetchFn))
        const newer = await release('3.2.9', 'newer', ['all_nona.json'])
        const result = await checkForUpdate(deps(server(newer).fetchFn))

        expect(result.status).toBe('updated')
        expect(state.current.active?.version).toBe('3.2.9')
        expect(state.current.previous?.version).toBe('3.2.5')
        // v300 is v200's himnos/laudes? no: 'newer' only changes nona, so himnos/laudes went back to base content
        const referenced = new Set([...state.current.active!.files, ...state.current.previous!.files].map(f => f.sha256))
        expect([...store.map.keys()].every(k => referenced.has(k))).toBe(true)
    })

    test('rejects an invalid manifest', async () => {
        const fetchFn = vi.fn(async () => new Response(JSON.stringify({schema: 1}))) as unknown as typeof fetch
        expect(await checkForUpdate(deps(fetchFn))).toMatchObject({status: 'failed'})
    })
})

describe('loadInstalledDataset', () => {
    let bundled: Bundled, installedRelease: Release
    let store: ReturnType<typeof memoryBlobs>
    const load = (state: StateStore) => loadInstalledDataset({state, store, bundled, schema: SCHEMA})

    beforeEach(async () => {
        const base = await release('3.2.0', 'base', [])
        bundled = bundledFrom(base, '3.2.0')
        installedRelease = await release('3.2.5', 'new', CHANGED)
        store = memoryBlobs()
        for (const f of installedRelease.manifest.files) {
            if (bundled.info.files[f.path] !== f.sha256) store.map.set(f.sha256, new TextDecoder().decode(installedRelease.served.get(f.sha256)))
        }
    })

    test('uses the downloaded texts when they are newer than the bundle', async () => {
        const result = await load(memoryState({active: installedRelease.manifest}))
        expect(result?.manifest.version).toBe('3.2.5')
        expect(result?.dataset.commons.himnos[0]).toMatchObject({val: 'new'})
    })

    test('ignores downloads that are not newer than the bundle (after an app update) and clears them', async () => {
        bundled = bundledFrom(await release('3.2.0', 'base', []), '3.9.0')
        const state = memoryState({active: installedRelease.manifest})
        expect(await load(state)).toBeUndefined()
        expect(state.current.active).toBeUndefined()
    })

    test('falls back to the previous version when the active one cannot be read', async () => {
        const previous = await release('3.2.3', 'mid', ['all_nona.json'])
        for (const f of previous.manifest.files) {
            if (bundled.info.files[f.path] !== f.sha256) store.map.set(f.sha256, new TextDecoder().decode(previous.served.get(f.sha256)))
        }
        const himnos = installedRelease.manifest.files.find(f => f.path === 'es/commons/himnos.json')!
        store.map.delete(himnos.sha256) // active v200 lost a file

        const state = memoryState({active: installedRelease.manifest, previous: previous.manifest})
        const result = await load(state)
        expect(result?.manifest.version).toBe('3.2.3')
        expect(state.current.active?.version).toBe('3.2.3')
    })

    test('uses the bundled texts and clears the state when nothing can be read', async () => {
        store.map.clear()
        const state = memoryState({active: installedRelease.manifest})
        expect(await load(state)).toBeUndefined()
        expect(state.current.active).toBeUndefined()
    })
})

describe('IndexedDB blob store', () => {
    test('stores, reads, lists and deletes values', async () => {
        const store = createIndexedDbBlobStore()
        expect(await store.has('a')).toBe(false)
        expect(await store.get('a')).toBeUndefined()
        await store.put('a', '[1]')
        await store.put('b', '[2]')
        expect(await store.get('a')).toBe('[1]')
        expect(await store.has('a')).toBe(true)
        expect((await store.keys()).sort()).toEqual(['a', 'b'])
        await store.delete('a')
        expect(await store.has('a')).toBe(false)
        expect(await store.keys()).toEqual(['b'])
    })
})

describe('manualCheckWaitMs', () => {
    test('free to check when nothing was checked yet, or 5 minutes have passed', () => {
        expect(manualCheckWaitMs(undefined, 1_000)).toBe(0)
        expect(manualCheckWaitMs(1_000, 1_000 + 5 * 60_000)).toBe(0)
    })
    test('waits the remaining time after a recent check', () => {
        expect(manualCheckWaitMs(1_000, 1_000 + 60_000)).toBe(4 * 60_000)
    })
})
