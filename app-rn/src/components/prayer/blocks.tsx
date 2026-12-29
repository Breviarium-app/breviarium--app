import {Children, type ReactNode} from 'react';
import {StyleSheet, Text, View} from 'react-native';
import {RichText} from '@/components/RichText';
import {Segmented} from '@/components/Segmented';
import {useSettings, useSettingsStore} from '@/features/settings/settingsStore';
import {formatText} from '@/features/prayers/formatText';
import {useT} from '@/i18n';
import {fonts, RUBRIC_COLOR, withAlpha} from '@/theme/themes';
import {useReaderBlock} from '@/features/reader/ReaderContext';
import {useTheme} from '@/theme/ThemeProvider';
import {useReaderScale} from './ReaderScale';

/** Section title in the rubric color ("h4.title.title-color"). */
export function Title({children}: {children: ReactNode}) {
  const {unit} = useReaderScale();
  const theme = useTheme();
  // Section titles are what the table of contents lists, and the part named while reading aloud
  const label = Children.toArray(children).filter((child): child is string | number => typeof child === 'string' || typeof child === 'number').join('');
  const {ref, reading} = useReaderBlock({text: label, heading: true});
  return (
    <Text ref={ref} selectable style={[styles.title, {fontSize: unit * 1.2 * 1.17, lineHeight: unit * 1.4}, reading && {backgroundColor: withAlpha(theme.primary, 0.2)}]}>
      {children}
    </Text>
  );
}

/** Paragraph of liturgy text. `html` may use the markup of formatText(). */
export function P({html, align, style}: {html: string; align?: 'center' | 'right'; style?: object}) {
  return <RichText html={html} style={[styles.p, align && {textAlign: align}, style]}/>;
}

/** Formats raw dataset text (rubrics, italics, line breaks) as a paragraph. */
export function T({text, align, rubric}: {text: string | undefined; align?: 'center' | 'right'; /** Red, like a psalm or reading reference */ rubric?: boolean}) {
  return <P html={formatText(text)} align={align} style={rubric ? {color: RUBRIC_COLOR} : undefined}/>;
}

/** Paragraph that starts with a rubric label, e.g. "Ant. 1." */
export function Labeled({label, html}: {label: string; html: string}) {
  return <P html={`<span class="title-color">${label} </span>${html}`}/>;
}

/** "† Sign of the cross" line, skipped by text to speech. */
export function CrossLine({text}: {text: string}) {
  const {unit} = useReaderScale();
  return (
    <View style={styles.cross}>
      <Text style={[styles.crossMark, {fontSize: unit * 1.2}]}>†</Text>
      <RichText speak={false} html={formatText(text)} style={{color: RUBRIC_COLOR, textAlign: 'center', fontSize: unit}}/>
    </View>
  );
}

/** Spanish / Latin switch shared by the fixed prayers; the choice is kept in settings. */
export function LatinSelector() {
  const {latinPrayers} = useSettings();
  return (
    <Segmented
      options={[{value: 'es', label: 'Español'}, {value: 'la', label: 'Latín'}]}
      value={latinPrayers}
      onChange={value => useSettingsStore.getState().update({latinPrayers: value})}
    />
  );
}

/** A fixed prayer available in Spanish and Latin. */
export function BilingualPrayerView({prayer, selector = true}: {prayer: {es: string[]; la: string[]}; selector?: boolean}) {
  const {latinPrayers} = useSettings();
  const paragraphs = latinPrayers === 'es' ? prayer.es : prayer.la;
  return (
    <View>
      {selector && <LatinSelector/>}
      {paragraphs.map((html, index) => <P key={index} html={html}/>)}
    </View>
  );
}

/** Label + translated key helper: <TitleT k="salmodia" /> */
export function TitleT({k}: {k: string}) {
  const {t} = useT();
  return <Title>{t(k)}</Title>;
}

export function Divider() {
  const theme = useTheme();
  return <View style={{height: StyleSheet.hairlineWidth, backgroundColor: theme.border, marginVertical: 12}}/>;
}

const styles = StyleSheet.create({
  title: {color: RUBRIC_COLOR, fontFamily: fonts.bold, fontWeight: '600', marginTop: 20, marginBottom: 8},
  p: {marginBottom: 11},
  cross: {alignItems: 'center', marginVertical: 12},
  crossMark: {color: RUBRIC_COLOR, fontFamily: fonts.bold, fontWeight: '700'},
});
