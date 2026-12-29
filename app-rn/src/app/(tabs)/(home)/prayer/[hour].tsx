import {useLocalSearchParams} from 'expo-router';
import {PrayerRoute} from '@/features/prayers/ui/PrayerRoute';

export default function PrayerByHour() {
  const {hour} = useLocalSearchParams<{hour: string}>();
  return <PrayerRoute hour={hour}/>;
}
