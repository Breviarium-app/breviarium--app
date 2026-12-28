import {beforeEach, describe, expect, test, vi} from 'vitest'
import {createPinia, setActivePinia} from 'pinia'

const storage = new Map<string, string>()
vi.mock('@capacitor/preferences', () => ({
    Preferences: {
        get: async ({key}: { key: string }) => ({value: storage.get(key) ?? null}),
        set: async ({key, value}: { key: string; value: string }) => void storage.set(key, value),
    },
}))

const session = {active: false}
vi.mock('../../src/modules/account/services/backendClient', () => ({hasSession: () => session.active}))

const merge = vi.fn()
vi.mock('../../src/modules/app/queries/prayerLogQueries', () => ({mergePrayerLog: (days: unknown) => merge(days)}))

import {usePrayerLogStore} from '../../src/modules/app/stores/prayerLogStore'

const day = new Date(2026, 11, 21)

beforeEach(() => {
    storage.clear()
    merge.mockReset()
    session.active = false
    setActivePinia(createPinia())
})

describe('prayer log store', () => {
    test('records once per prayer and day, and keeps it on the device', async () => {
        const store = usePrayerLogStore()
        await store.record('hour:laudes', day)
        await store.record('hour:laudes', day)
        await store.record('popular:rosary', day)
        expect(store.log).toEqual({'2026-12-21': ['hour:laudes', 'popular:rosary']})
        expect(JSON.parse(storage.get('prayerLog')!)).toEqual(store.log)
        expect(merge).not.toHaveBeenCalled()
    })

    test('does not overwrite days saved earlier', async () => {
        storage.set('prayerLog', JSON.stringify({'2026-12-20': ['bible:Genesis']}))
        const store = usePrayerLogStore()
        await store.record('hour:laudes', day)
        expect(Object.keys(store.log)).toEqual(['2026-12-20', '2026-12-21'])
    })

    test('sends each new prayer to the account when signed in', async () => {
        session.active = true
        merge.mockResolvedValue([])
        const store = usePrayerLogStore()
        await store.record('hour:laudes', day)
        expect(merge).toHaveBeenCalledWith([{day: '2026-12-21', prayers: ['hour:laudes']}])
    })

    test('a failing sync keeps the prayer locally', async () => {
        session.active = true
        merge.mockRejectedValue(new Error('offline'))
        const store = usePrayerLogStore()
        vi.spyOn(console, 'error').mockImplementation(() => undefined)
        await store.record('hour:laudes', day)
        expect(store.log['2026-12-21']).toEqual(['hour:laudes'])
    })

    test('sign-in sync sends the local days and adopts the merged log', async () => {
        storage.set('prayerLog', JSON.stringify({'2026-12-21': ['hour:laudes']}))
        merge.mockResolvedValue([
            {day: '2026-12-19', prayers: ['popular:angelus']},
            {day: '2026-12-21', prayers: ['hour:laudes', 'hour:nona']},
        ])
        const store = usePrayerLogStore()
        await store.syncOnSignIn()
        expect(merge).toHaveBeenCalledWith([{day: '2026-12-21', prayers: ['hour:laudes']}])
        expect(store.log).toEqual({'2026-12-19': ['popular:angelus'], '2026-12-21': ['hour:laudes', 'hour:nona']})
        expect(JSON.parse(storage.get('prayerLog')!)).toEqual(store.log)
    })

    test('sign-in sync leaves the local log alone when the account is unreachable', async () => {
        storage.set('prayerLog', JSON.stringify({'2026-12-21': ['hour:laudes']}))
        merge.mockRejectedValue(new Error('offline'))
        vi.spyOn(console, 'error').mockImplementation(() => undefined)
        const store = usePrayerLogStore()
        await store.syncOnSignIn()
        expect(store.log).toEqual({'2026-12-21': ['hour:laudes']})
    })

    test('after a failed sync, the next prayer re-sends the whole log', async () => {
        session.active = true
        vi.spyOn(console, 'error').mockImplementation(() => undefined)
        const store = usePrayerLogStore()
        merge.mockRejectedValueOnce(new Error('offline'))
        await store.record('hour:laudes', new Date(2026, 11, 19))
        merge.mockResolvedValueOnce([
            {day: '2026-12-19', prayers: ['hour:laudes']},
            {day: '2026-12-21', prayers: ['hour:nona']},
        ])
        await store.record('hour:nona', day)
        expect(merge).toHaveBeenLastCalledWith(
            [{day: '2026-12-19', prayers: ['hour:laudes']}, {day: '2026-12-21', prayers: ['hour:nona']}])

        // caught up: back to sending only the day of the prayer
        merge.mockResolvedValueOnce([])
        await store.record('popular:angelus', day)
        expect(merge).toHaveBeenLastCalledWith([{day: '2026-12-21', prayers: ['hour:nona', 'popular:angelus']}])
    })

    test('reopening an already logged prayer still catches up after a failure', async () => {
        session.active = true
        vi.spyOn(console, 'error').mockImplementation(() => undefined)
        const store = usePrayerLogStore()
        merge.mockRejectedValueOnce(new Error('offline'))
        await store.record('hour:laudes', day)
        merge.mockResolvedValueOnce([{day: '2026-12-21', prayers: ['hour:laudes']}])
        await store.record('hour:laudes', day)
        expect(merge).toHaveBeenCalledTimes(2)
    })
})
