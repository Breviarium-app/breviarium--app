import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Ionicons} from '@expo/vector-icons';
import {useT} from '@/i18n';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {childrenOf, type Escrute, type Lecture} from '../escrute';
import {formatPassage} from '../reference';

/** The escrute as an indented list: each lecture with the jumps made from it below. */
export function LectureTree({escrute, lecture, onEdit, onSelect}: {escrute: Escrute; lecture: Lecture; onEdit: (id: string) => void; onSelect: (id: string) => void}) {
  const {t} = useT();
  const theme = useTheme();
  const children = childrenOf(escrute, lecture.id);
  return (
    <View>
      <View style={[styles.row, {backgroundColor: theme.card}]}>
        <Pressable accessibilityRole="button" onPress={() => onSelect(lecture.id)} style={{flex: 1, gap: 2}}>
          <Text style={{color: theme.text, fontFamily: fonts.bold, fontSize: 15}}>{formatPassage(lecture.passage, 'long')}</Text>
          {lecture.note ? <Text numberOfLines={3} style={{color: theme.text, fontFamily: fonts.regular, fontSize: 13.5, opacity: 0.8}}>{lecture.note}</Text> : null}
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t(lecture.note ? 'escrute.note_edit' : 'escrute.note_add', {passage: formatPassage(lecture.passage)})}
          hitSlop={8}
          onPress={() => onEdit(lecture.id)}>
          <Ionicons name="create-outline" size={20} color={theme.primary}/>
        </Pressable>
      </View>
      {children.length ? (
        <View style={[styles.branches, {borderLeftColor: theme.border}]}>
          {children.map(child => <LectureTree key={child.id} escrute={escrute} lecture={child} onEdit={onEdit} onSelect={onSelect}/>)}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, padding: 12, marginTop: 6},
  branches: {marginLeft: 12, paddingLeft: 10, borderLeftWidth: 2},
});
