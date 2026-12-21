import {defineStore} from "pinia";
import {ref} from "vue";
import type {Router} from "vue-router";
import {Preferences} from "@capacitor/preferences";
import {
    currentWeek,
    lastDays,
    lastWeekTimes,
    localDateKey,
    type PrayerLog,
    prayerFromPath,
    sanitizeLog,
} from "@/modules/app/constants/prayerLog.ts";

const STORAGE_KEY = 'prayerLog'

// Local-only record of which prayers were opened on which day (never synced).
export const usePrayerLogStore = defineStore('prayerLog', () => {
    const log = ref<PrayerLog>({})

    const load = async () => {
        try {
            const {value} = await Preferences.get({key: STORAGE_KEY})
            log.value = value ? sanitizeLog(JSON.parse(value)) : {}
        } catch (error) {
            console.error('Error loading prayer log:', error)
        }
    }

    // Preferences is async: record() waits for this so an early prayer can't overwrite saved days.
    const loaded = load()

    // Chained so quick consecutive writes can't interleave
    let pending: Promise<void> = Promise.resolve()

    const record = (prayer: string, date: Date = new Date()) => {
        pending = pending.then(async () => {
            await loaded
            const key = localDateKey(date)
            const prayers = log.value[key] ?? []
            if (prayers.includes(prayer)) return
            log.value = {...log.value, [key]: [...prayers, prayer]}
            await Preferences.set({key: STORAGE_KEY, value: JSON.stringify(log.value)})
        }).catch((error) => console.error('Error saving prayer log:', error))
        return pending
    }

    // Records every prayer page the user lands on, including the one the app opened on
    const track = (router: Router) => {
        const visit = (path: string) => {
            const prayer = prayerFromPath(path)
            if (prayer) record(prayer)
        }
        visit(router.currentRoute.value.path)
        router.afterEach((to, _from, failure) => {
            if (!failure) visit(to.path)
        })
    }

    // The last days (oldest first) with whether anything was prayed, e.g. for the profile streak
    const week = (days = 7) => lastDays(log.value, days)

    // This week, Monday to Sunday
    const thisWeek = () => currentWeek(log.value)

    // Prayers of the previous week; null while there are 3 days of history or fewer
    const lastWeekTotal = () => lastWeekTimes(log.value)

    return {log, loaded, record, track, week, thisWeek, lastWeekTotal}
})
