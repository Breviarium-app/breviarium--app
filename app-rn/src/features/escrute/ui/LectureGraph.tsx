import {useState} from 'react';
import {Pressable, ScrollView, StyleSheet, Text, View} from 'react-native';
import Svg, {Path} from 'react-native-svg';
import {Ionicons} from '@expo/vector-icons';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {type Escrute, layoutTree, type TreeLayout, type TreeNode} from '../escrute';
import {formatPassage} from '../reference';

// Sizes in rem (16px)
const REM = 16;
const LEAF_WIDTH = 13;
const LEAF_HEIGHT = 8.25;
const GAP_X = 1.25;
const GAP_Y = 3.25;

const left = (node: TreeNode) => node.column * (LEAF_WIDTH + GAP_X);
const top = (node: TreeNode) => node.depth * (LEAF_HEIGHT + GAP_Y);

/** Drops from the bottom of the previous lecture, curves across and lands straight on top of the next one */
function connector({from, to}: TreeLayout['edges'][number]): string {
  const x1 = left(from) + LEAF_WIDTH / 2;
  const y1 = top(from) + LEAF_HEIGHT;
  const x2 = left(to) + LEAF_WIDTH / 2;
  const y2 = top(to);
  const bend = y1 + 0.5;
  const landing = y2 - 1.5;
  const middle = (bend + landing) / 2;
  return `M${x1} ${y1} V${bend} C${x1} ${middle} ${x2} ${middle} ${x2} ${landing} V${y2}`;
}

/** The escrute drawn as a tree of cards joined by curves. */
export function LectureGraph({escrute, onEdit, onSelect}: {escrute: Escrute; onEdit: (id: string) => void; onSelect: (id: string) => void}) {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const layout = layoutTree(escrute);
  const width = Math.max(layout.columns * (LEAF_WIDTH + GAP_X) - GAP_X, 0);
  const height = Math.max(layout.rows * (LEAF_HEIGHT + GAP_Y) - GAP_Y, 0);
  const [viewWidth, setViewWidth] = useState(0);
  const start = layout.nodes[0];
  // When the tree is wider than the screen, open it centred on the starting lecture
  const contentOffset = {x: viewWidth && start ? Math.max(0, (left(start) + LEAF_WIDTH / 2) * REM - viewWidth / 2) : 0, y: 0};

  return (
    <ScrollView key={viewWidth} horizontal onLayout={event => setViewWidth(event.nativeEvent.layout.width)} contentOffset={contentOffset} showsHorizontalScrollIndicator={false}>
      <View style={{width: width * REM + 32, height: height * REM, paddingHorizontal: 16, minWidth: viewWidth}}>
        <View style={{width: width * REM, height: height * REM, alignSelf: 'center'}}>
          <Svg width={width * REM} height={height * REM} viewBox={`0 0 ${width} ${height}`} style={StyleSheet.absoluteFill}>
            {layout.edges.map(edge => (
              <Path key={edge.to.lecture.id} d={connector(edge)} stroke={theme.primary} strokeOpacity={0.5} strokeWidth={0.1} fill="none"/>
            ))}
          </Svg>
          {layout.nodes.map(node => {
            const isStart = !node.lecture.parentId;
            return (
              <View key={node.lecture.id} style={{position: 'absolute', left: left(node) * REM, top: top(node) * REM, width: LEAF_WIDTH * REM, height: LEAF_HEIGHT * REM}}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onSelect(node.lecture.id)}
                  style={[styles.leaf, {backgroundColor: theme.card, borderColor: isStart ? theme.primary : theme.border}]}>
                  {isStart ? <Text style={{color: theme.primary, fontFamily: fonts.bold, fontSize: 11, textTransform: 'uppercase'}}>{t('escrute.start_label')}</Text> : null}
                  <Text numberOfLines={1} style={{color: theme.text, fontFamily: fonts.bold, fontSize: 14}}>{formatPassage(node.lecture.passage, 'long')}</Text>
                  <Text numberOfLines={3} style={{color: node.lecture.note ? theme.text : hint, fontFamily: node.lecture.note ? fonts.regular : fonts.italic, fontSize: 13, opacity: node.lecture.note ? 0.85 : 1}}>
                    {node.lecture.note || t('escrute.no_notes')}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t(node.lecture.note ? 'escrute.note_edit' : 'escrute.note_add', {passage: formatPassage(node.lecture.passage)})}
                  hitSlop={6}
                  onPress={() => onEdit(node.lecture.id)}
                  style={[styles.edit, {backgroundColor: theme.background, borderColor: theme.border}]}>
                  <Ionicons name="create-outline" size={16} color={theme.primary}/>
                </Pressable>
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  leaf: {flex: 1, borderRadius: 14, borderWidth: 1, padding: 10, gap: 3},
  edit: {position: 'absolute', right: 6, bottom: 6, width: 30, height: 30, borderRadius: 15, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center'},
});
