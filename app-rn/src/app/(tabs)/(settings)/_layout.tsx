import {Stack} from 'expo-router';
import {useStackOptions} from '@/lib/useStackOptions';

export default function Layout() {
  return <Stack screenOptions={useStackOptions()}/>;
}
