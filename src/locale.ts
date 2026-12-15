const english = {
  sort: 'Sort',
  changed: 'The note changed. Open the context menu again to sort.',
  failed: 'Unable to sort. Check that the note is editable.',
};

const simplified = {
  sort: '排序',
  changed: '内容已更改，请重新右键排序。',
  failed: '无法排序，请检查笔记是否可编辑。',
};

const traditional = {
  sort: '排序',
  changed: '內容已變更，請重新按右鍵排序。',
  failed: '無法排序，請確認筆記是否可編輯。',
};

export function messagesFor(language: string): typeof english {
  if (!/^zh(?:-|$)/i.test(language)) return english;
  return /^zh-(?:tw|hk|mo|hant)(?:-|$)/i.test(language) ? traditional : simplified;
}
