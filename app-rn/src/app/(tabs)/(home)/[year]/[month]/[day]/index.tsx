import {useEffect} from 'react';
import {Redirect, useLocalSearchParams} from 'expo-router';
import {useDateStore} from '@/features/date/dateStore';

/** /2026/10/14 opens Home on that day. */
export default function DatedHome() {
  const {year, month, day} = useLocalSearchParams<{year: string; month: string; day: string}>();
  const setDate = useDateStore(state => state.setDate);
  useEffect(() => setDate(new Date(Number(year), Number(month) - 1, Number(day))), [year, month, day, setDate]);
  return <Redirect href="/home"/>;
}
