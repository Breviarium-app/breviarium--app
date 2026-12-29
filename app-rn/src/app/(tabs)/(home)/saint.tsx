import {useDateStore} from '@/features/date/dateStore';
import {SaintScreen} from '@/features/saints/ui/SaintScreens';

export default function Screen() {
  return <SaintScreen date={useDateStore(state => state.date)}/>;
}
