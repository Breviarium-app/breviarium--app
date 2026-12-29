import {useLocalSearchParams} from 'expo-router';
import {EscrutePage} from '@/features/escrute/ui/EscrutePage';

export default function Screen() {
  const {id} = useLocalSearchParams<{id: string}>();
  return <EscrutePage id={String(id)}/>;
}
