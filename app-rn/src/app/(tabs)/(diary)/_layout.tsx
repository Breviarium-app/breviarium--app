import {AppStack as Stack} from '@/components/AppStack';
import {useStackOptions} from '@/lib/useStackOptions';

// Each tab opens on its own main screen, whatever other routes the group holds
export const unstable_settings = {initialRouteName: 'diary'};

export default function Layout() {
  return <Stack screenOptions={useStackOptions()}/>;
}
