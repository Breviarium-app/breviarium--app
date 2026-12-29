import {describe, expect, test} from 'vitest';
import {normalizeSearch} from '../src/features/saints/search';

describe('normalizeSearch', () => {
  test('lowercases and strips diacritics', () => {
    expect(normalizeSearch('  José ')).toBe('jose');
    expect(normalizeSearch('Ángel')).toBe('angel');
  });
});
