/**
 * Parser for the small HTML subset used by the liturgy texts and the locale files:
 * <br>, <span class="title-color">, <i>, <b>, <small>, <a href>, <p>, <div>, <ion-label>, <ion-text>.
 * Unknown tags are transparent. Pure and framework free so it can be unit tested.
 */
export type InlineNode =
  | {type: 'text'; value: string}
  | {type: 'br'}
  | {type: 'el'; tag: string; className?: string; href?: string; children: InlineNode[]};

const ENTITIES: Record<string, string> = {nbsp: '\u00a0', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", '#39': "'"};

export const decodeEntities = (text: string): string =>
  // The texts sometimes omit the trailing ";" (e.g. "&nbsp&nbsp")
  text.replace(/&(nbsp|amp|lt|gt|quot|apos|#39);?/g, (_, name: string) => ENTITIES[name]);

const VOID_TAGS = new Set(['br', 'img', 'hr']);
const TAG = /<\/?([a-zA-Z][\w-]*)([^>]*?)(\/?)>/g;

const attribute = (attrs: string, name: string): string | undefined =>
  new RegExp(`${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(attrs)?.slice(1).find(v => v !== undefined);

export function parseHtml(html: string): InlineNode[] {
  const root: InlineNode[] = [];
  const stack: {tag: string; children: InlineNode[]}[] = [{tag: '#root', children: root}];
  const top = () => stack[stack.length - 1].children;
  let last = 0;

  const pushText = (raw: string) => {
    if (raw) top().push({type: 'text', value: decodeEntities(raw)});
  };

  for (const match of html.matchAll(TAG)) {
    pushText(html.slice(last, match.index ?? last));
    last = (match.index ?? 0) + match[0].length;
    const [whole, rawTag, attrs, selfClosing] = match;
    const tag = rawTag.toLowerCase();
    if (tag === 'br') {
      top().push({type: 'br'});
    } else if (whole.startsWith('</')) {
      // Close up to the matching open tag; stray closing tags are ignored
      const index = stack.map(s => s.tag).lastIndexOf(tag);
      if (index > 0) stack.length = index;
    } else if (!VOID_TAGS.has(tag) && !selfClosing) {
      const node: InlineNode = {type: 'el', tag, className: attribute(attrs, 'class'), href: attribute(attrs, 'href'), children: []};
      top().push(node);
      stack.push({tag, children: node.children});
    }
  }
  pushText(html.slice(last));
  return root;
}

/** Plain text of the nodes, e.g. for text to speech. */
export const toPlainText = (nodes: InlineNode[]): string =>
  nodes.map(node => node.type === 'text' ? node.value : node.type === 'br' ? '\n' : toPlainText(node.children)).join('');
