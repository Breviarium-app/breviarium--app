import {useLocalSearchParams} from 'expo-router';
import {BibleChapterScreen, useVerseParam} from '@/features/bible/ui/BibleScreens';

export default function Screen() {
  const {id, chapter} = useLocalSearchParams<{id: string; chapter: string}>();
  return <BibleChapterScreen name={decodeURIComponent(String(id ?? ''))} chapter={Number(chapter)} verse={useVerseParam()}/>;
}
