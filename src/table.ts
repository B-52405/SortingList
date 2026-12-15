import type { SyntaxNode } from '@lezer/common';
import { compareText, sortKey, type SortEdit } from './sort.ts';

// Lezer omits empty TableCell nodes. The delimiters preserve their positions and
// already exclude escaped pipes. The alignment row is a single delimiter node.
function cellsOf(source: string, row: SyntaxNode) {
  const pipes = row.name === 'TableDelimiter'
    ? Array.from(source.slice(row.from, row.to).matchAll(/\|/g), m => row.from + m.index)
    : row.getChildren('TableDelimiter').map(pipe => pipe.from);
  const cells: { from: number; to: number }[] = [];
  let from = row.from;
  for (const pipe of pipes) {
    if (pipe !== row.from) cells.push({ from, to: pipe });
    from = pipe + 1;
  }
  if (pipes.length && source.slice(from, row.to).trim()) cells.push({ from, to: row.to });
  return cells;
}

export function sortTable(
  source: string, table: SyntaxNode, offset: number, column?: number,
): SortEdit | null {
  const header = table.getChild('TableHeader');
  const divider = table.getChild('TableDelimiter');
  const body = table.getChildren('TableRow');
  if (!header || !divider || !body.length || offset < table.from) return null;

  if (column === undefined) {
    const hit = [header, divider, ...body].find(row => offset <= row.to);
    if (!hit) return null;
    const cells = cellsOf(source, hit);
    column = cells.findIndex(cell => offset <= cell.to);
    if (column < 0) column = cells.length - 1;
  }
  if (!Number.isInteger(column) || column < 0 || column >= cellsOf(source, header).length) return null;

  const rows: { text: string; key: string }[] = [];
  let to = divider.to;
  for (const row of body) {
    const cells = cellsOf(source, row);
    // Lezer can include subsequent prose as a row with no separators.
    if (!cells.length) break;
    const cell = cells[column];
    const key = cell ? sortKey(source.slice(cell.from, cell.to).trim().replace(/\\\|/g, '|')) : '';
    rows.push({ text: source.slice(to + 1, row.to), key });
    to = row.to;
  }
  if (!rows.length || offset > to) return null;
  rows.sort((a, b) => compareText(a.key, b.key));
  return { from: divider.to + 1, to, text: rows.map(row => row.text).join('\n') };
}
