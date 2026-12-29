import {describe, expect, test} from 'vitest'
import {activeIndex, nextHidden} from "../src/features/reader/toc"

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
