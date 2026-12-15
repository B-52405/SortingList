import { MarkdownRenderChild, MarkdownRenderer, type Plugin } from 'obsidian';
import { compareText } from './sort.ts';

// Keep existing 1.x blocks readable. New sorts operate on native Markdown.
export function registerLegacyPreview(plugin: Plugin, onError: (error: unknown) => void): void {
  plugin.registerMarkdownCodeBlockProcessor('sorting-list', async (source, el, ctx) => {
    const items = source.split(/\r\n?|\n/)
      .map(line => line.trim().replace(/^(?:\d{1,9}[.)]|[-+*])(?:[ \t]+|$)/, ''))
      .filter(Boolean);
    if (!items.length) return;

    const child = new MarkdownRenderChild(el);
    ctx.addChild(child);
    // Keep headings, tasks and fences inline. Strip the prefix before display.
    const prefix = '\u200b';
    const markdown = items.map(item => '1. ' + prefix + item).join('\n');
    try {
      await MarkdownRenderer.render(plugin.app, markdown, el, ctx.sourcePath, child);
      const list = el.querySelector(':scope > ol');
      const rows = Array.from(list?.querySelectorAll(':scope > li') ?? []);
      if (list && rows.length === items.length) {
        const entries = rows.map((row, index) => {
          const first = row.firstChild;
          if (first?.nodeValue?.startsWith(prefix)) first.nodeValue = first.nodeValue.slice(1);
          return { row, key: row.textContent?.trim() || items[index]! };
        });
        entries.sort((a, b) => compareText(a.key, b.key));
        const sorted = el.ownerDocument.createDocumentFragment();
        for (const { row } of entries) sorted.appendChild(row);
        list.replaceChildren(sorted);
        return;
      }
    } catch (error) {
      onError(error);
    }
    el.empty();
    const fallback = el.createEl('ol');
    for (const text of items.sort(compareText)) fallback.createEl('li', { text });
  });
}
