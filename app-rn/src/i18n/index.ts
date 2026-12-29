import {useSettingsStore} from '@/features/settings/settingsStore';
import {type Locale, type Params, translate, translateList} from './translate';

export * from './translate';

export type TFunction = (key: string, params?: Params) => string;
export type TmFunction = (key: string) => string[];

/** Translator bound to the language chosen in settings; re-renders when it changes. */
export const useT = (): {t: TFunction; tm: TmFunction; locale: Locale} => {
  const locale = useSettingsStore(state => state.settings.language);
  return {t: (key, params) => translate(locale, key, params), tm: key => translateList(locale, key), locale};
};
