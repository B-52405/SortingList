# Sorting List

[简体中文](#简体中文)

Sort Markdown lists and tables from the context menu in Obsidian. Sorting List uses pinyin for Chinese text, ignores case in English and compares digits one at a time (`A10` comes before `A2`).

## Quick start

Install [Sorting List](https://community.obsidian.md/plugins/sorting-list) from **Settings → Community plugins → Browse** and enable it.

In Live Preview or Source mode, right-click a list item or table cell and choose **Sort**. No selection is needed.

- **Lists** — Sort items at the same level. Each item keeps its nested list and checkbox state. Numbered lists retain their starting number.
- **Tables** — Right-click a header or cell in the column to sort by. Each row moves as a unit. The header and column alignment stay in place.

For example, sorting the **Fruit** column moves the whole `2 | Apple` row above `1 | Pear`.

| ID | Fruit |
| ---: | --- |
| 1 | Pear |
| 2 | Apple |

Each sort edits the note once. Undo it with `Ctrl+Z` or `Cmd+Z`. Later edits keep their order until you choose **Sort** again.

## Manual installation

1. Download `main.js` and `manifest.json` from the same [GitHub release](https://github.com/B-52405/SortingList/releases/latest).
2. Put both files directly in `.obsidian/plugins/sorting-list/` inside your vault.
3. In **Settings → Community plugins**, refresh the list and enable **Sorting List**.

**Privacy** — Sorting runs locally and requires no account or network access. The plugin collects no telemetry. If an error occurs, it writes diagnostics to `errors.log` in the plugin folder.

[Sorting rules](docs/guides/syntax.md) · [Report an issue](https://github.com/B-52405/SortingList/issues) · [MIT license](LICENSE)

## 简体中文

[English](#sorting-list)

在 Obsidian 编辑器中右键排列 Markdown 列表或表格。中文按拼音排序，英文字母忽略大小写，数字逐字符比较（`A10` 排在 `A2` 前）。

### 快速开始

在「设置 → 第三方插件 → 浏览」中搜索并安装 [Sorting List](https://community.obsidian.md/plugins/sorting-list)，然后启用。

在实时预览或源码模式中，右键单击列表项或表格单元格，选择「排序」。无需选中文字。

- **列表**　只排列当前同级条目，子项和勾选状态随条目移动。有序列表保留起始序号，后续条目依次重新编号。
- **表格**　在目标列的表头或单元格中右键排序。整行一起移动，表头和列对齐方式保持不变。

例如，对下面的列表排序后，第一项是「梨」，第二项是「苹果」，第三项是「香蕉」。

```markdown
1. 香蕉
2. 梨
3. 苹果
```

每次排序只改写一次笔记，按 `Ctrl+Z` 或 `Cmd+Z` 即可撤销。后续编辑不会自动触发排序。

### 手动安装

1. 从同一个 [GitHub 发布版本](https://github.com/B-52405/SortingList/releases/latest)下载 `main.js` 和 `manifest.json`。
2. 将两个文件直接放入目标库的 `.obsidian/plugins/sorting-list/` 目录。
3. 在「设置 → 第三方插件」中刷新列表，启用 **Sorting List**。

**隐私**　排序在本地完成，无需账号或联网。插件不收集遥测数据。发生错误时，诊断信息保存在插件目录的 `errors.log` 中。

[排序说明](docs/guides/syntax.md#简体中文) · [问题反馈](https://github.com/B-52405/SortingList/issues) · [开发与测试](docs/ai/design.md) · [版本记录](CHANGELOG.md) · [MIT 许可证](LICENSE)
