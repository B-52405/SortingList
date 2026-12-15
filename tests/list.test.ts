import assert from 'node:assert/strict';
import test from 'node:test';
import { parser, Table } from '@lezer/markdown';
import { sortList } from '../src/list.ts';

const markdown = parser.configure(Table);

function sort(source: string, clicked: string): string {
  const pos = source.indexOf(clicked);
  assert.ok(pos >= 0);
  let item = markdown.parse(source).resolveInner(pos, 1);
  while (item.name !== 'ListItem' && item.parent) item = item.parent;
  assert.equal(item.name, 'ListItem');
  const edit = sortList(source, item);
  assert.ok(edit);
  assert.ok(edit.from <= pos && pos <= edit.to);
  return source.slice(0, edit.from) + edit.text + source.slice(edit.to);
}

await test('sort one numbered list, keeping duplicates, empty entries and trailing whitespace', () => {
  const source = '\n1. Z\n2. A2\n3. \n4. a10\n5. A10  \n6. a10\n7. \n';
  const expected = '\n1. a10\n2. A10  \n3. a10\n4. A2\n5. Z\n6. \n7. \n';
  assert.equal(sort(source, '3.'), expected);
  assert.equal(sort(expected, 'a10'), expected);
});

await test('honor the first number, delimiter and zero padding while renumbering', () => {
  assert.equal(sort('007) Z\n007) B\n4) A', 'B'), '007) A\n008) B\n009) Z');
});

await test('sort by visible text without editing links, emphasis or task status', () => {
  const source = '- [x] **香蕉**\n- [ ] [[水果|橘子]]\n- [/] 梨\n- 苹果\n- [ ]';
  assert.equal(sort(source, '梨'), '- [ ] [[水果|橘子]]\n- [/] 梨\n- 苹果\n- [x] **香蕉**\n- [ ]');
  assert.equal(sort('* [Z](target)\n* A', 'A'), '* A\n* [Z](target)');
});

await test('keep nested groups and indented continuation lines with each parent', () => {
  const source = '1. Zoo\n   description\n   - z\n   - a\n2. Alpha\n\t- c\n\t- b\n3. Beta';
  assert.equal(sort(source, 'Zoo'), '1. Alpha\n\t- c\n\t- b\n2. Beta\n3. Zoo\n   description\n   - z\n   - a');
  assert.equal(sort(source, '- z'), source.replace('   - z\n   - a', '   - a\n   - z'));
  assert.equal(sort(source, '- c'), source.replace('\t- c\n\t- b', '\t- b\n\t- c'));
});

await test('short indents stay with the parent even when the parser treats them as siblings', () => {
  const source = '1. Zoo\n  1. z\n  2. a\n2. Alpha\n  1. y\n  2. b';
  assert.equal(sort(source, 'Zoo'), '1. Alpha\n  1. y\n  2. b\n2. Zoo\n  1. z\n  2. a');
  assert.equal(sort(source, '1. z'), '1. Zoo\n  1. a\n  2. z\n2. Alpha\n  1. y\n  2. b');
});

await test('adjust continuation indentation at the transition to two-digit numbering', () => {
  const source = '9. Zebra\n   - z\n10. Apple\n    - a';
  const expected = '9. Apple\n   - a\n10. Zebra\n    - z';
  assert.equal(sort(source, 'Apple'), expected);
  assert.equal(sort(expected, 'Zebra'), expected);
});

await test('leave adjacent text and other groups exactly where they were', () => {
  for (const gap of ['\n\n', '\n正文\n', '\n%% 注释 %%\n', '\n<!-- x -->\n']) {
    const source = '+ Z\n+ C' + gap + '+ B\n+ A\n尾段\n下一行\n';
    assert.equal(sort(source, 'C'), source.replace('+ Z\n+ C', '+ C\n+ Z'));
    assert.equal(sort(source, '+ B'), source.replace('+ B\n+ A', '+ A\n+ B'));
  }
});

await test('keep blockquote prefixes and do not absorb unindented quote prose', () => {
  const source = '> 1. Z\n>    - child\n> 2. A\n> 尾段\n';
  assert.equal(sort(source, 'Z'), '> 1. A\n> 2. Z\n>    - child\n> 尾段\n');
});
