import {memo, type ReactNode, useMemo} from 'react';
import {Linking, Text, type TextProps} from 'react-native';
import {type InlineNode, parseHtml, toPlainText} from '@/lib/html';
import {useReaderBlock} from '@/features/reader/ReaderContext';
import {fonts, RUBRIC_COLOR, withAlpha} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useReaderScale} from '@/components/prayer/ReaderScale';

const render = (nodes: InlineNode[], keyPrefix = ''): ReactNode[] =>
  nodes.map((node, index) => {
    const key = `${keyPrefix}${index}`;
    if (node.type === 'text') return node.value;
    if (node.type === 'br') return '\n';
    const children = render(node.children, `${key}.`);
    const rubric = node.className?.split(' ').includes('title-color') || node.tag === 'ion-label' && node.className?.includes('title-color');
    switch (node.tag) {
      case 'i':
      case 'em':
        return <Text key={key} style={{fontFamily: fonts.italic, fontStyle: 'italic'}}>{children}</Text>;
      case 'b':
      case 'strong':
        return <Text key={key} style={{fontFamily: fonts.bold, fontWeight: '600'}}>{children}</Text>;
      case 'small':
        return <Text key={key} style={{fontSize: 13}}>{children}</Text>;
      case 'a':
        return (
          <Text key={key} style={{textDecorationLine: 'underline'}} onPress={() => node.href && Linking.openURL(node.href)}>
            {children}
          </Text>
        );
      case 'p':
      case 'div':
        return <Text key={key}>{children}{'\n'}</Text>;
      default:
        return rubric ? <Text key={key} style={{color: RUBRIC_COLOR}}>{children}</Text> : <Text key={key}>{children}</Text>;
    }
  });

interface Props extends TextProps {
  /** HTML subset, as produced by formatText() or found in the locale files */
  html: string;
  /** False for text that must not be read aloud (the sign of the cross line, labels...) */
  speak?: boolean;
  /** Times the text is read in a row, when it is shown once with a ×N badge */
  speakRepeat?: number;
}

/** Renders the liturgy's HTML-ish strings as nested native Text (selectable, scales with the font size). */
export const RichText = memo(function RichText({html, style, speak = true, speakRepeat = 1, ...rest}: Props) {
  const theme = useTheme();
  const {unit, lineHeight} = useReaderScale();
  const nodes = useMemo(() => parseHtml(html), [html]);
  const content = useMemo(() => render(nodes), [nodes]);
  const {ref, reading} = useReaderBlock({text: useMemo(() => toPlainText(nodes), [nodes]), repeat: speakRepeat, skip: !speak});
  return (
    <Text
      ref={ref}
      selectable
      style={[{color: theme.text, fontFamily: fonts.regular, fontSize: unit, lineHeight}, reading && {backgroundColor: withAlpha(theme.primary, 0.2)}, style]}
      {...rest}>
      {content}
    </Text>
  );
});
