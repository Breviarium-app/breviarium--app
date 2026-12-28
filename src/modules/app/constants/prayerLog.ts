// What the user has prayed, per day, to power streaks. Prayers are identified by a short id:
//   hour:<laudes|vesperae|...>, deceased:<hour>, mass-readings, popular:<prayer>, bible:<book>

// A day as "YYYY-MM-DD" in the device's local time (not UTC, so late-evening prayers count for that day)
export const localDateKey = (date: Date = new Date()): string =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const HOURS = ['laudes', 'vesperae', 'tertia', 'sexta', 'nona', 'officium', 'completorium'];

// Maps a route to the prayer it opens, or null when it isn't a prayer (home, settings, lists...).
// The dated variants (/2026/12/21/laudes) count as the same prayer.
export const prayerFromPath = (path: string): string | null => {
    const segments = path.replace(/^\/\d{4}\/\d{1,2}\/\d{1,2}(?=\/)/, '').split('/').filter(Boolean)
    const [first, second, third] = segments.map((segment) => decodeURIComponent(segment))

    if (first === 'prayer' && HOURS.includes(second) && !third) return `hour:${second}`
    if (first === 'prayer' && second === 'deceased' && HOURS.includes(third)) return `deceased:${third}`
    if (first === 'prayer' && second === 'evangelium' && !third) return 'mass-readings'
    if (first && HOURS.includes(first) && !second) return `hour:${first}`
    if (first === 'evangelium' || first === 'evangelium-lectiones') return 'mass-readings'
    if (first === 'popular-prayers' && second) return `popular:${second}`
    if (first === 'bible' && second && third) return `bible:${second}`
    return null
}

export type PrayerLog = Record<string, string[]>

// The last `days` days ending at `today`, oldest first, each flagged when something was prayed
export const lastDays = (log: PrayerLog, days = 7, today: Date = new Date()) =>
    Array.from({length: days}, (_, index) => {
        const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - (days - 1 - index))
        const key = localDateKey(date)
        return {date: key, prayed: (log[key]?.length ?? 0) > 0, prayers: log[key] ?? []}
    })

// The calendar week (Monday to Sunday) containing `today`, `weeksAgo` weeks back
export const currentWeek = (log: PrayerLog, today: Date = new Date(), weeksAgo = 0) => {
    const sinceMonday = (today.getDay() + 6) % 7
    const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - sinceMonday - 7 * weeksAgo)
    return Array.from({length: 7}, (_, index) => {
        const key = localDateKey(new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index))
        return {date: key, prayed: (log[key]?.length ?? 0) > 0, prayers: log[key] ?? []}
    })
}

// Days with at least one prayer, ever
export const daysPrayed = (log: PrayerLog): number =>
    Object.values(log).filter((prayers) => prayers.length > 0).length

// Prayers opened during the previous calendar week, or null until there are more than 3 days of
// history to make the number meaningful
export const lastWeekTimes = (log: PrayerLog, today: Date = new Date()): number | null =>
    daysPrayed(log) > 3 ? currentWeek(log, today, 1).reduce((sum, day) => sum + day.prayers.length, 0) : null

// Drops anything that isn't a {date: string[]} map, so a corrupted value can't break the app
export const sanitizeLog = (value: unknown): PrayerLog => {
    const log: PrayerLog = {}
    if (!value || typeof value !== 'object') return log
    for (const [key, prayers] of Object.entries(value)) {
        if (/^\d{4}-\d{2}-\d{2}$/.test(key) && Array.isArray(prayers)) {
            log[key] = [...new Set(prayers.filter((p): p is string => typeof p === 'string'))]
        }
    }
    return log
}
