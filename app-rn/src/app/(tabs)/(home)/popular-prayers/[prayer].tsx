import {Redirect, useLocalSearchParams} from 'expo-router';
import {useDateStore} from '@/features/date/dateStore';
import {POPULAR_PRAYERS} from '@/features/prayers/popular';
import {staticPrayers} from '@/features/prayers/staticPrayerData';
import {PrayerScreen} from '@/features/prayers/ui/PrayerScreen';
import {StaticPrayer} from '@/features/prayers/ui/StaticPrayer';

export default function PopularPrayerScreen() {
  const {prayer} = useLocalSearchParams<{prayer: string}>();
  const date = useDateStore(state => state.date);
  const entry = POPULAR_PRAYERS[prayer];
  if (!entry) return <Redirect href="/popular-prayers"/>;
  const Custom = entry.component;
  return (
    <PrayerScreen title={entry.title} date={date} staticSharePage={`popular-prayers/${prayer}`} showLiturgyInfo={false} alert={prayer === 'angelus' || prayer === 'regina-coeli' ? 'angelus' : undefined}>
      {Custom ? <Custom/> : <StaticPrayer blocks={staticPrayers[entry.data!]}/>}
    </PrayerScreen>
  );
}
