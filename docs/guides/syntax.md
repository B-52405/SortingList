# Sorting lists and tables

[简体中文](#简体中文)

In Source mode or Live Preview, right-click a list item, table header or data cell and choose **Sort**. The click position determines the scope, even if some text is selected. If the note changes while the menu is open, open the menu again to sort the updated content.

## Lists

- Right-click the line with the list marker. Numbered, bulleted and task lists are supported.
- Sorting applies to consecutive items at the same level. A blank line or unindented paragraph separates groups.
- The first line of an item determines its position. Markers and task status are ignored. Indented continuations and nested lists move with the item. To sort a nested list separately, right-click one of its items.
- Numbered lists keep the first item's starting number, delimiter and zero padding. For example, `007) Pear` followed by `008) Apple` becomes `007) Apple` followed by `008) Pear`.

## Tables

A Markdown table needs a header, a delimiter row and at least one data row. Sorting by a column moves complete data rows, keeping the header and alignment intact.

## Comparison rules

- Sorting is ascending. Chinese text uses pinyin order. English letters are compared case-insensitively. Digits are compared one at a time, so `A10` precedes `A2`.
- Link labels and wikilink aliases determine the order. Common formatting markers such as bold are ignored. The original links and formatting are preserved.
- Empty items and empty cells come last. Duplicates are kept, and ties retain their original order.

## Existing code blocks

Existing `sorting-list` blocks still display a sorted preview in Reading view and Live Preview. Each block starts at 1 and skips empty items. The source keeps its original order.

## 简体中文

[English](#sorting-lists-and-tables)

在源码模式或实时预览中右键单击目标，选择「排序」。即使已选中文字，排序范围仍由右键位置决定。若打开菜单后笔记内容发生变化，请重新右键排序。

### 列表

在带有列表标记的行上右键。支持有序列表、无序列表和任务列表。

- 仅排列当前连续的同级条目。空行或未缩进的正文会分隔不同组。
- 按每项首行的内容排序，忽略编号、项目符号和任务状态。缩进的续行和子列表跟随所属条目移动，保留子项顺序。右键子项可以单独排列该组子项。
- 有序列表从第一项的原编号开始连续编号，沿用首项的分隔符和前导零格式。例如 `007) 香蕉`、`008) 梨` 排序后为 `007) 梨`、`008) 香蕉`。

### 表格

在目标列的表头或数据单元格上右键。表格需要包含表头、分隔行和数据行。

例如，在下表的「名称」列选择「排序」，梨和编号 2 会一起移到第一行。表头和列对齐方式保持不变。

| 编号 | 名称 |
| ---: | --- |
| 1 | 香蕉 |
| 2 | 梨 |

### 比较规则

- 按字典序升序排列，中文按拼音，英文忽略大小写。数字逐字符比较，`A10` 排在 `A2` 前。
- 按链接文字或双链别名比较，忽略加粗等常用格式标记，保留原有链接和格式。
- 空项和空单元格排在末尾，重复项全部保留。比较结果相同的条目保持原顺序。

### 旧代码块

已有的 `sorting-list` 代码块仍在阅读视图和实时预览中自动排序显示。每块从 1 开始编号，跳过空项，源码保持输入顺序。
