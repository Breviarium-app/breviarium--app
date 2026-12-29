import {TextEntryModal} from '@/components/TextEntryModal';
import {useT} from '@/i18n';
import {confirmDestructive} from '@/lib/confirm';
import {hapticLight} from '@/lib/haptics';
import {type DiaryEntry, type DiaryReference, useDiaryStore} from '../diaryStore';
import {DiaryReferenceCard} from './DiaryReferenceCard';

interface Props {
  visible: boolean;
  /** Entry being edited; without it a new note is created */
  entry?: DiaryEntry | null;
  /** Reference a new note is about (the page it was started from) */
  reference?: DiaryReference | null;
  onClose: () => void;
}

/** Create, edit or delete a diary note. */
export function DiaryEntryModal({visible, entry, reference, onClose}: Props) {
  const {t} = useT();
  const {addEntry, updateEntry, deleteEntry} = useDiaryStore();
  const currentReference = entry ? entry.reference : reference;

  const save = async (text: string) => {
    if (!text.trim()) return;
    if (entry) await updateEntry(entry.id, text);
    else await addEntry(text, reference ?? undefined);
    hapticLight();
    onClose();
  };

  // Deleting cannot be undone, so it asks first
  const remove = async () => {
    if (!entry) return;
    hapticLight();
    const confirmed = await confirmDestructive({title: t('diary.delete_confirm'), cancel: t('cancel'), confirm: t('delete')});
    if (!confirmed) return;
    await deleteEntry(entry.id);
    onClose();
  };

  return (
    <TextEntryModal
      visible={visible}
      title={entry ? t('diary.edit_title') : t('diary.new_title')}
      placeholder={t('diary.placeholder')}
      initialText={entry?.text ?? ''}
      rows={5}
      header={currentReference ? <DiaryReferenceCard link={false} reference={currentReference}/> : null}
      onDelete={entry ? remove : undefined}
      onSave={save}
      onClose={onClose}
    />
  );
}
