# T277 笔记

## 原因（2026-12-07）

### E2E-NFR9-cli-crash（每晚必挂）

- run 47719517988 和 45322640152 的报错一样：`buttons` 比期望多了一个。
- 原因：T272 的 C8 给出错卡片加了"显示详情"，用来展开 agent 自带的文本（stderr 尾部）。CLI 崩溃时 error 里有这段文本，所以卡片上多了这个按钮。adapter-crash 的错误里没有这段文本，所以那个用例一直是通过的。
- 改法（`9f0db5ef`）：`broken()` 只收集卡片上的"动作"。"显示详情"是带 `aria-expanded` 的展开按钮，用 `button:not([aria-expanded])` 把它排除在外，期望仍然只有"重试"。同一个辅助函数也用于 adapter-crash，两个用例都按新写法判断。

### E2E-S3（两晚）

- 46606985771 的 error-context：卡在 `review.locator("[data-utility-button]").click()`，等了 30 秒也没等到那个"+"。45923466567 的 Playwright 产物已过期，job 日志里是同一行超时。
- 原因：悬停时出现的"+"是 pierre 挂在那一行的行号格里的。之后 pierre 只要再画一遍这个文件的行（hunk 的操作行到了、Worker 的高亮回来了等），就会把行号格整个换掉；它记着的"悬停行"还是旧的那一行，于是把"+"挂回到已经不在文档里的旧行号格上。直到指针移到另一行之前，文档里都没有"+"。用例只等到"line 19 changed"可见就悬停、点击；在 nightly 的负载下，第二遍恰好落在悬停之后，就等满 30 秒。
- 第一次的改法（`1dc73cd9`）错了：照 T260 的 `reviewing()` 去等 `[data-line] span[style]`。但 `reviewing()` 用的是 README.md，有高亮颜色；S3 用的是纯文本 notes.txt，行里只有不带样式的 span，这个元素永远不会出现。S3 ×20（47737500214）因此 20 次全挂在这一行。本机探针也确认：纯文本文件的行是 `<span>line 1</span>`，没有颜色可等。
- 改法：不等某一遍画完，而是悬停之后点"+"，点不到就重来：先悬停第 1 行，再悬停第 2 行，保证指针换了行，pierre 会按当前的行重新挂"+"；单次点击 2 秒超时，整体 20 秒。

## 只挂过一晚的三项（只记录）

- **E2E-composer-steer-default**（45322640152）：报错 `round the page without reaching the request panel: 会话菜单 → 设置 → 设置`。"设置"出现了两次，说明按 Tab 以后读焦点时，焦点还没有移动。这是 **T270 写的 `activatePanel` 的竞态**：`press` 经 `sendInputEvent` 发出按键，按键是异步到达页面的，紧接着读 `document.activeElement` 可能还是上一站，于是被误判成"绕了一圈"。改法：每按一下 Tab，就轮询等焦点离开上一站，再判断是不是已经经过的元素。编排者决定在本任务里修，已改（`activatePanel` 每按一下 Tab 先等焦点离开上一站，调用方式不变）。
- **E2E-SEC-fake-host**（45923466567）：产物已过期，日志里只有失败的用例名，看不到原因。
- **E2E-slash-commands**（46908916788）：输入 `/zz` 后，20 秒内没有出现斜杠菜单（快照里输入框是 `/zz`，没有 listbox）。菜单只在会话的能力里有命令时才打开，看来那一次命令列表一直没有到会话。没有再查下去。
