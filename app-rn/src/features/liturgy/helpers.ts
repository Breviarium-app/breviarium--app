import type {LiturgyInformationOutput} from 'breviarium';
import {DAYS_SPANISH, MONTH_SPANISH} from './months';
import {LiturgicalColors, LiturgicalPeriods, LiturgicalSeasons, Ranks, RANKS_SPANISH} from './types';

export type HourKey = 'Laudes' | 'Tercia' | 'Sexta' | 'Nona' | 'Vesperae' | 'Completorium';

/** The hour of prayer that corresponds to the time of the day. */
export const currentLiturgyHour = (now: Date = new Date()): HourKey => {
    const hour = now.getHours();
    if (hour < 3) return 'Completorium';
    if (hour < 10) return 'Laudes';
    if (hour < 12) return 'Tercia';
    if (hour < 15) return 'Sexta';
    if (hour < 18) return 'Nona';
    if (hour < 22) return 'Vesperae';
    return 'Completorium';
};

/** Rosary mysteries of the day of the week. */
export const rosaryMysteriesFor = (date: Date = new Date()): 'joyful' | 'sorrowful' | 'glorious' | 'luminous' =>
    (['glorious', 'joyful', 'sorrowful', 'glorious', 'luminous', 'sorrowful', 'joyful'] as const)[date.getDay()];

export const buildLocalDate = (date: Date): string =>
    `${DAYS_SPANISH[date.getDay()]} ${date.getDate()} de ${MONTH_SPANISH[date.getMonth()]}`;

export function getHexLiturgicalColor(color: string | undefined): string {
    switch (color) {
        case LiturgicalColors.GREEN: return LiturgicalColors.GREEN_C;
        case LiturgicalColors.PURPLE: return LiturgicalColors.PURPLE_C;
        case LiturgicalColors.ROSE: return LiturgicalColors.ROSE_C;
        case LiturgicalColors.BLUE: return LiturgicalColors.BLUE_C;
        case LiturgicalColors.RED: return LiturgicalColors.RED_C;
        default: return LiturgicalColors.WHITE_C;
    }
}

type Info = Pick<LiturgyInformationOutput, 'seasons' | 'periods' | 'rank'> | undefined;

export const isEaster = (info: Info) => !!info?.seasons?.includes(LiturgicalSeasons.EASTER);
export const isTriduum = (info: Info) => !!info?.seasons?.includes(LiturgicalSeasons.PASCHAL_TRIDUUM);
export const isInAlbis = (info: Info) => !!info?.periods?.includes(LiturgicalPeriods.EASTER_OCTAVE);
export const isLent = (info: Info) => !!info?.seasons?.includes(LiturgicalSeasons.LENT);
export const isOrdinaryTime = (info: Info) => !!info?.seasons?.includes(LiturgicalSeasons.ORDINARY_TIME);

/** Te Deum is sung on solemnities, feasts, Sundays outside Lent and in Christmas time. */
export function showTeDeum(info: Info): boolean {
    const season = info?.seasons?.[0];
    const rank = info?.rank ?? '';
    if (season === LiturgicalSeasons.CHRISTMAS_TIME) return true;
    if (rank === Ranks.Solemnity || rank === Ranks.Feast) return true;
    return rank === Ranks.Sunday && season !== LiturgicalSeasons.LENT;
}

export function rankTranslate(rankCode: string | undefined): string {
    switch (rankCode) {
        case Ranks.Solemnity: return RANKS_SPANISH.Solemnity;
        case Ranks.Feast: return RANKS_SPANISH.Feast;
        case Ranks.Sunday: return RANKS_SPANISH.Sunday;
        case Ranks.Memorial: return RANKS_SPANISH.Memorial;
        case Ranks.OptionalMemorial: return RANKS_SPANISH.OptionalMemorial;
        default: return RANKS_SPANISH.Ferial;
    }
}
