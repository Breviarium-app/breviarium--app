import {TAB_PADDING} from '@/components/tabbar/nativeTabs';
import {useEffect, useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import {Stack, useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {createTabbarScrollHandler} from '@/components/tabbar/tabbarStore';
import {isEaster, rosaryMysteriesFor} from '@/features/liturgy/helpers';
import {useLiturgyInfo} from '../queries';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {POPULAR_GROUPS} from '../popular';

const MYSTERY_NAME = {joyful: 'joyfulName', sorrowful: 'sorrowfulName', glorious: 'gloriousName', luminous: 'lightName'} as const;
// Both Ángelus and Regina Coeli are prayed at midday, so "Ahora" only shows in that window
const MIDDAY_START = 11 * 60 + 50;
const MIDDAY_END = 12 * 60 + 30;
const isMidday = () => {
  const now = new Date();
  const minutes = now.getHours() * 60 + now.getMinutes();
  return minutes >= MIDDAY_START && minutes <= MIDDAY_END;
};

export function PopularPrayersScreen() {
  const {t} = useT();
  const theme = useTheme();
  const router = useRouter();
  const today = new Date();
  const {data: info} = useLiturgyInfo(today);
  const seasonal = isEaster(info) ? 'regina-coeli' : 'angelus';
  const [midday, setMidday] = useState(isMidday());
  useEffect(() => {
    const id = setInterval(() => setMidday(isMidday()), 60_000);
    return () => clearInterval(id);
  }, []);
  const mysteries = t(MYSTERY_NAME[rosaryMysteriesFor()]).toLowerCase();
  const onScroll = createTabbarScrollHandler();
  return (
    <ScrollView style={{backgroundColor: theme.background}} contentInsetAdjustmentBehavior="automatic" onScroll={onScroll} scrollEventThrottle={16} contentContainerStyle={styles.content}>
      <Stack.Screen options={{title: 'Oraciones populares'}}/>
      {POPULAR_GROUPS.map(group => (
        <View key={group.title} style={{marginBottom: 20}}>
          <Text style={[styles.group, {color: theme.text}]}>{group.title.toUpperCase()}</Text>
          <View style={[styles.card, {backgroundColor: theme.card}]}>
            {group.prayers.map(([route, name, description], index) => {
              const now = midday && route === seasonal;
              return (
                <Pressable
                  key={route}
                  accessibilityRole="button"
                  onPress={() => {
                    hapticLight();
                    router.push(`/popular-prayers/${route}`);
                  }}
                  style={({pressed}) => [styles.row, {opacity: pressed ? 0.7 : 1, borderBottomColor: theme.border, borderBottomWidth: index < group.prayers.length - 1 ? StyleSheet.hairlineWidth : 0}]}>
                  <View style={{flex: 1}}>
                    <Text style={[styles.name, {color: theme.text}]}>{name}{now ? '  ·  Ahora' : ''}</Text>
                    <Text style={[styles.desc, {color: theme.text}]}>{description === 'DYNAMIC_ROSARY' ? `Hoy, misterios ${mysteries}` : description}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={16} color={theme.text} style={{opacity: 0.35}}/>
                </Pressable>
              );
            })}
          </View>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: TAB_PADDING, maxWidth: 640, width: '100%', alignSelf: 'center'},
  group: {fontFamily: fonts.regular, fontSize: 12, letterSpacing: 1.5, opacity: 0.6, marginBottom: 8, marginLeft: 4},
  card: {borderRadius: 16, overflow: 'hidden'},
  row: {flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16},
  name: {fontFamily: fonts.regular, fontSize: 17},
  desc: {fontFamily: fonts.regular, fontSize: 13, opacity: 0.65},
});
