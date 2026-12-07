# T154 汇报

T154 做完了：PR #142 的 8 个检查在最新的合并提交 50275443 上全部通过（状态 MERGEABLE / CLEAN）；分支上的 nightly e2e 也已通过，唯一挂的是当时 main 上原有、已由 T277 修好的 NFR9。中途在英文 runner 上查出一个只有加了英文才暴露的真缺陷（启动时的重启确认框用了中文），已修好。

- 执行者：子 agent（前端，ui-core）
- 分支：`feat/T154-locale`（PR #142）
- 完成日期：2026-12-07

## 做了什么

1. **英文文案**：
   - 14 个命名空间都有了英文，包括主进程的菜单和原生确认框。
   - 英文按 i18next 的 `_one` / `_other` 处理复数。
   - 措辞对照 Codex 英文界面里意思相同的句子（"Worked for …"、"Allow … to run this command?" 等），菜单的标准项用 macOS 的叫法。
   - 翻译 JSON 单独一个提交。
2. **跟随系统语言，设置里可以改**：
   - 规则只有一条，`resolveLocale(偏好, 系统语言)`：系统语言以 `zh` 开头选中文，其余选英文。主进程、窗口和 e2e 的 `texts()` 都用它。
   - 设置 → 外观加了"语言"一行：跟随系统 / 简体中文 / English，对应偏好 `appearance.language`。
   - 换语言不重启、不重载窗口：主进程重建菜单，确认框换成新语言；窗口重新取文案并设置 `<html lang>`；审查文档重新加载。
3. **截图回归 UI-locale**：
   - Playwright 多了一个 `en` 项目，只跑标了 `@locale` 的 11 个代表页面，亮色暗色各一张，存成 `<名>-en.png`，共新增 22 张基线。
   - 其余用例照旧用中文。
4. **文案的两条检查**：同一个 JSON 文件里不能有重复的键；两种语言的键必须一致（英文的 `_one` / `_other` 算一个键）。我删掉一个英文键试过，测试会失败。
5. **上次交接的五件事**：
   - 时长改成 "Xm Ys"；
   - "取消"挪到 `common` 命名空间；
   - 默认权限的提示改为"还没有 {agent} 的可选权限模式…"；
   - menu 命名空间做了检查；
   - command / update 的措辞按 Codex 中文调整。
6. **比对基线时发现并修好的问题**：
   - 新会话标题在英文下问号前多一个空隙：改成文字和项目选择器放在同一个 span 里行内排列，空格写进文案。
   - 第一版修法让项目选择器被行高撑高，菜单低了约 22px：已改正。
   - 英文的默认权限提示读着别扭：已改写。
7. **英文 runner 上查出的真缺陷**：
   - 宿主验证失败发生在启动后约 200ms。那时主进程还没读完偏好、没定语言，重启确认框就回落成了中文（E2E-SEC-fake-host 两个用例因此失败）。
   - 现在确认框等语言定下来之后才弹。
8. **文档**：设计 5.7.7 的本地化部分、设置大纲、09-testing 的截图那一行都已更新；notes.md 记下了裁定、取舍和验证。

## 关键取舍

- UI-locale 选了方案 B，你已同意：只截代表页面的英文图。缺键由"键一致"测试兜住，不用把全部截图都翻一倍。
- 语言只按 `zh` 开头区分，不按地区细分：只有两套文案，繁体系统也归到简体中文，比显示英文更接近。
- HTML 里不写死 `lang`，由窗口按选中的语言设置。e2e 读这个属性取文案，所以测试和 App 选的语言一定一致。
- 规模：代码新增 423 行。其中 411 行你已接受；其余十来行是两次标题修正和确认框修正。文案 JSON 新增 765 行，不计入。

## 验证方式

- 本机：
  - 测试：i18n 18 条、ui-core 205 条、desktop 128 条、ui-screenshots 单元测试 4 条、trace-ids 24 条，都通过。
  - 检查：`pnpm lint` 和 `cargo xtask ci protocol`（193 条）都通过。
  - 截图：`en` 项目的用例都能走到截图这一步。
- ui-baseline：47745185254。
  - 33 张中文图有变化，原因分四类：时长 21 张、默认权限提示 2 张、语言一行 2 张、新会话标题 8 张。
  - 每张都裁出差异区域，新旧对照看过。
  - 22 张英文图逐页看过，没有撑破或截断。
- nightly e2e（英文界面）：
  - 47740271857 挂了 3 个，原因见上面第 7 条。
  - 修复后重跑 47747109922：97 个通过，只挂 1 个 E2E-NFR9-cli-crash，那是当时 main 上原有的问题，T277 已修好。
- PR #142：在 50275443（已合入 T277）上 8 个检查都通过，运行是 47749349529。
- 验收标准：两种语言的文案齐全、UI-locale 通过、重复键检测生效，三条都满足。

## 提交列表

```
2eb9b5d7 fix(desktop): the host-restart dialog waits for the app's language
c15f0a63 test(ui): baselines for the durations, the language row and English
bd60c452 fix(ui): the new-session heading's picker keeps its own height
8e5d0714 fix(ui): the new-session heading spaced by its text; a plainer English hint
2ecbbcf0 docs(design): localisation in two languages, the language setting
c4a821c1 test(ui): UI-locale, representative pages in English too
f07ca170 feat(i18n): English in the app
64649a32 feat(i18n): the English text
ac90ff35 feat: the language, the system's unless the settings choose one
5eadf6aa test(i18n): no text file repeats a key
a4ee4bb4 feat(i18n): Codex's durations and menu wording; a common cancel
```

另有两个由你完成的合并提交：3d25b142（合入 T279）、50275443（合入 T277）。

## 遗留问题 / 范围外发现

- 英文新会话标题里，问号前还有项目选择器自身 6px 的内边距，这是选择器悬停时的底色范围，我认为可以接受。
- 截图里会话标题、markdown 内容、权限选项仍是中文：它们是 fixture 里的数据，不是界面文案。
- 临时文件已全部删除：Codex 包的只读解包目录、文案草稿脚本、下载的基线和 e2e 产物都删了，没有任何东西拷进仓库。
