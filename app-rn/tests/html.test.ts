import {describe, expect, it} from 'vitest';
import {parseHtml, toPlainText} from '../src/lib/html';
import {formatText, formatPrayers} from '../src/features/prayers/formatText';
import {translate} from '../src/i18n/translate';

describe('parseHtml', () => {
  it('nests elements and decodes entities', () => {
    const nodes = parseHtml('a<span class="title-color">℟.&nbsp;x</span><br />b');
    expect(nodes).toHaveLength(4);
    expect(toPlainText(nodes)).toBe('a℟.\u00a0x\nb');
  });
  it('tolerates unclosed and stray tags', () => {
    expect(toPlainText(parseHtml('</i>a<i>b'))).toBe('ab');
  });
  it('reads quoted attributes', () => {
    const [, link] = parseHtml("x <a href='mailto:a@b.c'>mail</a>") as any[];
    expect(link.href).toBe('mailto:a@b.c');
  });
});

describe('formatText', () => {
  it('colors rubrics and keeps line breaks', () => {
    expect(formatText('℟. Amén\nfin')).toBe('<span class="title-color">℟.</span> Amén<br />fin');
  });
  it('reports missing content', () => {
    expect(formatText(undefined)).toContain('Elemento no encontrado');
  });
  it('italicises preces', () => {
    expect(formatPrayers('_x_')).toBe('<br/>&nbsp;&nbsp;<i>x</i>');
  });
});

describe('translate', () => {
  it('interpolates and pluralizes', () => {
    expect(translate('es', 'saints.results_count', {n: 1})).toBe('1 resultado');
    expect(translate('es', 'saints.results_count', {n: 3})).toBe('3 resultados');
  });
  it('falls back to the key', () => {
    expect(translate('es', 'nope.missing')).toBe('nope.missing');
  });
});
