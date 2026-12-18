import {describe, expect, test} from 'vitest'
import {hasMassVariants, splitMasses} from "../../src/modules/app/constants/masses"

const row = (type: string) => ({type, ref: `ref ${type}`, texto: `texto ${type}`})

describe('splitMasses', () => {
    test('25 Dec: midnight (plain), dawn and day Masses, in order, prefixes removed', () => {
        const masses = splitMasses([
            row('CELEBRATION_GOSPEL'), row('CELEBRATION_SHORT_GOSPEL'), row('DAWN_GOSPEL'), row('DAWN_FIRSTLECTURE'),
            row('FIRSTLECTURE'), row('GOSPEL'), row('PSALM'),
        ], 'nativity_of_the_lord')
        expect(masses.map(m => m.key)).toEqual(['default', 'dawn', 'day'])
        expect(masses.map(m => m.labelKey)).toEqual(['massMidnight', 'massDawn', 'massDay'])
        expect(masses[2].lecturas.map(l => l.type)).toEqual(['GOSPEL', 'SHORT_GOSPEL'])
        expect(masses[1].lecturas.map(l => l.type)).toEqual(['GOSPEL', 'FIRSTLECTURE'])
    })

    test('24 Dec: the ferial morning Mass and the evening vigil', () => {
        const masses = splitMasses([row('GOSPEL'), row('VIGIL_GOSPEL'), row('VIGIL_SHORT_GOSPEL')], 'advent_december_24')
        expect(masses.map(m => m.labelKey)).toEqual(['massMorning', 'massVigil'])
        expect(masses[1].lecturas.map(l => l.type)).toEqual(['GOSPEL', 'SHORT_GOSPEL'])
    })

    test('days that only use CELEBRATION_ keep the old behaviour (no Mass mode)', () => {
        const lecturas = [row('FIRSTLECTURE'), row('CELEBRATION_FIRSTLECTURE'), row('GOSPEL')]
        expect(hasMassVariants(lecturas)).toBe(false)
        expect(splitMasses(lecturas, 'nativity_of_john_the_baptist')).toEqual([])
    })
})
