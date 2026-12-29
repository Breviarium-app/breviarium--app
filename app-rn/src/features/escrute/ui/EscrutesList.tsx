import {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {useRouter} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {formatDate, rootLecture} from '../escrute';
import {sortedEscrutes, useEscruteStore} from '../escruteStore';
import {biblePath, formatPassage, type Passage} from '../reference';
import {EsButton, StartEscruteModal} from './parts';

/** The escrutes tab of the diary: every escrute, newest first, and a button to start one. */
export function EscrutesList() {
  const {t, locale} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const router = useRouter();
  const escrutes = useEscruteStore(state => state.escrutes);
  const sorted = sortedEscrutes(escrutes);
  const [showNew, setShowNew] = useState(false);

  const start = (title: string, passage: Passage) => {
    // The escrute becomes the one being read, so its trail floats over the chapter
    useEscruteStore.getState().start(title, passage);
    router.push(biblePath(passage) as never);
  };

  return (
    <View style={{gap: 14}}>
      <Text style={{color: hint, fontFamily: fonts.regular, fontSize: 14.5, lineHeight: 21}}>{t('escrute.list_subtitle')}</Text>
      <EsButton primary label={t('escrute.new')} icon={<Ionicons name="add-outline" size={20} color="#fff"/>} onPress={() => setShowNew(true)}/>
      {sorted.length ? (
        <View style={{gap: 8}}>
          {sorted.map(escrute => (
            <Pressable key={escrute.id} accessibilityRole="link" onPress={() => router.push(`/escrutes/${escrute.id}` as never)} style={[styles.item, {backgroundColor: theme.card}]}>
              <Text style={{color: theme.text, fontFamily: fonts.bold, fontSize: 16}}>{escrute.title}</Text>
              <Text style={{color: hint, fontFamily: fonts.regular, fontSize: 13}}>
                {t('escrute.from_passage', {passage: formatPassage(rootLecture(escrute).passage)})}
                {' · '}{t('escrute.lectures_count', {n: escrute.lectures.length})}
                {' · '}{formatDate(escrute.updatedAt, locale)}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.empty}>
          <Ionicons name="leaf-outline" size={40} color={theme.primary}/>
          <Text style={[styles.emptyText, {color: hint}]}>{t('escrute.empty_1').replace(/<\/?em>/g, '')}</Text>
          <Text style={[styles.emptyText, {color: hint}]}>{t('escrute.empty_2')}</Text>
        </View>
      )}
      <StartEscruteModal visible={showNew} onClose={() => setShowNew(false)} onStart={start}/>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {borderRadius: 14, padding: 14, gap: 4},
  empty: {alignItems: 'center', gap: 10, paddingVertical: 28, paddingHorizontal: 12},
  emptyText: {fontFamily: fonts.regular, fontSize: 15, lineHeight: 22, textAlign: 'center'},
});
