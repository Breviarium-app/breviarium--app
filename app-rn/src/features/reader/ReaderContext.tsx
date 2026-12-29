import {
  type ComponentRef,
  createContext,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import {type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, ScrollView, View} from 'react-native';
import {useFocusEffect} from 'expo-router';
import {useSettingsStore} from '@/features/settings/settingsStore';
import {showToast} from '@/lib/toast';
import {translate} from '@/i18n/translate';
import {TextToSpeechService} from '@/lib/tts';
import {cleanForSpeech, splitIntoPieces} from './speechText';
import {resetReaderStore, useReaderStore} from './readerStore';

/** A piece of text on the page that the reader tools (speech, table of contents) know about. */
interface Block {
  id: string;
  text: string;
  heading: boolean;
  /** Times it is spoken in a row (a decade's Hail Mary is shown once with a ×10 badge) */
  repeat: number;
  ref: RefObject<ViewRef | null>;
  order: number;
}

interface Chunk {
  blockId: string;
  text: string;
  section: string;
}

export interface ReaderApi {
  scrollRef: RefObject<ScrollRef | null>;
  contentRef: RefObject<ViewRef | null>;
  /** Spread on the page's ScrollView */
  scrollProps: {
    ref: RefObject<ScrollRef | null>;
    scrollEventThrottle: number;
    onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
    onLayout: (event: LayoutChangeEvent) => void;
    onContentSizeChange: (width: number, height: number) => void;
  };
  register: (block: Omit<Block, 'order'>) => () => void;
  /** Headings in page order, with their offset from the top of the content */
  headings: () => Promise<{id: string; label: string; y: number}[]>;
  /** Bumps whenever the headings of the page change (a section appears or goes away) */
  headingsVersion: number;
  scrollY: RefObject<number>;
  viewportHeight: RefObject<number>;
  onScrolled: (listener: (y: number) => void) => () => void;
  scrollToY: (y: number, animated?: boolean) => void;
  speech: {toggle: () => void; skip: (direction: -1 | 1) => void; stop: () => void; cycleRate: () => void};
  autoScroll: {toggle: () => void; stop: () => void};
}

type ViewRef = ComponentRef<typeof View>;
type ScrollRef = ComponentRef<typeof ScrollView>;

const ReaderContext = createContext<ReaderApi | null>(null);
export const useReader = () => useContext(ReaderContext);

// Space the player and tab bar take at the bottom, and the header at the top
const BOTTOM_OBSTRUCTION = 150;
const TOP_OBSTRUCTION = 90;
export const RATE_STEPS = [0.8, 1, 1.2, 1.5, 2];

/** Registers a paragraph or heading with the surrounding reader. Returns the ref to put on the Text, and whether it is being read aloud. */
export function useReaderBlock({text, heading = false, repeat = 1, skip = false}: {text: string; heading?: boolean; repeat?: number; skip?: boolean}) {
  const reader = useReader();
  const id = useId();
  const ref = useRef<ViewRef | null>(null);
  useEffect(() => {
    if (!reader || skip || !text.trim()) return;
    return reader.register({id, text, heading, repeat, ref});
  }, [reader, id, text, heading, repeat, skip]);
  const reading = useReaderStore(state => state.activeId === id);
  return {ref, reading};
}

/** Holds what the reading tools need from a prayer page: its scroll view, its text blocks, speech and auto-scroll. */
export function ReaderProvider({children}: {children: ReactNode}) {
  const scrollRef = useRef<ScrollRef | null>(null);
  const contentRef = useRef<ViewRef | null>(null);
  const blocks = useRef(new Map<string, Block>());
  const counter = useRef(0);
  const scrollY = useRef(0);
  const viewportHeight = useRef(0);
  const contentHeight = useRef(0);
  const listeners = useRef(new Set<(y: number) => void>());
  const [headingsVersion, setHeadingsVersion] = useState(0);
  const versionTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Sections come and go (Memoria/Feria, optional Oficio or Evangelio): re-read them after the page settles
  const bumpHeadings = () => {
    clearTimeout(versionTimer.current);
    versionTimer.current = setTimeout(() => setHeadingsVersion(version => version + 1), 120);
  };

  const register = useCallback((block: Omit<Block, 'order'>) => {
    blocks.current.set(block.id, {...block, order: counter.current++});
    if (block.heading) bumpHeadings();
    return () => {
      blocks.current.delete(block.id);
      if (block.heading) bumpHeadings();
    };
  }, []);

  const measure = (block: Block) =>
    new Promise<number>(resolve => {
      const node = block.ref.current;
      const content = contentRef.current;
      if (!node || !content) return resolve(Number.POSITIVE_INFINITY);
      node.measureLayout(content as never, (_x, y) => resolve(y), () => resolve(Number.POSITIVE_INFINITY));
    });

  const ordered = async () => {
    const positioned = await Promise.all([...blocks.current.values()].map(async block => ({block, y: await measure(block)})));
    return positioned.filter(item => Number.isFinite(item.y)).sort((a, b) => a.y - b.y || a.block.order - b.block.order);
  };

  const headings = useCallback(async () => (await ordered()).filter(item => item.block.heading).map(({block, y}) => ({id: block.id, label: cleanForSpeech(block.text), y})), []);

  const scrollToY = useCallback((y: number, animated = true) => {
    scrollRef.current?.scrollTo({y: Math.max(0, y), animated});
  }, []);

  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = event.nativeEvent.contentOffset.y;
    listeners.current.forEach(listener => listener(scrollY.current));
  }, []);

  /* ---------------------------------- text to speech --------------------------------- */

  const chunks = useRef<Chunk[]>([]);
  // Bumped on every pause/stop/jump so a pending utterance that resolves late doesn't advance the reading
  const session = useRef(0);
  const store = useReaderStore;
  const lang = () => useSettingsStore.getState().settings.language;

  const collect = async (): Promise<Chunk[]> => {
    const result: Chunk[] = [];
    let section = '';
    for (const {block} of await ordered()) {
      if (block.heading) section = cleanForSpeech(block.text);
      const pieces = splitIntoPieces(block.text).map(piece => ({blockId: block.id, text: piece.text, section}));
      for (let i = 0; i < block.repeat; i++) result.push(...pieces);
    }
    return result;
  };

  // Keeps the paragraph being read in the upper part of the screen
  const follow = async (blockId: string) => {
    const block = blocks.current.get(blockId);
    if (!block) return;
    const y = await measure(block);
    if (!Number.isFinite(y)) return;
    const top = scrollY.current + TOP_OBSTRUCTION;
    const bottom = scrollY.current + viewportHeight.current - BOTTOM_OBSTRUCTION;
    if (y >= top && y <= bottom) return;
    scrollToY(y - (TOP_OBSTRUCTION + (viewportHeight.current - TOP_OBSTRUCTION - BOTTOM_OBSTRUCTION) / 4));
  };

  const highlight = (chunk: Chunk | undefined) => {
    if (!chunk) return store.setState({activeId: null});
    store.setState({activeId: chunk.blockId, section: chunk.section});
    void follow(chunk.blockId);
  };

  const stop = () => {
    const wasActive = store.getState().speech !== 'idle';
    session.current++;
    chunks.current = [];
    store.setState({speech: 'idle', index: 0, total: 0, section: '', activeId: null});
    if (wasActive) void TextToSpeechService.stop();
  };

  const read = async (current: number) => {
    while (current === session.current && store.getState().index < chunks.current.length) {
      const chunk = chunks.current[store.getState().index];
      highlight(chunk);
      await TextToSpeechService.speak(chunk.text);
      if (current !== session.current) return;
      store.setState(state => ({index: state.index + 1}));
    }
    if (current === session.current) stop();
  };

  const speakFromCurrent = () => {
    store.setState({speech: 'playing', total: chunks.current.length});
    void read(++session.current).catch(error => {
      console.error('Error reading text aloud:', error);
      stop();
      showToast(translate(lang(), 'tts.error'));
    });
  };

  const toggle = () => {
    const {speech} = store.getState();
    if (speech === 'playing') {
      session.current++;
      store.setState({speech: 'paused'});
      void TextToSpeechService.stop();
    } else if (speech === 'paused') {
      void (async () => {
        const paused = chunks.current[store.getState().index];
        // Rebuild: the text may have changed while paused (another hymn, Latin, etc.)
        const rebuilt = await collect();
        if (!rebuilt.length) return stop();
        const same = rebuilt.findIndex(chunk => chunk.blockId === paused?.blockId && chunk.text === paused?.text);
        const sameBlock = rebuilt.findIndex(chunk => chunk.blockId === paused?.blockId);
        chunks.current = rebuilt;
        store.setState({index: same >= 0 ? same : sameBlock >= 0 ? sameBlock : Math.min(store.getState().index, rebuilt.length - 1)});
        speakFromCurrent();
      })();
    } else {
      void (async () => {
        // The whole page is read, from the top
        autoScroll.stop();
        const built = await collect();
        if (!built.length) return;
        chunks.current = built;
        store.setState({index: 0});
        speakFromCurrent();
      })();
    }
  };

  const skip = (direction: -1 | 1) => {
    const target = store.getState().index + direction;
    if (target < 0 || target >= chunks.current.length) return;
    store.setState({index: target});
    highlight(chunks.current[target]);
    // Speaking again flushes the current utterance
    if (store.getState().speech === 'playing') speakFromCurrent();
  };

  const cycleRate = () => {
    const rate = useSettingsStore.getState().settings.ttsRate;
    useSettingsStore.getState().update({ttsRate: RATE_STEPS.find(step => step > rate + 0.01) ?? RATE_STEPS[0]});
  };

  /* ------------------------------------ auto scroll ------------------------------------ */

  const frame = useRef<number | null>(null);
  const accumulator = useRef(0);
  const position = useRef(0);

  const stopAutoScroll = () => {
    accumulator.current = 0;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    if (store.getState().autoScrolling) store.setState({autoScrolling: false});
  };

  const autoScroll = {
    stop: stopAutoScroll,
    toggle: () => {
      if (store.getState().autoScrolling) return stopAutoScroll();
      store.setState({autoScrolling: true});
      accumulator.current = 0;
      position.current = scrollY.current;
      const step = () => {
        const speed = useSettingsStore.getState().settings.autoScrollSpeed;
        accumulator.current += speed / 33;
        if (accumulator.current >= 1) {
          const pixels = Math.floor(accumulator.current);
          position.current += pixels;
          accumulator.current -= pixels;
          scrollToY(position.current, false);
        }
        if (position.current + viewportHeight.current >= contentHeight.current - 10) return stopAutoScroll();
        frame.current = requestAnimationFrame(step);
      };
      frame.current = requestAnimationFrame(step);
    },
  };

  /* ---------------------------------------- wiring --------------------------------------- */

  // Restart the current piece so a new speed, pitch or voice is heard straight away
  useEffect(
    () =>
      useSettingsStore.subscribe((state, previous) => {
        const a = state.settings;
        const b = previous.settings;
        if (store.getState().speech === 'playing' && (a.ttsRate !== b.ttsRate || a.ttsPitch !== b.ttsPitch || a.ttsVoice !== b.ttsVoice)) speakFromCurrent();
        if (!a.showTextToSpeech && b.showTextToSpeech) stop();
      }),
    [],
  );

  // Ionic kept pages mounted when navigating forward, and so does the stack here: stop when the page is left
  const [focused, setFocused] = useState(true);
  useFocusEffect(useCallback(() => {
    setFocused(true);
    return () => setFocused(false);
  }, []));
  useEffect(() => {
    if (!focused) {
      stop();
      stopAutoScroll();
    }
  }, [focused]);

  useEffect(() => () => {
    stop();
    stopAutoScroll();
    resetReaderStore();
    clearTimeout(versionTimer.current);
  }, []);

  const api = useMemo<ReaderApi>(
    () => ({
      scrollRef,
      contentRef,
      scrollProps: {
        ref: scrollRef,
        scrollEventThrottle: 16,
        onScroll,
        onLayout: event => { viewportHeight.current = event.nativeEvent.layout.height; },
        onContentSizeChange: (_width, height) => { contentHeight.current = height; },
      },
      register,
      headings,
      headingsVersion,
      scrollY,
      viewportHeight,
      onScrolled: listener => {
        listeners.current.add(listener);
        return () => listeners.current.delete(listener);
      },
      scrollToY,
      speech: {toggle, skip, stop, cycleRate},
      autoScroll,
    }),
    [headingsVersion],
  );

  return (
    <ReaderContext.Provider value={api}>{children}</ReaderContext.Provider>
  );
}
