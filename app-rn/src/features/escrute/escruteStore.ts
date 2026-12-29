import {create} from 'zustand';
import {storage} from '@/lib/storage';
import {debounce} from '@/lib/debounce';
import {uuid} from '@/lib/uuid';
import {useAccountStore} from '@/features/account/accountStore';
import {branchTip, type Escrute, findLecture, type Lecture, pathTo, rootLecture, subtreeIds} from './escrute';
import type {Passage} from './reference';
import {createEscrute, deleteEscrute, getEscrutes, replaceEscrutes, updateEscrute} from './api';

const STORAGE_KEY = 'escrutes.v1';
const ONGOING_KEY = 'escrutes.ongoing.v1';

/** An escrute being read in the Bible: jumps made through cross-references are added to it until it is finished */
interface Ongoing {
  escruteId: string;
  /** Lecture being read now; the next jump hangs from it */
  lectureId: string;
  /** Deepest lecture of the current branch, so stepping back keeps the steps ahead in the trail */
  tipId: string;
}

interface EscruteState {
  escrutes: Escrute[];
  ongoing: Ongoing | null;
  loaded: boolean;
  load: () => Promise<void>;
  find: (id: string) => Escrute | undefined;
  create: (title: string, passage: Passage) => Escrute;
  rename: (id: string, title: string) => void;
  remove: (id: string) => void;
  addLecture: (escruteId: string, parentId: string, passage: Passage, fromVerse?: string) => Lecture | undefined;
  updateNote: (escruteId: string, lectureId: string, note: string) => void;
  /** Removes a lecture and every jump made from it. The starting lecture cannot be removed. */
  removeLecture: (escruteId: string, lectureId: string) => void;
  start: (title: string, passage: Passage) => Escrute;
  /** Reads on from any lecture of any escrute, which becomes the ongoing one */
  resume: (escruteId: string, lectureId: string) => void;
  /** Adds a jump from the lecture being read and makes it the current one */
  follow: (passage: Passage, fromVerse?: string) => Lecture | undefined;
  goTo: (lectureId: string) => void;
  /** Stops adding jumps to the ongoing escrute; it stays as it is, with no status of its own */
  finish: () => void;
  syncOnSignIn: () => Promise<void>;
}

const signedIn = () => useAccountStore.getState().signedIn;
const touch = (escrute: Escrute): Escrute => ({...escrute, updatedAt: new Date().toISOString()});

let touchedId: string | null = null;

export const useEscruteStore = create<EscruteState>((set, get) => {
  const persist = () => {
    void storage.set(STORAGE_KEY, get().escrutes);
    void storage.set(ONGOING_KEY, get().ongoing);
  };
  const ready = async () => {
    if (!get().loaded) await get().load();
  };
  const replace = (id: string, change: (escrute: Escrute) => Escrute) => {
    set({escrutes: get().escrutes.map(escrute => (escrute.id === id ? touch(change(escrute)) : escrute))});
    persist();
  };

  // addLecture/updateNote can fire on every keystroke (note fields), so pushes are debounced
  // and keyed by "whichever escrute was last touched" rather than one request per call.
  const pushTouched = debounce(() => {
    const escrute = touchedId ? get().find(touchedId) : undefined;
    if (!signedIn() || !escrute) return;
    updateEscrute({id: escrute.id, title: escrute.title, lectures: escrute.lectures}).catch(error => console.error('Error syncing escrute:', error));
  }, 1000);
  const scheduleSync = (id: string) => {
    touchedId = id;
    pushTouched();
  };

  return {
    escrutes: [],
    ongoing: null,
    loaded: false,
    async load() {
      const [saved, ongoing] = await Promise.all([storage.get<Escrute[]>(STORAGE_KEY), storage.get<Ongoing | null>(ONGOING_KEY)]);
      // Anything started while loading is kept
      set(state => ({escrutes: [...(saved ?? []), ...state.escrutes], ongoing: state.ongoing ?? ongoing ?? null, loaded: true}));
    },
    find: id => get().escrutes.find(escrute => escrute.id === id),
    create(title, passage) {
      const now = new Date().toISOString();
      const root: Lecture = {id: uuid(), parentId: null, passage, note: '', createdAt: now};
      const escrute: Escrute = {id: uuid(), title, lectures: [root], createdAt: now, updatedAt: now};
      set({escrutes: [...get().escrutes, escrute]});
      persist();
      // A new escrute needs creating remotely, not patching: fire-and-forget, same best-effort spirit as the rest.
      if (signedIn()) createEscrute({id: escrute.id, title, lectures: escrute.lectures}).catch(error => console.error('Error syncing new escrute:', error));
      return escrute;
    },
    rename(id, title) {
      replace(id, escrute => ({...escrute, title}));
      scheduleSync(id);
    },
    remove(id) {
      set({escrutes: get().escrutes.filter(escrute => escrute.id !== id)});
      if (get().ongoing?.escruteId === id) set({ongoing: null});
      persist();
      if (touchedId === id) touchedId = null;
      if (signedIn()) deleteEscrute(id).catch(error => console.error('Error syncing escrute deletion:', error));
    },
    addLecture(escruteId, parentId, passage, fromVerse) {
      const escrute = get().find(escruteId);
      if (!escrute || !findLecture(escrute, parentId)) return undefined;
      const lecture: Lecture = {id: uuid(), parentId, passage, fromVerse, note: '', createdAt: new Date().toISOString()};
      replace(escruteId, current => ({...current, lectures: [...current.lectures, lecture]}));
      scheduleSync(escruteId);
      return lecture;
    },
    updateNote(escruteId, lectureId, note) {
      const escrute = get().find(escruteId);
      if (!escrute || !findLecture(escrute, lectureId)) return;
      replace(escruteId, current => ({...current, lectures: current.lectures.map(lecture => (lecture.id === lectureId ? {...lecture, note} : lecture))}));
      scheduleSync(escruteId);
    },
    removeLecture(escruteId, lectureId) {
      const escrute = get().find(escruteId);
      const lecture = escrute && findLecture(escrute, lectureId);
      if (!escrute || !lecture?.parentId) return;
      const removed = subtreeIds(escrute, lectureId);
      replace(escruteId, current => ({...current, lectures: current.lectures.filter(l => !removed.has(l.id))}));
      scheduleSync(escruteId);
    },
    start(title, passage) {
      const escrute = get().create(title, passage);
      const root = rootLecture(escrute);
      set({ongoing: {escruteId: escrute.id, lectureId: root.id, tipId: root.id}});
      persist();
      return escrute;
    },
    resume(escruteId, lectureId) {
      const escrute = get().find(escruteId);
      if (!escrute || !findLecture(escrute, lectureId)) return;
      set({ongoing: {escruteId, lectureId, tipId: branchTip(escrute, lectureId)}});
      persist();
    },
    follow(passage, fromVerse) {
      const escrute = ongoingEscrute(get());
      const current = currentLecture(get());
      if (!escrute || !current) return undefined;
      const lecture = get().addLecture(escrute.id, current.id, passage, fromVerse);
      if (lecture) {
        set({ongoing: {escruteId: escrute.id, lectureId: lecture.id, tipId: lecture.id}});
        persist();
      }
      return lecture;
    },
    goTo(lectureId) {
      const {ongoing} = get();
      if (!ongoing) return;
      set({ongoing: {...ongoing, lectureId}});
      persist();
    },
    finish() {
      set({ongoing: null});
      persist();
    },
    // Pulls on sign-in: seeds the account from this device if it has none yet, otherwise applies what's stored
    // remotely (remote wins). `ongoing` is local-only and untouched - reasonable to differ per device.
    async syncOnSignIn() {
      await ready();
      try {
        const remote = await getEscrutes();
        if (remote.length === 0) {
          const local = get().escrutes;
          if (local.length) await replaceEscrutes(local.map(({id, title, lectures}) => ({id, title, lectures})));
        } else {
          set({escrutes: remote.map(item => ({id: item.id, title: item.title, lectures: item.lectures, createdAt: item.created_at, updatedAt: item.updated_at}))});
          persist();
        }
      } catch (error) {
        console.error('Error syncing escrutes:', error);
      }
    },
  };
});

export const ongoingEscrute = (state: EscruteState): Escrute | undefined => (state.ongoing ? state.escrutes.find(escrute => escrute.id === state.ongoing!.escruteId) : undefined);

/** Lectures from the start down to the tip of the current branch, and which one is being read */
export const escruteTrail = (state: EscruteState): {lectures: Lecture[]; index: number} => {
  const escrute = ongoingEscrute(state);
  if (!escrute || !state.ongoing) return {lectures: [], index: -1};
  // Lectures can be deleted from the escrute page meanwhile
  const current = findLecture(escrute, state.ongoing.lectureId) ?? rootLecture(escrute);
  const tip = findLecture(escrute, state.ongoing.tipId);
  const onBranch = tip && pathTo(escrute, tip.id).some(lecture => lecture.id === current.id);
  const lectures = pathTo(escrute, onBranch ? tip.id : current.id);
  return {lectures, index: lectures.findIndex(lecture => lecture.id === current.id)};
};

export const currentLecture = (state: EscruteState): Lecture | undefined => {
  const {lectures, index} = escruteTrail(state);
  return lectures[index];
};

/** Most recently touched first */
export const sortedEscrutes = (escrutes: Escrute[]) => [...escrutes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
