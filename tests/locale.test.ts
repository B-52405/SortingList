import assert from 'node:assert/strict';
import test from 'node:test';
import { messagesFor } from '../src/locale.ts';

await test('use the Chinese menu title and localize notices for Obsidian and Moment locales', () => {
  for (const locale of ['zh', 'zh-CN', 'zh-cn', 'zh-Hans']) {
    assert.equal(messagesFor(locale).sort, '排序');
    assert.match(messagesFor(locale).changed, /更改/);
  }
  for (const locale of ['zh-TW', 'zh-tw', 'zh-HK', 'zh-Hant-TW']) {
    assert.equal(messagesFor(locale).sort, '排序');
    assert.match(messagesFor(locale).failed, /編輯/);
  }
});

await test('use English for other languages', () => {
  assert.equal(messagesFor('en').sort, 'Sort');
  assert.equal(messagesFor('fr'), messagesFor('en'));
});
