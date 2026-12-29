import {Linking, Pressable, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';

type Icon = React.ComponentProps<typeof Ionicons>['name'];

// Channels that deliver updates, shown as primary buttons
const CHANNELS: {name: string; icon: Icon; color: string; url: string}[] = [
  {name: 'WhatsApp', icon: 'logo-whatsapp', color: '#25D366', url: 'https://whatsapp.com/channel/0029VbBM3QuAInPuD8nIU436'},
  {name: 'Telegram', icon: 'paper-plane', color: '#229ED9', url: 'https://t.me/breviariumapp'},
];
const PROFILES: {name: string; icon: Icon; url: string}[] = [
  {name: 'X', icon: 'logo-twitter', url: 'https://x.com/BreviariumApp'},
  {name: 'LinkedIn', icon: 'logo-linkedin', url: 'https://www.linkedin.com/company/breviarium-project/'},
  {name: 'breviarium.es', icon: 'globe-outline', url: 'https://breviarium.es'},
];

const open = (url: string) => {
  hapticLight();
  void Linking.openURL(url);
};

/** "Join the community" block: update channels and social profiles. */
export function SocialLinks() {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, {color: theme.text}]}>{t('community.title')}</Text>
      <Text style={[styles.subtitle, {color: hint}]}>{t('community.subtitle')}</Text>
      <View style={styles.row}>
        {CHANNELS.map(channel => (
          <Pressable key={channel.name} accessibilityRole="link" onPress={() => open(channel.url)} style={[styles.channel, {backgroundColor: theme.card}]}>
            <Ionicons name={channel.icon} size={20} color={channel.color}/>
            <Text style={[styles.channelText, {color: theme.text}]}>{channel.name}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.row}>
        {PROFILES.map(profile => (
          <Pressable key={profile.name} accessibilityRole="link" accessibilityLabel={t('community.follow', {network: profile.name})} onPress={() => open(profile.url)} style={[styles.profile, {backgroundColor: theme.card}]}>
            <Ionicons name={profile.icon} size={20} color={theme.text}/>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {alignItems: 'center', gap: 10, paddingVertical: 20},
  title: {fontFamily: fonts.bold, fontSize: 18, textAlign: 'center'},
  subtitle: {fontFamily: fonts.regular, fontSize: 14, textAlign: 'center'},
  row: {flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center'},
  channel: {flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 22},
  channelText: {fontFamily: fonts.bold, fontSize: 14},
  profile: {width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center'},
});
