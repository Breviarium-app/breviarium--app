import {Text, View} from 'react-native';
import {useRouter} from 'expo-router';
import {RichText} from '@/components/RichText';
import {useT} from '@/i18n';
import {useIntentionsStore} from '@/features/intentions/intentionsStore';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useReaderScale} from '@/components/prayer/ReaderScale';

/** The user's prayer intentions, listed after the preces of Laudes and Vísperas. */
export function CustomPrayersBlock() {
  const {t} = useT();
  const theme = useTheme();
  const router = useRouter();
  const {unit} = useReaderScale();
  const intentions = useIntentionsStore(state => state.intentions);
  if (!intentions.length) return null;
  return (
    <View style={{marginVertical: 6}}>
      {intentions.map(item => <RichText key={item.id} html={`- ${item.text.replace(/&/g, '&amp;').replace(/</g, '&lt;')}`}/>)}
      <Text style={{color: theme.text, fontFamily: fonts.regular, fontSize: 13, marginTop: 6}}>
        {t('prayer_intentions_modify_explanation')}{' '}
        <Text style={{color: theme.primary, textDecorationLine: 'underline', fontSize: unit * 0.8}} onPress={() => router.push('/prayer-intentions')}>
          {t('prayer_intentions').toLowerCase()}
        </Text>
        .
      </Text>
    </View>
  );
}
