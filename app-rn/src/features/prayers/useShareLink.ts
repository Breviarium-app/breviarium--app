import {Platform, Share} from 'react-native';
import {useT} from '@/i18n';
import {hapticLight} from '@/lib/haptics';
import {showToast} from '@/lib/toast';
import {shareUrlFor, staticShareUrl} from './shareLink';

/** Shares the public link of a page: native share sheet in the app, clipboard on the web (with a toast). */
export function useShareLink() {
  const {t} = useT();

  const shareUrl = async (url: string) => {
    if (Platform.OS !== 'web') {
      try {
        await Share.share({message: url});
      } catch (error) {
        // Dismissing the share sheet is not an error
        console.error('Native share failed:', error);
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast(t('link_copied'), 1500);
    } catch (error) {
      console.error('Failed to copy:', error);
      showToast(t('link_copy_failed'), 1500);
    }
  };

  return {
    /** page: segment appended after the date, e.g. "evangelium" */
    share: async (page: string, date: Date) => {
      hapticLight();
      await shareUrl(shareUrlFor(page, date));
    },
    /** page: full path, not tied to a date, e.g. "popular-prayers/rosary" */
    shareStatic: async (page: string) => {
      hapticLight();
      await shareUrl(staticShareUrl(page));
    },
  };
}
