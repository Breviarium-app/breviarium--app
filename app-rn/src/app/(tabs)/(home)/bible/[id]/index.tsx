import {useLocalSearchParams} from 'expo-router';
import {BibleBookScreen} from '@/features/bible/ui/BibleScreens';

export default function Screen() {
  const {id} = useLocalSearchParams<{id: string}>();
  return <BibleBookScreen name={decodeURIComponent(String(id ?? ''))}/>;
}
