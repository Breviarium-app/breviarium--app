import {TAB_PADDING} from '@/components/tabbar/nativeTabs';
import {useState} from 'react';
import {Pressable, StyleSheet, Text, View} from 'react-native';
import {Stack} from 'expo-router';
import {Ionicons} from '@expo/vector-icons';
import ReorderableList, {reorderItems, useReorderableDrag} from 'react-native-reorderable-list';
import {TextEntryModal} from '@/components/TextEntryModal';
import {useHintColor} from '@/components/settings/rows';
import {useT} from '@/i18n';
import {useAccountStore} from '@/features/account/accountStore';
import {SocialLinks} from '@/features/settings/ui/SocialLinks';
import {confirmDestructive} from '@/lib/confirm';
import {hapticLight} from '@/lib/haptics';
import {fonts} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {type Intention, useIntentionsStore} from '../intentionsStore';

/** `/prayer-intentions`: the list shown beside the preces of Laudes and Vísperas. */
export function IntentionsScreen() {
  const {t} = useT();
  const theme = useTheme();
  const hint = useHintColor();
  const signedIn = useAccountStore(state => state.signedIn);
  const {intentions, addIntention, updateIntention, deleteIntention, reorderIntentions} = useIntentionsStore();
  // `null`: closed · -1: adding · index: editing
  const [editing, setEditing] = useState<number | null>(null);

  const openAdd = () => { hapticLight(); setEditing(-1); };
  const openEdit = (index: number) => { hapticLight(); setEditing(index); };
  const close = () => setEditing(null);

  const save = (text: string) => {
    if (editing === -1) void addIntention(text);
    else if (editing !== null) void updateIntention(editing, text);
    close();
    hapticLight();
  };

  // Deleting cannot be undone, so it asks first
  const remove = async (index: number) => {
    hapticLight();
    const confirmed = await confirmDestructive({title: t('prayer_intentions_delete_title'), message: intentions[index].text, cancel: t('cancel'), confirm: t('delete')});
    if (confirmed) await deleteIntention(index);
  };

  const intro = (
    <View style={{gap: 8, marginBottom: 12}}>
      <Text style={[styles.intro, {color: theme.text}]}>{t('prayer_intentions_explanation_1')}</Text>
      <View style={styles.privacy}>
        <Ionicons name="lock-closed-outline" size={14} color={hint} style={{marginTop: 2}}/>
        <Text style={[styles.privacyText, {color: hint}]}>{t(signedIn ? 'prayer_intentions_explanation_account' : 'prayer_intentions_explanation_offline')}</Text>
      </View>
      {intentions.length > 0 ? <Text style={[styles.sectionTitle, {color: theme.text}]}>{t('prayer_intentions_list_title', {n: intentions.length})}</Text> : null}
    </View>
  );

  const footer = (
    <View>
      {intentions.length > 0 ? (
        <Pressable accessibilityRole="button" onPress={openAdd} style={[styles.addRow, {borderColor: theme.border}]}>
          <Ionicons name="add-outline" size={20} color={theme.primary}/>
          <Text style={[styles.addText, {color: theme.primary}]}>{t('prayer_intentions_add_button')}</Text>
        </Pressable>
      ) : (
        <View style={styles.empty}>
          <Ionicons name="heart-outline" size={44} color={hint}/>
          <Text style={[styles.emptyTitle, {color: theme.text}]}>{t('prayer_intentions_empty')}</Text>
          <Text style={[styles.emptyText, {color: hint}]}>{t('prayer_intentions_empty_hint')}</Text>
          <Pressable accessibilityRole="button" onPress={openAdd} style={[styles.addButton, {backgroundColor: theme.primary}]}>
            <Ionicons name="add-outline" size={20} color="#fff"/>
            <Text style={[styles.addText, {color: '#fff'}]}>{t('prayer_intentions_add_button')}</Text>
          </Pressable>
        </View>
      )}
      <SocialLinks/>
    </View>
  );

  return (
    <View style={{flex: 1, backgroundColor: theme.background}}>
      <Stack.Screen options={{title: t('prayer_intentions_title')}}/>
      <ReorderableList
        data={intentions}
        keyExtractor={item => item.id}
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.content}
        ListHeaderComponent={intro}
        ListFooterComponent={footer}
        onReorder={({from, to}) => {
          hapticLight();
          void reorderIntentions(reorderItems(intentions, from, to));
        }}
        renderItem={({item, index}) => (
          <IntentionRow intention={item} onEdit={() => openEdit(index)} onDelete={() => remove(index)}/>
        )}
      />
      <TextEntryModal
        visible={editing !== null}
        title={editing === -1 ? t('prayer_intentions_add_title') : t('prayer_intentions_edit_title')}
        placeholder={t('prayer_intentions_add_placeholder')}
        hint={t('prayer_intentions_modal_hint')}
        initialText={editing !== null && editing >= 0 ? intentions[editing]?.text : ''}
        rows={3}
        onSave={save}
        onClose={close}
      />
    </View>
  );
}

function IntentionRow({intention, onEdit, onDelete}: {intention: Intention; onEdit: () => void; onDelete: () => void}) {
  const {t} = useT();
  const theme = useTheme();
  const drag = useReorderableDrag();
  return (
    <View style={[styles.row, {backgroundColor: theme.card}]}>
      <Pressable accessibilityLabel={t('prayer_intentions_reorder_title')} hitSlop={8} onLongPress={drag} onPressIn={drag} delayLongPress={0}>
        <Ionicons name="reorder-two-outline" size={22} color={theme.tabIcon}/>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t('prayer_intentions_edit_title')} onPress={onEdit} style={{flex: 1}}>
        <Text style={[styles.text, {color: theme.text}]}>{intention.text}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={t('delete')} hitSlop={8} onPress={onDelete}>
        <Ionicons name="trash-outline" size={20} color={theme.primary}/>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {padding: 16, paddingBottom: TAB_PADDING, maxWidth: 720, width: '100%', alignSelf: 'center', gap: 8},
  intro: {fontFamily: fonts.regular, fontSize: 15, lineHeight: 22},
  privacy: {flexDirection: 'row', gap: 6},
  privacyText: {flex: 1, fontFamily: fonts.regular, fontSize: 12.5, lineHeight: 17},
  sectionTitle: {fontFamily: fonts.bold, fontSize: 13, letterSpacing: 0.6, textTransform: 'uppercase', opacity: 0.7, marginTop: 8},
  row: {flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 14},
  text: {fontFamily: fonts.regular, fontSize: 16, lineHeight: 22},
  addRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, padding: 14, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed', marginTop: 8},
  addText: {fontFamily: fonts.bold, fontSize: 15},
  addButton: {flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 20, paddingVertical: 11, borderRadius: 22, marginTop: 8},
  empty: {alignItems: 'center', gap: 8, paddingVertical: 36},
  emptyTitle: {fontFamily: fonts.bold, fontSize: 17},
  emptyText: {fontFamily: fonts.regular, fontSize: 14, textAlign: 'center', maxWidth: 360, lineHeight: 20},
});
