// Days with several Masses (24 Dec, 25 Dec) keep every Mass in ONE lectures entry; the type prefix
// tells them apart (see breviarium--site-compare README, "Christmas Masses"):
//
//   (none)         first / default Mass   25 Dec: Misa de medianoche · 24 Dec: Misa de la mañana (feria)
//   VIGIL_         24 Dec: Misa vespertina de Navidad
//   DAWN_          25 Dec: Misa de la aurora
//   CELEBRATION_   25 Dec: Misa del día
//
// Other days that use CELEBRATION_ (a vigil + a day Mass of a saint, say) keep the old "Opción 1/2"
// behaviour: Mass mode only starts when a VIGIL_ or DAWN_ type is present.

export type MassKey = "default" | "vigil" | "dawn" | "day";

export interface MassLecture {
    ref: string;
    texto: string;
    type: string;
}

export interface Mass {
    key: MassKey;
    /** locale key of the label */
    labelKey: string;
    /** the Mass's readings, with the prefix removed from `type` (VIGIL_GOSPEL -> GOSPEL) */
    lecturas: MassLecture[];
}

const PREFIXES: [string, MassKey][] = [
    ["VIGIL_", "vigil"],
    ["DAWN_", "dawn"],
    ["CELEBRATION_", "day"],
];
const ORDER: MassKey[] = ["default", "vigil", "dawn", "day"];

export const hasMassVariants = (lecturas: MassLecture[]): boolean => lecturas.some(l => l.type.startsWith("VIGIL_") || l.type.startsWith("DAWN_"));

function labelKey(key: MassKey, id?: string): string {
    if (key === "vigil") return "massVigil";
    if (key === "dawn") return "massDawn";
    if (key === "day") return "massDay";
    return id === "nativity_of_the_lord" ? "massMidnight" : "massMorning";
}

/** Splits a day's readings into its Masses. Returns [] when the day has no Mass variants. */
export function splitMasses(lecturas: MassLecture[], id?: string): Mass[] {
    if (!hasMassVariants(lecturas)) return [];
    const byKey = new Map<MassKey, MassLecture[]>();
    for (const l of lecturas) {
        const prefix = PREFIXES.find(([p]) => l.type.startsWith(p));
        const key: MassKey = prefix ? prefix[1] : "default";
        const type = prefix ? l.type.slice(prefix[0].length) : l.type;
        if (!byKey.has(key)) byKey.set(key, []);
        byKey.get(key)!.push({...l, type});
    }
    return ORDER.filter(k => byKey.has(k)).map(k => ({key: k, labelKey: labelKey(k, id), lecturas: byKey.get(k)!}));
}
