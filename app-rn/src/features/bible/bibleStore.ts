import {Bible} from 'bible-core';
import {create} from 'zustand';
import {storage} from '@/lib/storage';
import {normalizeSearch} from '@/features/saints/search';

export type BibleBookMeta = {
  name: string;
  abbreviation: string;
  testament: 'old' | 'new';
  chapters: number;
  verses: number;
  searchKey: string;
};

export type BibleCrossReference = {
  label: string;
  target: {book: string; chapter: number; verse: number | null; to: number | null} | null;
};

export type BiblePosition = {book: string; chapter: number};

const LAST_READ_KEY = 'bible.lastRead';

const bibleLibrary = new Bible();
const allBible = bibleLibrary.bible as Record<string, any>;
const keys = Object.keys(allBible);

const romanToArabic = (name: string) => name.replace(/^(III|II|I) /, numeral => `${numeral.trim().length} `);

export const books: BibleBookMeta[] = keys.map(name => {
  const book = allBible[name];
  return {
    name,
    abbreviation: book.abreviacion,
    testament: book.testamento === 'Nuevo' ? 'new' : 'old',
    chapters: book.ctd_chapters,
    verses: book.ctd_verses,
    searchKey: normalizeSearch(`${name} ${romanToArabic(name)} ${book.abreviacion}`),
  };
});

const booksByAbbreviation = new Map(books.map(book => [book.abbreviation, book]));

/** Raw book of the Bible data (chapters with their verses) */
export const getBook = (name: string): any => allBible[name];

export const getBookMeta = (name: string): BibleBookMeta | undefined => books.find(book => book.name === name);

export const searchBooks = (query: string): BibleBookMeta[] => {
  const normalized = normalizeSearch(query);
  return normalized ? books.filter(book => book.searchKey.includes(normalized)) : books;
};

const getChapter = (name: string, number: number): {verses?: Record<string, string>} | undefined => allBible[name]?.chapters?.[number - 1];

/** Verses of a chapter in order, with their cross references. */
export const getVerses = (name: string, number: number) =>
  Object.entries(getChapter(name, number)?.verses ?? {})
    .map(([verse, text]) => ({number: Number(verse), text, references: getCrossReferences(name, number, Number(verse))}))
    .sort((a, b) => a.number - b.number);

export const getVerseText = (bookName: string, chapter: number, verse: number): string | undefined => getChapter(bookName, chapter)?.verses?.[String(verse)];

/** Crosses book boundaries so reading can continue from Génesis 50 to Éxodo 1. */
export const getAdjacentChapter = (name: string, chapter: number, step: 1 | -1): BiblePosition | undefined => {
  const index = books.findIndex(book => book.name === name);
  if (index === -1) return undefined;
  const target = chapter + step;
  if (target >= 1 && target <= books[index].chapters) return {book: name, chapter: target};
  const neighbour = books[index + step];
  if (!neighbour) return undefined;
  return {book: neighbour.name, chapter: step === 1 ? 1 : neighbour.chapters};
};

/** Parallel passages; `target` is null when the passage is not in this Bible. */
export const getCrossReferences = (bookName: string, chapter: number, verse: number): BibleCrossReference[] => {
  const abbreviation = getBookMeta(bookName)?.abbreviation;
  if (!abbreviation) return [];
  const versiculum = {b: abbreviation, c: String(chapter), v: String(verse)};
  const labels = bibleLibrary.getCrossReferences(versiculum);
  return bibleLibrary.getCrossReferenceDetails(versiculum).map((detail: any, index: number) => {
    const target = booksByAbbreviation.get(detail.book);
    const targetChapter = Number(detail.chapter);
    const firstVerse = parseInt(detail.verses?.[0]?.from ?? '', 10);
    const lastVerse = parseInt(detail.verses?.[0]?.to ?? '', 10);
    const valid = !!target && targetChapter >= 1 && targetChapter <= target.chapters;
    return {
      // The library writes chapter:verse; Spanish citations use a comma (Jn 1,1-3).
      label: (labels[index] ?? detail.book).replace(/:/g, ','),
      target: valid ? {book: target.name, chapter: targetChapter, verse: firstVerse || null, to: lastVerse || null} : null,
    };
  });
};

interface LastReadState {
  lastRead: BiblePosition | null;
  load: () => Promise<void>;
  setLastRead: (position: BiblePosition) => void;
}

/** Where the reader stopped, to offer "continue reading". */
export const useBibleStore = create<LastReadState>(set => ({
  lastRead: null,
  async load() {
    set({lastRead: (await storage.get<BiblePosition>(LAST_READ_KEY)) ?? null});
  },
  setLastRead(position) {
    set({lastRead: position});
    void storage.set(LAST_READ_KEY, position);
  },
}));
