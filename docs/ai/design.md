# Sorting List 设计与开发

[排序说明](../guides/syntax.md)定义用户可见的排序范围与比较规则。

## 编辑流程

- [src/main.ts](../../src/main.ts) 监听 CodeMirror 的右键事件，记录编辑器与点击位置。普通编辑区通过 Obsidian 的 `editor-menu` 加入「排序」，实时预览表格通过单元格索引和表格菜单定位列。
- 跳过文件头属性区后，[src/target.ts](../../src/target.ts) 用 Lezer 解析当前正文，定位列表项或表格。代码围栏、独立分隔行包围的注释和公式块不参与排序。
- [src/list.ts](../../src/list.ts) 识别连续的同级条目，保留缩进内容并按需重编号。[src/table.ts](../../src/table.ts) 从分隔符确定单元格位置，按指定列移动完整数据行。[src/sort.ts](../../src/sort.ts) 统一提取比较文字并提供拼音比较器。
- 打开菜单只计算替换区间与文本。点击「排序」后复核编辑器内容，若已变化则取消本次写入。顺序或编号需要更改时只调用一次 `editor.replaceRange`，交给编辑器处理撤销。
- [src/locale.ts](../../src/locale.ts) 提供简体中文、繁体中文和英文菜单与提示。优先使用 Obsidian 的界面语言，旧版本回退到宿主的 Moment 语言设置。界面语言不改变排序规则。
- [src/legacy.ts](../../src/legacy.ts) 只负责旧 `sorting-list` 块的自动预览，使用 `MarkdownRenderer` 渲染后排列列表节点，必要时回退为纯文本。异常统一记录到插件目录下的 `errors.log`。

## 构建和验证

使用 Node.js 24，在根目录依次执行 `npm ci`、`npm run lint`、`npm test`、`npm run build`。测试位于 [tests](../../tests)。构建先检查类型，再由 `dev/tools/build.mjs` 打包生成根目录的 `main.js`，宿主提供 `obsidian` 和 `@codemirror/view`。

版本以 [manifest.json](../../manifest.json) 为准。构建输出可直接安装的 `dev/build/sorting-list/` 目录和 `dev/artifacts/sorting-list-<version>.zip`。构建产物、验收结果和 `dev/cache/` 下的缓存均不提交。

发布时先将版本变更和 [CHANGELOG](../../CHANGELOG.md) 推到默认分支，再为同一提交推送与清单版本完全一致的 `X.Y.Z` 标签，省略 `v` 前缀。[发布工作流](../../.github/workflows/release.yml) 在只读任务中核对版本并执行上述检查和构建。通过后，独立任务为 `main.js` 和 `manifest.json` 生成构建证明，并将这两个文件附到正式 GitHub Release。ZIP 仅用于本地安装。发布后核对[社区目录](https://community.obsidian.md/plugins/sorting-list)的版本和审核状态。

日常集成验证使用独立配置目录和临时库。分别检查源码模式与实时预览中的列表层级、表格目标列、一次撤销和旧代码块渲染。测试实例退出后清理临时库。

用户明确要求在个人库部署或验证时，先核对库的实际路径、目标实例和指定笔记，备份将改动的文件。仅在目标库安装或更新本插件，测试只使用指定笔记。验证后核对原文，清理临时改动，保留用户同期编辑，不改动其他库。
