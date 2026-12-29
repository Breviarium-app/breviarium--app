import {create} from 'zustand';

/** Day being browsed from Home; the prayers opened from there are the ones of this day. */
interface DateState {
    date: Date;
    setDate: (date: Date) => void;
    reset: () => void;
}

export const useDateStore = create<DateState>(set => ({
    date: new Date(),
    setDate: date => set({date}),
    reset: () => set({date: new Date()}),
}));

export const pad = (n: number) => String(n).padStart(2, '0');
export const toIsoDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseIsoDate = (s: string) => {
    const [y, m, d] = s.split('T')[0].split('-').map(Number);
    return new Date(y, m - 1, d);
};
export const sameDay = (a: Date, b: Date) => toIsoDate(a) === toIsoDate(b);
