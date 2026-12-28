// The prayer log syncs through /me/prayer-log. Praying only adds, so the backend merges (unions)
// whatever it is sent into the stored log and answers with the whole of it.
import {sendWithSession} from '@/modules/account/services/backendClient.ts';

type PrayerDay = { day: string; prayers: string[] };

export function mergePrayerLog(days: PrayerDay[]): Promise<PrayerDay[]> {
    return sendWithSession<PrayerDay[]>('/me/prayer-log', {method: 'PATCH', body: {days}});
}
