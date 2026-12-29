export type ThemeName = 'light' | 'paper' | 'moon' | 'dark';

export interface Palette {
  dark: boolean;
  background: string;
  card: string;
  text: string;
  border: string;
  primary: string;
  tabIcon: string;
}

/** Same values as the CSS variables of the Vue app (src/style.css). */
export const palettes: Record<ThemeName, Palette> = {
  light: {dark: false, background: '#f8f9fb', card: '#e9ebed', text: '#000000', border: '#e8e8e8', primary: '#be4747', tabIcon: '#666666'},
  paper: {dark: false, background: '#f5e6d3', card: '#e1d0ba', text: '#2c1810', border: '#d4b594', primary: '#b1773c', tabIcon: '#85613d'},
  moon: {dark: true, background: '#0b1624', card: '#13223a', text: '#f3ecdd', border: '#2a3a52', primary: '#ec806b', tabIcon: '#b8ad9c'},
  dark: {dark: true, background: '#121212', card: '#222222', text: '#ffffff', border: '#272727', primary: '#be4747', tabIcon: '#989898'},
};

/** Red used for rubrics (℣ ℟ Ant.) in every theme, as `.title-color` did. */
export const RUBRIC_COLOR = '#be4747';

export const fonts = {
  regular: 'NotoSerif_400Regular',
  italic: 'NotoSerif_400Regular_Italic',
  bold: 'NotoSerif_600SemiBold',
  boldItalic: 'NotoSerif_600SemiBold_Italic',
} as const;

/** `#rrggbb` with an alpha (0-1), e.g. for the highlight of the paragraph being read aloud. */
export const withAlpha = (hex: string, alpha: number): string => {
  const value = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map(i => parseInt(value.slice(i, i + 2), 16));
  return `rgba(${r},${g},${b},${alpha})`;
};
