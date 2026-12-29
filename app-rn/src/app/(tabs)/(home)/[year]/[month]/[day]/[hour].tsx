import {useLocalSearchParams} from 'expo-router';
import {pad, parseIsoDate} from '@/features/date/dateStore';
import {PrayerRoute} from '@/features/prayers/ui/PrayerRoute';
import {SaintScreen} from '@/features/saints/ui/SaintScreens';

/** Shared links: /2026/10/14/laudes, /2026/10/14/saint */
export default function DatedPrayer() {
  const {year, month, day, hour} = useLocalSearchParams<{year: string; month: string; day: string; hour: string}>();
  const iso = `${year}-${pad(Number(month))}-${pad(Number(day))}`;
  if (hour === 'saint') return <SaintScreen date={parseIsoDate(iso)}/>;
  return <PrayerRoute hour={hour} iso={iso}/>;
}
