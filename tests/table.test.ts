import assert from 'node:assert/strict';
import test from 'node:test';
import { parser, Table } from '@lezer/markdown';
import { sortTable } from '../src/table.ts';

const markdown = parser.configure(Table);

function sort(source: string, hit: string, column?: number) {
  const offset = source.indexOf(hit);
  assert.notEqual(offset, -1);
  const table = markdown.parse(source).topNode.getChild('Table');
  assert.ok(table);
  const edit = sortTable(source, table, offset, column);
  if (!edit) return null;
  assert.equal(edit.from, table.getChild('TableDelimiter')!.to + 1);
  return source.slice(0, edit.from) + edit.text + source.slice(edit.to);
}

await test('sort whole rows by the source column without changing the header, alignment or surrounding text', () => {
  const head = '前文\n\n| ID | 名称 |\n|---:|:----:|\n';
  const tail = '\n后文\n\n其他';
  const first = ' | 1 | 香蕉 |  ';
  const second = '|2|梨|';
  const source = head + first + '\n' + second + tail;
  const expected = head + second + '\n' + first + tail;
  for (const hit of ['名称', ':----:', '香蕉', '梨']) assert.equal(sort(source, hit), expected);
  assert.equal(sort(source, 'ID'), source);
  assert.equal(sort(source, '后文'), null);
  assert.equal(sort(source, '前文'), null);
});

await test('use the live preview column even when the offset points at the start of the table', () => {
  const source = 'ID|Label\n---|---\n1|Zoo\n2|Alpha';
  assert.equal(sort(source, 'ID', 1), 'ID|Label\n---|---\n2|Alpha\n1|Zoo');
  assert.equal(sort(source, 'Label', 0), source);
  assert.equal(sort(source, 'ID', 2), null);
});

await test('keep empty and missing cells last, ties stable, and numbers lexicographic', () => {
  const head = '| ID | Value | Note |\n|---|---|---|\n';
  const rows = ['|1||ok|', '|2|A2||', '|3|a10|x|', '|4|A10|y|', '|5|  |z|', '|6|'];
  const source = head + rows.join('\n');
  const expected = head + [2, 3, 1, 0, 4, 5].map(i => rows[i]).join('\n');
  assert.equal(sort(source, '  |z'), expected);
  assert.equal(sort(source, 'Value'), expected);
});

await test('escaped pipes stay in one cell and link aliases are used only as sort keys', () => {
  const head = '|Alias|Key|\n|---|---|\n';
  const rowA = '|[[fileA\\|Zebra]]|a\\|b|';
  const rowB = '|[[fileB\\|Apple]]|z|';
  const source = head + rowA + '\n' + rowB;
  assert.equal(sort(source, 'Zebra'), head + rowB + '\n' + rowA);
  assert.equal(sort(source, 'a\\|b'), source);
});

await test('one-column tables sort without moving trailing prose, empty tables are ignored', () => {
  const head = '| 单列 |\n| :--- |\n';
  assert.equal(sort(head, '单列'), null);
  assert.equal(sort(head + '| Z |\n| A |\n正文', '单列'), head + '| A |\n| Z |\n正文');
});
