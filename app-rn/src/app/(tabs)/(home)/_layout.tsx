import {AppStack as Stack} from '@/components/AppStack';
import {useStackOptions} from '@/lib/useStackOptions';

// Deep links into a prayer still have Home underneath, so "back" lands on it
export const unstable_settings = {initialRouteName: 'home'};

export default function HomeLayout() {
  return (
    <Stack screenOptions={useStackOptions()}>
      <Stack.Screen name="home" options={{headerShown: false}}/>
    </Stack>
  );
}
