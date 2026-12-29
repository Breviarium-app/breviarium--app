import type {SaintInfo} from 'sanctus';
import {sanctus} from './sanctus';

// Lowercases and strips diacritics so "jose" matches "José"
export const normalizeSearch = (text: string): string => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();

// Category 1 marks the principal saint of a day; San Patricio is the only entry with 0, also principal
const isPrincipal = (saint: SaintInfo) => saint.category <= 1;

// Built on first search: the santoral has ~5000 entries and most visits never search
let searchIndex: {saint: SaintInfo; key: string}[] | undefined;
const getSearchIndex = () => (searchIndex ??= sanctus.getAllSaints().map(saint => ({saint, key: normalizeSearch(saint.name)})));

export const totalSaints = () => getSearchIndex().length;

/** Every word of the query must appear in the name; principal saints are listed first. */
export const searchSaints = (query: string): SaintInfo[] => {
  const words = normalizeSearch(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  return getSearchIndex()
    .filter(({key}) => words.every(word => key.includes(word)))
    .map(({saint}) => saint)
    .sort((a, b) => Number(isPrincipal(b)) - Number(isPrincipal(a)) || a.name.localeCompare(b.name));
};

export const getSaintsOfMonthDay = (month: number, day: number): SaintInfo[] => sanctus.getSaintsOfDay(new Date(2000, month - 1, day));

export const findSaint = (month: number, day: number, name: string): SaintInfo | undefined =>
  getSaintsOfMonthDay(month, day).find(saint => saint.name === name);

export const saintPath = (saint: SaintInfo): string => `/saint/${saint.month}/${saint.day}/${encodeURIComponent(saint.name)}`;

// Month is 1-12 in SaintInfo; year 2000 is a leap year so 29 February formats correctly
export const formatFeastDay = (month: number, day: number, locale: string): string =>
  new Intl.DateTimeFormat(locale, {day: 'numeric', month: 'long'}).format(new Date(2000, month - 1, day));
