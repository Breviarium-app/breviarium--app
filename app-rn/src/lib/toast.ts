import {create} from 'zustand';

interface ToastState {
  message: string | null;
  id: number;
}

export const useToastStore = create<ToastState>(() => ({message: null, id: 0}));

let timer: ReturnType<typeof setTimeout> | undefined;

/** Short message at the bottom of the screen (the Ionic toast of the Vue app). */
export function showToast(message: string, duration = 2500) {
  clearTimeout(timer);
  useToastStore.setState(state => ({message, id: state.id + 1}));
  timer = setTimeout(() => useToastStore.setState({message: null}), duration);
}
