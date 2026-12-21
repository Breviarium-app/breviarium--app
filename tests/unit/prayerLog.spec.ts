import {describe, expect, test} from 'vitest'
import {currentWeek, daysPrayed, lastWeekTimes, lastDays, localDateKey, prayerFromPath, sanitizeLog} from "../../src/modules/app/constants/prayerLog"

describe('prayerFromPath', () => {
    test.each([
        ['/prayer/laudes', 'hour:laudes'],
        ['/prayer/completorium', 'hour:completorium'],
        ['/2026/12/21/vesperae', 'hour:vesperae'],
        ['/prayer/deceased/officium', 'deceased:officium'],
        ['/prayer/evangelium', 'mass-readings'],
        ['/2026/12/21/evangelium-lectiones', 'mass-readings'],
        ['/2026/12/21/evangelium', 'mass-readings'],
        ['/popular-prayers/rosary', 'popular:rosary'],
        ['/bible/Genesis/3', 'bible:Genesis'],
        ['/bible/Juan%20(Evangelio)/1', 'bible:Juan (Evangelio)'],
    ])('%s -> %s', (path, expected) => {
        expect(prayerFromPath(path)).toBe(expected)
    })

    test.each(['/home', '/', '/profile', '/settings', '/popular-prayers', '/bible', '/bible/Genesis', '/2026/12/21', '/2026/12/21/saint', '/saint'])(
        'ignores %s', (path) => {
            expect(prayerFromPath(path)).toBeNull()
        })
})

describe('localDateKey', () => {
    test('uses the local calendar day, zero padded', () => {
        expect(localDateKey(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
    })
})

describe('lastDays', () => {
    const today = new Date(2026, 11, 21)

    test('returns the days ending today, oldest first', () => {
        const days = lastDays({}, 7, today)
        expect(days.map(d => d.date)).toEqual(
            ['2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20', '2026-12-21'])
        expect(days.every(d => !d.prayed)).toBe(true)
    })

    test('flags days with prayers, across a month boundary', () => {
        const days = lastDays({'2026-12-21': ['hour:laudes'], '2026-11-30': ['bible:Genesis']}, 25, today)
        expect(days.find(d => d.date === '2026-12-21')?.prayed).toBe(true)
        expect(days.find(d => d.date === '2026-11-30')?.prayers).toEqual(['bible:Genesis'])
        expect(days.filter(d => d.prayed)).toHaveLength(2)
    })
})

describe('sanitizeLog', () => {
    test('keeps valid days and dedupes prayers', () => {
        expect(sanitizeLog({'2026-12-21': ['a', 'a', 'b']})).toEqual({'2026-12-21': ['a', 'b']})
    })

    test('drops malformed data', () => {
        expect(sanitizeLog({'nope': ['a'], '2026-12-21': 'x'})).toEqual({})
        expect(sanitizeLog(null)).toEqual({})
        expect(sanitizeLog([1])).toEqual({})
    })
})

describe('currentWeek', () => {
    const log = {'2026-12-21': ['hour:laudes'], '2026-12-20': ['hour:nona']}

    test('starts on Monday, even when today is Monday', () => {
        const days = currentWeek(log, new Date(2026, 11, 21))
        expect(days.map(d => d.date)).toEqual(
            ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27'])
        expect(days.map(d => d.prayed)).toEqual([true, false, false, false, false, false, false])
    })

    test('on Sunday it still shows the week that began the Monday before', () => {
        const days = currentWeek(log, new Date(2026, 11, 27))
        expect(days[0].date).toBe('2026-12-21')
        expect(days[6].date).toBe('2026-12-27')
    })

    test('does not include the previous Sunday', () => {
        expect(currentWeek(log, new Date(2026, 11, 23)).some(d => d.date === '2026-12-20')).toBe(false)
    })
})

describe('lastWeekTimes', () => {
    const today = new Date(2026, 11, 23) // Wednesday

    test('stays hidden with 3 days of history or fewer', () => {
        const log = {'2026-12-14': ['a', 'b'], '2026-12-15': ['a'], '2026-12-16': ['a']}
        expect(daysPrayed(log)).toBe(3)
        expect(lastWeekTimes(log, today)).toBeNull()
    })

    test('counts the prayers of the previous Monday to Sunday once there are more than 3 days', () => {
        const log = {
            '2026-12-13': ['old'], // Sunday before last week: excluded
            '2026-12-14': ['a', 'b'], '2026-12-16': ['a'], '2026-12-20': ['c'], // last week
            '2026-12-22': ['now'], // this week: excluded
        }
        expect(daysPrayed(log)).toBe(5)
        expect(lastWeekTimes(log, today)).toBe(4)
    })

    test('shows zero when the history is old but last week was empty', () => {
        const log = {'2026-11-02': ['a'], '2026-11-03': ['a'], '2026-11-04': ['a'], '2026-11-05': ['a']}
        expect(lastWeekTimes(log, today)).toBe(0)
    })
})
