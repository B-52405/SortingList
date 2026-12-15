import type { SyntaxNode } from '@lezer/common';
import { compareText, sortKey, type SortEdit } from './sort.ts';

function prefixAt(source: string, mark: SyntaxNode): string {
  return source.slice(source.lastIndexOf('\n', mark.from - 1) + 1, mark.from);
}

// Markdown permits unindented paragraphs to continue an item. Never move such
// lines or the blank lines separating two groups when sorting a note.
function itemBody(raw: string, prefix: string): string {
  const lines = raw.split('\n');
  let last = 0;
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i]!;
    if (!line.trim() || line.trim() === prefix.trim()) continue;
    if (!line.startsWith(prefix + ' ') && !line.startsWith(prefix + '\t')) break;
    last = i;
  }
  return lines.slice(0, last + 1).join('\n');
}

export function sortList(source: string, item: SyntaxNode): SortEdit | null {
  const list = item.parent;
  const target = item.getChild('ListMark');
  if (!list || !target) return null;
  const prefix = prefixAt(source, target);
  if (!/^[ \t>]*$/.test(prefix)) return null;

  // Lezer may group short indents (e.g. two spaces under "1.") with the
  // parent's siblings. Use the actual marker column to keep subtrees together.
  const marks = list.getChildren('ListItem')
    .map(node => node.getChild('ListMark'))
    .filter((mark): mark is SyntaxNode => !!mark && prefixAt(source, mark) === prefix);
  const rows: { marker: string; body: string; key: string }[] = [];
  let from = 0;
  let to = 0;
  for (const [i, mark] of marks.entries()) {
    if (rows.length && mark.from !== to + 1 + prefix.length) {
      if (to >= target.from) break;
      rows.length = 0;
    }
    if (!rows.length) from = mark.from;
    const next = marks[i + 1];
    const end = next ? next.from - prefix.length - 1 : list.to;
    const body = itemBody(source.slice(mark.to, end), prefix);
    to = mark.to + body.length;
    const label = body.split('\n', 1)[0]!.trim().replace(/^\[.\](?:[ \t]+|$)/u, '');
    rows.push({ marker: source.slice(mark.from, mark.to), body, key: sortKey(label) });
  }

  if (!rows.length) return null;
  const first = rows[0]!.marker;
  const ordered = list.name === 'OrderedList';
  const start = ordered ? Number(first.slice(0, -1)) : 0;
  if (start + rows.length - 1 >= 1e9) return null; // Markdown allows at most nine digits.
  const width = first.startsWith('0') ? first.length - 1 : 0;
  rows.sort((a, b) => compareText(a.key, b.key));
  const text = rows.map(({ marker, body }, index) => {
    if (!ordered) return marker + body;
    const number = String(start + index).padStart(width, '0') + first.slice(-1);
    if (marker.length !== number.length) {
      // Keep continuation indentation valid when numbering crosses 9 → 10.
      const indent = (s: string) => '\n' + prefix + ' '.repeat(s.length + 1);
      body = body.split(indent(marker)).join(indent(number));
    }
    return number + body;
  }).join('\n' + prefix);
  return { from, to, text };
}
