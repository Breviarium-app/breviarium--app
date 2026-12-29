import es from './es.json';
import en from './en.json';

/**
 * Tiny vue-i18n compatible translator, so the locale files are shared as they are:
 * `{name}` interpolation and `a | b | c` pluralization (picked with the `n` param).
 */
export type Locale = 'es' | 'en';
export const LOCALES: Locale[] = ['es', 'en'];
const messages: Record<Locale, Record<string, unknown>> = {es, en};

export type Params = Record<string, string | number>;

const lookup = (locale: Locale, key: string): string | undefined => {
  let node: unknown = messages[locale];
  for (const part of key.split('.')) {
    if (node && typeof node === 'object' && part in node) node = (node as Record<string, unknown>)[part];
    else return undefined;
  }
  return typeof node === 'string' ? node : undefined;
};

const choose = (message: string, n: number): string => {
  const choices = message.split(' | ').map(choice => choice.trim());
  if (choices.length === 1) return message;
  if (choices.length === 2) return choices[n === 1 ? 0 : 1];
  return choices[Math.min(n === 0 ? 0 : n === 1 ? 1 : 2, choices.length - 1)];
};

export const translate = (locale: Locale, key: string, params?: Params): string => {
  const raw = lookup(locale, key) ?? lookup('es', key);
  if (raw === undefined) return key;
  const message = typeof params?.n === 'number' ? choose(raw, params.n) : raw;
  return params ? message.replace(/\{(\w+)}/g, (_, name) => String(params[name] ?? `{${name}}`)) : message;
};


/** A list of strings (`tm()` in vue-i18n), e.g. the diary prompts. */
export const translateList = (locale: Locale, key: string): string[] => {
  for (const code of [locale, 'es'] as Locale[]) {
    let node: unknown = messages[code];
    for (const part of key.split('.')) node = node && typeof node === 'object' ? (node as Record<string, unknown>)[part] : undefined;
    if (Array.isArray(node)) return node.filter((item): item is string => typeof item === 'string');
  }
  return [];
};
