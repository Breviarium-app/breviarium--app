import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Link} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import type {DiaryReference} from '../diaryStore';

/** What a note was written about: a verse, a lecture or a prayer. Links back to it unless `link` is false. */
export function DiaryReferenceCard({reference, link = true}: {reference: DiaryReference; link?: boolean}) {
  const theme = useTheme();
  const body = (
    <View style={[styles.card, {backgroundColor: theme.card, borderLeftColor: theme.primary}]}>
      <View style={styles.label}>
        <Ionicons name="bookmark-outline" size={15} color={theme.primary}/>
        <Text numberOfLines={1} style={[styles.name, {color: theme.primary}]}>{reference.label}</Text>
        {link ? <Ionicons name="chevron-forward" size={14} color={theme.primary}/> : null}
      </View>
      {reference.quote ? <Text style={[styles.quote, {color: theme.text}]}>«{reference.quote}»</Text> : null}
    </View>
  );
  if (!link) return body;
  // Notes about a verse link to /bible/<book>/<chapter>#v<verse>: the verse travels as a param
  const [path, hash] = reference.path.split('#v');
  const href = hash ? {pathname: path, params: {verse: hash}} : path;
  return (
    <Link href={href as never} asChild>
      <Pressable accessibilityRole="link">{body}</Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: {borderRadius: 10, borderLeftWidth: 3, paddingHorizontal: 12, paddingVertical: 9, gap: 4},
  label: {flexDirection: 'row', alignItems: 'center', gap: 6},
  name: {flex: 1, fontFamily: fonts.bold, fontSize: 13.5},
  quote: {fontFamily: fonts.italic, fontSize: 14, lineHeight: 20},
});
