import assert from 'node:assert/strict';
import test from 'node:test';
import { sortAt } from '../src/target.ts';

function sorted(source: string, offset: number, column?: number) {
  const edit = sortAt(source, offset, column);
  if (!edit) return null;
  return source.slice(0, edit.from) + edit.text + source.slice(edit.to);
}

await test('use the clicked list only, including an end-of-line click', () => {
  const source = '\n1. Z\n2. A\n\n1. Zebra\n2. Cherry\n3. Maple\n4. ';
  const result = '\n1. Z\n2. A\n\n1. Cherry\n2. Maple\n3. Zebra\n4. ';
  for (const offset of [source.indexOf('Zebra'), source.indexOf('Cherry') + 6, source.length]) {
    assert.equal(sorted(source, offset), result);
  }
  assert.equal(sorted(source, 0), null);
});

await test('resolve nested lists at indentation, marker and body', () => {
  const source = '- Zebra\n  - B\n  - A\n- Apple';
  for (const offset of [8, 9, 10, 12, 13]) {
    assert.equal(sorted(source, offset), '- Zebra\n  - A\n  - B\n- Apple');
  }
});

await test('resolve the right table from the widget start or from a source cell', () => {
  const head = '|key|name|\n|---|---|\n';
  const rows = '|1|Z|\n|2|A|';
  const source = head + rows + '\n\n' + head + rows;
  const expected = head + rows + '\n\n' + head + '|2|A|\n|1|Z|';
  assert.equal(sorted(source, source.lastIndexOf(head), 1), expected);
  assert.equal(sorted(source, source.lastIndexOf('A')), expected);
  assert.equal(sorted(source, source.lastIndexOf(head), 0), source);
});

await test('do not offer sorting in literal blocks, plain paragraphs or incomplete tables', () => {
  for (const fence of ['```', '~~~', '%%', '$$']) {
    const source = '正文\n' + fence + '\n- Z\n- A\n\n|x|\n|---|\n|b|\n|a|\n' + fence + '\n\n- B\n- C';
    assert.equal(sorted(source, source.indexOf('Z')), null);
    assert.equal(sorted(source, source.indexOf('|b')), null);
    assert.equal(sorted(source, source.indexOf('B')), source);
  }
  assert.equal(sorted('A | B\n1 | 2', 1), null);
  assert.equal(sorted('普通段落\n1. Z\n2. A', 1), null);
  assert.equal(sorted('- Z\n- A', 1, 1), null);
});
