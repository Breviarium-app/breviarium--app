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
import {mergePrayerLog} from "@/modules/app/queries/prayerLogQueries.ts";
import {hasSession} from "@/modules/account/services/backendClient.ts";

const STORAGE_KEY = 'prayerLog'

// Record of which prayers were opened on which day. Kept on the device, and also in the account
// when signed in (it only ever grows, so both sides are simply merged).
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

    const persist = () => Preferences.set({key: STORAGE_KEY, value: JSON.stringify(log.value)})

    // Set when a sync fails (offline...): the next prayer then re-sends the whole log, not just its day
    let unsynced = false

    const allDays = () => Object.entries(log.value).map(([day, prayers]) => ({day, prayers}))

    // Sends days to the account and adopts the merged log it answers with. Never throws.
    const push = async (days: { day: string; prayers: string[] }[]) => {
        try {
            const merged = await mergePrayerLog(days)
            // Union, never replace: whatever the account answers can only add days here
            const remote = sanitizeLog(Object.fromEntries(merged.map((item) => [item.day, item.prayers])))
            const union: PrayerLog = {...log.value}
            for (const [day, prayers] of Object.entries(remote)) {
                union[day] = [...new Set([...(union[day] ?? []), ...prayers])]
            }
            log.value = union
            await persist()
            unsynced = false
        } catch (error) {
            unsynced = true
            console.error('Error syncing prayer log:', error)
        }
    }

    const record = (prayer: string, date: Date = new Date()) => {
        pending = pending.then(async () => {
            await loaded
            const key = localDateKey(date)
            const prayers = log.value[key] ?? []
            if (!prayers.includes(prayer)) {
                log.value = {...log.value, [key]: [...prayers, prayer]}
                await persist()
            }
            if (!hasSession()) return
            // After a failed sync the first prayer that gets through catches the account up
            await push(unsynced ? allDays() : [{day: key, prayers: log.value[key]}])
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

    // Runs whenever a session starts: sends this device's days and keeps the union with the account
    // (so days prayed on another device, or while signed out, all end up on both sides).
    const syncOnSignIn = () => {
        pending = pending.then(async () => {
            await loaded
            await push(allDays())
        })
        return pending
    }

    // The last days (oldest first) with whether anything was prayed, e.g. for the profile streak
    const week = (days = 7) => lastDays(log.value, days)

    // This week, Monday to Sunday
    const thisWeek = () => currentWeek(log.value)

    // Prayers of the previous week; null while there are 3 days of history or fewer
    const lastWeekTotal = () => lastWeekTimes(log.value)

    return {log, loaded, record, track, syncOnSignIn, week, thisWeek, lastWeekTotal}
})
