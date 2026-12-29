import {create} from 'zustand';

interface ReaderState {
  /** Text to speech: stopped, reading, or paused */
  speech: 'idle' | 'playing' | 'paused';
  /** Piece being read and how many there are, for the progress bar */
  index: number;
  total: number;
  /** Name of the part of the prayer being read: the last heading before the paragraph */
  section: string;
  /** Block (paragraph) highlighted while it is read */
  activeId: string | null;
  autoScrolling: boolean;
}

export const useReaderStore = create<ReaderState>(() => ({
  speech: 'idle',
  index: 0,
  total: 0,
  section: '',
  activeId: null,
  autoScrolling: false,
}));

export const resetReaderStore = () => useReaderStore.setState({speech: 'idle', index: 0, total: 0, section: '', activeId: null, autoScrolling: false});
