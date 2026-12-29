import {Redirect, useLocalSearchParams} from 'expo-router';
import {DeceasedPrayerPage, isDeceasedHour} from '@/features/prayers/ui/DeceasedPages';

export default function DeceasedByHour() {
  const {hour} = useLocalSearchParams<{hour: string}>();
  return isDeceasedHour(hour) ? <DeceasedPrayerPage hour={hour}/> : <Redirect href="/home"/>;
}
