import Sanctus, {type SaintInfo} from 'sanctus';

export type {SaintInfo};
export const sanctus = new Sanctus();

export const saintsOfDay = (date: Date): SaintInfo[] => sanctus.getSaintsOfDay(date);
export const saintOfDay = (date: Date): SaintInfo | undefined => sanctus.getSaint(date);
