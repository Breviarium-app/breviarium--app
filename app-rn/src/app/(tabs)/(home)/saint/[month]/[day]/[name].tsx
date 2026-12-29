import {useLocalSearchParams} from 'expo-router';
import {SaintDetailScreen} from '@/features/saints/ui/SaintScreens';

export default function Screen() {
  const {month, day, name} = useLocalSearchParams<{month: string; day: string; name: string}>();
  return <SaintDetailScreen month={Number(month)} day={Number(day)} name={decodeURIComponent(String(name))}/>;
}
