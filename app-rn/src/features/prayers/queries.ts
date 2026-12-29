import {useQuery} from '@tanstack/react-query';
import {breviariumService as b} from './breviariumService';
import {toIsoDate, useDateStore} from '@/features/date/dateStore';
import {useTextsStore} from '@/features/texts/runtime';

export type PrayerKind = 'laudes' | 'vesperae' | 'tertia' | 'sexta' | 'nona' | 'officium' | 'completorium' | 'evangelium' | 'lectures';

const loaders = {
    laudes: (d: Date) => b.getLaudes(d),
    vesperae: (d: Date) => b.getVesperae(d),
    tertia: (d: Date) => b.getTertia(d),
    sexta: (d: Date) => b.getSexta(d),
    nona: (d: Date) => b.getNona(d),
    officium: (d: Date) => b.getOfficium(d),
    completorium: (d: Date) => b.getCompletorium(d),
    evangelium: (d: Date) => b.getEvangelium(d),
    lectures: (d: Date) => b.getLectures(d),
} as const;

type Loaded<K extends PrayerKind> = Awaited<ReturnType<(typeof loaders)[K]>>;

/** Day shown by a screen: the one in its route (shared links) or the one browsed from Home. */
export const useDay = (iso?: string): Date => {
    const selected = useDateStore(state => state.date);
    if (!iso) return selected;
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
};

// The dataset version is part of the key, so a texts update refetches what is on screen
export function usePrayer<K extends PrayerKind>(kind: K, date: Date) {
    const version = useTextsStore(state => state.version);
    return useQuery({
        queryKey: ['prayer', kind, toIsoDate(date), version],
        queryFn: () => loaders[kind](date) as Promise<Loaded<K>>,
        staleTime: Infinity,
    });
}

export function useLiturgyInfo(date: Date) {
    const version = useTextsStore(state => state.version);
    return useQuery({
        queryKey: ['liturgy', toIsoDate(date), version],
        queryFn: () => b.getLiturgyInformation(date),
        staleTime: Infinity,
    });
}

export function useInvitatoryPsalms() {
    return useQuery({queryKey: ['invitatory-psalms'], queryFn: () => b.getInvitatoriumPsalms(), staleTime: Infinity});
}

export function useInvitatory(date: Date) {
    return useQuery({queryKey: ['invitatory', toIsoDate(date)], queryFn: () => b.getInvitatorium(date), staleTime: Infinity});
}
