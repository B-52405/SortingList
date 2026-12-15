import { ViewPlugin, type EditorView } from '@codemirror/view';
import {
  editorInfoField, getFrontMatterInfo, getLanguage, Menu, moment, Notice, Plugin, requireApiVersion, type Editor,
} from 'obsidian';
import { registerLegacyPreview } from './legacy.ts';
import { messagesFor } from './locale.ts';
import { sortAt } from './target.ts';

interface Hit {
  editor: Editor;
  offset: number;
  column?: number;
}

function locate(view: EditorView, event: MouseEvent): Hit | null {
  const editor = view.state.field(editorInfoField, false)?.editor;
  if (!editor || view.state.readOnly) return null;
  const target = event.target as Element;
  const table = target.closest('.cm-table-widget');
  if (table) {
    const cell = target.closest<HTMLTableCellElement>('th, td');
    if (!cell || table.closest('.cm-editor') !== view.dom) return null;
    return { editor, offset: view.posAtDOM(table), column: cell.cellIndex };
  }
  const line = target.closest('.cm-line');
  if (!line || line.closest('.cm-editor') !== view.dom) return null;
  const offset = view.posAtCoords({ x: event.clientX, y: event.clientY });
  const row = view.state.doc.lineAt(view.posAtDOM(line));
  return { editor, offset: offset === null ? row.from : Math.min(row.to, Math.max(row.from, offset)) };
}

export default class SortingListPlugin extends Plugin {
  onload(): void {
    registerLegacyPreview(this, error => this.logError('legacy-preview', error));
    let pending: { event: MouseEvent; hit: Hit | null } | undefined;
    this.registerEvent(this.app.workspace.on('editor-menu', (menu, editor) => {
      const hit = pending?.event.eventPhase ? pending.hit
        : { editor, offset: editor.posToOffset(editor.getCursor()) };
      pending = undefined;
      if (hit) this.addSort(menu, hit);
    }));

    this.registerEditorExtension(ViewPlugin.define(view => {
      const capture = (event: MouseEvent) => {
        if (view.dom.closest('.cm-table-widget')) return;
        pending = { event, hit: locate(view, event) };
        // The editor's menu is built on an ancestor, after the event leaves CodeMirror.
        view.dom.win.setTimeout(() => { if (pending?.event === event) pending = undefined; }, 0);
      };
      const bubble = (event: MouseEvent) => {
        const hit = pending?.hit;
        // A Live Preview table builds its own menu, outside editor-menu.
        if (hit?.column !== undefined && event.defaultPrevented) {
          pending = undefined;
          this.addSort(Menu.forEvent(event), hit);
        }
      };
      view.dom.addEventListener('contextmenu', capture, true);
      view.dom.addEventListener('contextmenu', bubble);
      return { destroy() {
        view.dom.removeEventListener('contextmenu', capture, true);
        view.dom.removeEventListener('contextmenu', bubble);
      } };
    }));
  }

  private addSort(menu: Menu, { editor, offset, column }: Hit): void {
    const source = editor.getValue();
    const start = getFrontMatterInfo(source).contentStart;
    if (offset < start) return;
    try {
      const edit = sortAt(source.slice(start), offset - start, column);
      if (!edit) return;
      const from = start + edit.from;
      const to = start + edit.to;
      const messages = messagesFor(requireApiVersion('1.8.7') ? getLanguage() : moment.locale());
      menu.addItem(item => item.setTitle(messages.sort).setIcon('arrow-down-a-z').onClick(() => {
        if (editor.getValue() !== source) {
          new Notice(messages.changed);
          return;
        }
        if (source.slice(from, to) === edit.text) return;
        try {
          editor.replaceRange(edit.text, editor.offsetToPos(from), editor.offsetToPos(to));
        } catch (error) {
          this.logError('replace', error, offset);
          new Notice(messages.failed);
        }
      }));
    } catch (error) {
      this.logError('prepare', error, offset);
    }
  }

  private logError(operation: string, cause: unknown, offset?: number): void {
    const error = cause instanceof Error ? cause : new Error(String(cause));
    const record = {
      time: new Date().toISOString(), type: error.name, message: error.message, stack: error.stack,
      operation, offset, version: this.manifest.version,
    };
    const { vault } = this.app;
    const dir = this.manifest.dir ?? `${vault.configDir}/plugins/${this.manifest.id}`;
    void vault.adapter.append(`${dir}/errors.log`, JSON.stringify(record) + '\n')
      .catch(err => console.error(this.manifest.id, record, err));
  }
}
