import { parser, Table } from '@lezer/markdown';
import type { SyntaxNode } from '@lezer/common';
import { sortList } from './list.ts';
import { sortTable } from './table.ts';
import type { SortEdit } from './sort.ts';

// Obsidian also has comment and display-math blocks, which CommonMark would
// otherwise parse as paragraphs and potentially sortable Markdown.
const delimiter = /^(?:%%|\$\$)[ \t]*$/;
const markdown = parser.configure([Table, {
  defineNodes: ['LiteralBlock'],
  parseBlock: [{
    name: 'LiteralBlock',
    endLeaf: (_, line) => delimiter.test(line.text.slice(line.pos)),
    parse(cx, line) {
      const open = line.text.slice(line.pos).trimEnd();
      if (!delimiter.test(open)) return false;
      const from = cx.lineStart + line.pos;
      let to = cx.lineStart + line.text.length;
      while (cx.nextLine()) {
        to = cx.lineStart + line.text.length;
        if (line.text.slice(line.pos).trimEnd() === open) {
          cx.nextLine();
          break;
        }
      }
      cx.addElement(cx.elt('LiteralBlock', from, to));
      return true;
    },
  }],
}]);

export function sortAt(source: string, offset: number, column?: number): SortEdit | null {
  if (offset < 0 || offset > source.length) return null;
  const start = offset === 0 ? 0 : source.lastIndexOf('\n', offset - 1) + 1;
  const end = source.indexOf('\n', offset);
  const line = source.slice(start, end < 0 ? undefined : end);
  const prefix = line.match(/^[ \t>]*/)?.[0] ?? '';
  const content = line.slice(prefix.length);
  const marker = /^(?:\d{1,9}[.)]|[-+*])(?:[ \t]|$)/.test(content);
  if (!marker && !content.includes('|')) return null;

  // Resolve at the first token, including when the click is in indentation or
  // at the end of a line. Use the actual click offset to choose a table column.
  const first = start + prefix.length;
  let node: SyntaxNode | null = markdown.parse(source).resolveInner(first, 1);
  while (node) {
    if (node.name === 'Table') return sortTable(source, node, Math.max(first, offset), column);
    if (node.name === 'ListItem' && column === undefined && marker) {
      if (node.getChild('ListMark')?.from !== first) return null;
      const edit = sortList(source, node);
      return edit && first >= edit.from && first <= edit.to ? edit : null;
    }
    node = node.parent;
  }
  return null;
}
