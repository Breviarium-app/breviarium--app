import {pad} from '@/features/date/dateStore';

/** Public web address of the app, used for the links shared from the prayers. */
export const SHARE_BASE_URL = process.env.EXPO_PUBLIC_SHARE_BASE_URL ?? 'https://app.breviarium.es';

export const shareUrlFor = (page: string, date: Date) =>
  `${SHARE_BASE_URL}/${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())}/${page}`;

export const staticShareUrl = (page: string) => `${SHARE_BASE_URL}/${page}`;
