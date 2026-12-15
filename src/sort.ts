export interface SortEdit {
  from: number;
  to: number;
  text: string;
}

const collator = new Intl.Collator('zh-CN-u-co-pinyin', {
  sensitivity: 'accent',
  numeric: false,
});

export function compareText(a: string, b: string): number {
  if (!a || !b) return Number(!a) - Number(!b);
  return collator.compare(a, b);
}

// Only normalize the key. The original Markdown moves with its item or row.
export function sortKey(text: string): string {
  return text
    .replace(/!?\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g, (_, path: string, alias?: string) =>
      alias || path.slice(path.lastIndexOf('/') + 1))
    .replace(/!?\[([^\]]*)\]\((?:[^()]|\([^()]*\))*\)/g, '$1')
    .replace(/(\*\*|__|~~|==|\*|_|`)(.+?)\1/g, '$2')
    .trim();
}
