import {memo, type ReactNode, useMemo} from 'react';
import {Linking, Text, type TextProps} from 'react-native';
import {type InlineNode, parseHtml, toPlainText} from '@/lib/html';
import {useReaderBlock} from '@/features/reader/ReaderContext';
import {fonts, RUBRIC_COLOR, withAlpha} from '@/theme/themes';
import {useTheme} from '@/theme/ThemeProvider';
import {useReaderScale} from '@/components/prayer/ReaderScale';

const isBlock = (node: InlineNode) => node.type === 'el' && (node.tag === 'p' || node.tag === 'div');

/**
 * Inline content next to blocks behaves as in a browser: a block (<p>, <div>) starts on its own line, even right
 * after inline text such as `<small>Se repite la antífona</small><p>...</p>`, and ends with a line break.
 */
/** Drops the trailing space of the last string, as a browser does at the end of a line */
const trimEnd = (out: ReactNode[]) => {
  const last = out[out.length - 1];
  if (typeof last === 'string') out[out.length - 1] = last.replace(/ $/, '');
};

const render = (nodes: InlineNode[], unit: number, keyPrefix = '', startsLine = true): ReactNode[] => {
  const out: ReactNode[] = [];
  let openLine = !startsLine; // Inline content is on the current line, so a block must break first
  nodes.forEach((node, index) => {
    const key = `${keyPrefix}${index}`;
    if (node.type === 'text') {
      // Whitespace collapses as in a browser and is dropped at the start of a line
      let value = node.value.replace(/\s+/g, ' ');
      if (!openLine) value = value.replace(/^ /, '');
      if (!value) return;
      out.push(value);
      openLine = true;
      return;
    }
    if (node.type === 'br') {
      trimEnd(out);
      out.push('\n');
      openLine = false;
      return;
    }
    if (isBlock(node) && openLine) {
      trimEnd(out);
      out.push('\n');
    }
    const children = render(node.children, unit, `${key}.`, isBlock(node) || !openLine);
    if (isBlock(node)) trimEnd(children);
    // Rubric colour applies to any element, small ones included
    const color = node.className?.split(' ').includes('title-color') ? {color: RUBRIC_COLOR} : undefined;
    switch (node.tag) {
      case 'i':
      case 'em':
        out.push(<Text key={key} style={[{fontFamily: fonts.italic, fontStyle: 'italic'}, color]}>{children}</Text>);
        break;
      case 'b':
      case 'strong':
        out.push(<Text key={key} style={[{fontFamily: fonts.bold, fontWeight: '600'}, color]}>{children}</Text>);
        break;
      case 'small':
        out.push(<Text key={key} style={[{fontSize: unit * 0.83}, color]}>{children}</Text>);
        break;
      case 'a':
        out.push(<Text key={key} style={[{textDecorationLine: 'underline'}, color]} onPress={() => node.href && Linking.openURL(node.href)}>{children}</Text>);
        break;
      case 'p':
      case 'div':
        out.push(<Text key={key} style={color}>{children}{'\n'}</Text>);
        break;
      default:
        out.push(color ? <Text key={key} style={color}>{children}</Text> : <Text key={key}>{children}</Text>);
    }
    openLine = isBlock(node) ? false : true;
  });
  return out;
};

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
  const content = useMemo(() => render(nodes, unit), [nodes, unit]);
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
