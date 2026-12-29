import {useLocalSearchParams} from 'expo-router';
import {LecturePage} from '@/features/escrute/ui/LecturePage';

export default function Screen() {
  const {id, lectureId} = useLocalSearchParams<{id: string; lectureId: string}>();
  return <LecturePage id={String(id)} lectureId={String(lectureId)}/>;
}
