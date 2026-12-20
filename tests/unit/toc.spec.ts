import {describe, expect, test} from 'vitest'
import {activeIndex, HEADING_SELECTOR, nextHidden, tocEntries} from "../../src/modules/app/constants/toc"

const heading = (text: string) => ({textContent: text}) as unknown as HTMLElement
const root = (...texts: string[]) => ({querySelectorAll: () => texts.map(heading)}) as unknown as ParentNode

describe('tocEntries', () => {
    test('lists the headings in page order, with their whitespace collapsed', () => {
        const entries = tocEntries(root('  Himno ', 'Salmodia\n   ', 'Lectura  breve'))
        expect(entries.map(e => e.label)).toEqual(['Himno', 'Salmodia', 'Lectura breve'])
    })

    test('skips empty headings', () => {
        expect(tocEntries(root('Himno', '  ', '')).map(e => e.label)).toEqual(['Himno'])
    })

    test('only picks the section headings of a prayer', () => {
        expect(HEADING_SELECTOR).toBe('h4.title')
    })
})

describe('activeIndex', () => {
    test('is the last section that has reached the reading line', () => {
        expect(activeIndex([-400, -120, 50, 300, 700], 96)).toBe(2)
        expect(activeIndex([-10, 400, 900], 96)).toBe(0)
    })

    test('is the first section before any has been reached (top of the page)', () => {
        expect(activeIndex([200, 500, 900], 96)).toBe(0)
        expect(activeIndex([], 96)).toBe(0)
    })
})

describe('nextHidden', () => {
    test('hides when scrolling down and shows when scrolling up', () => {
        expect(nextHidden(40, false, 500)).toBe(true)
        expect(nextHidden(-40, true, 500)).toBe(false)
    })

    test('stays hidden when the scrolling stops (no movement)', () => {
        expect(nextHidden(0, true, 500)).toBe(true)
    })

    test('ignores jitter: it stays as it was', () => {
        expect(nextHidden(2, false, 500)).toBe(false)
        expect(nextHidden(-3, true, 500)).toBe(true)
    })

    test('is always shown at the top of the page', () => {
        expect(nextHidden(30, true, 0)).toBe(false)
        expect(nextHidden(30, false, 30)).toBe(false)
    })
})
