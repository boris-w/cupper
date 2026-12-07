# T277 汇报

- 执行者：子 agent（执行者）
- 分支：`fix/T277-nightly-nfr9`（头 `0f6aeaab`，含编排者合进来的 main/T279）
- 完成日期：2026-12-07
- PR：https://github.com/boris-w/cupper/pull/138 ，8 个检查全过（运行 https://github.com/boris-w/cupper/actions/runs/47742338188 ，头 0f6aeaab）

## 做了什么

1. **E2E-NFR9-cli-crash**（`9f0db5ef`）：原因是 T272 C8 给出错卡片加了"显示详情"，用来展开 agent 自带的文本。CLI 崩溃时带这段文本，卡片上就多了这个按钮。`broken()` 现在只收集卡片上的动作，用 `button:not([aria-expanded])` 把展开按钮排除在外，期望仍然只有"重试"。adapter-crash 用的是同一个辅助函数。
2. **E2E-S3**：
   - 第一次改错了（`1dc73cd9`）：照搬 T260 的 `reviewing()` 去等带颜色的 `[data-line] span[style]`。S3 改的是纯文本 notes.txt，行里没有带样式的 span，所以 S3 ×20（47737500214）20 次全挂在这一行。
   - 读了 pierre 的源码后找到真正原因：悬停出现的"+"挂在那一行的行号格里。pierre 再画一遍行时（hunk 的操作行到了、Worker 的高亮回来了），会把整列行号格换掉；它记着的悬停行还是旧的，于是把"+"挂回已经脱离文档的旧格子。要等指针移到别的行，"+"才会回来。nightly 负载下，第二遍画正好落在悬停之后，点击就等满 30 秒。
   - 新改法（`102e1baf`）：悬停后点"+"，点不到就重来。每一轮先悬停第 1 行、再悬停第 2 行，保证指针换过行；单次点击 2 秒超时，整体 20 秒。T260 那行等待已删掉。
3. **activatePanel 竞态**（`d50059bf`，T270 留下的）：每按一下 Tab，先轮询等焦点离开上一站，再判断是否绕回已经走过的元素。调用方式不变。E2E-composer-steer-default 那一晚的失败就是这个原因。
4. **notes.md**（`4f8cbb44`、`e586f764`，S3 一节在 `102e1baf` 改正）：写了各项原因，以及只挂过一晚的三项。

## 关键取舍

- S3 不用"等某一遍画完"。纯文本没有颜色可等；hunk 行和高亮哪个先到，取决于机器负载，没有可靠的完成信号。所以改成"点不到就换行重悬停"。先悬停第 1 行，是为了让指针确实换过行：pierre 判断是否同一行时比较的是行元素，换过行就一定会按当前这一遍的行重新挂"+"。
- 没有改 E2E-review-comment。它用 README.md，等颜色的写法对它有效，而且一直通过。按范围只改 S3。

## 验证方式

| 项目 | 运行 | 结果 |
|---|---|---|
| NFR9 ×10 | https://github.com/boris-w/cupper/actions/runs/47737491200 | 10 passed |
| NFR1-3 ×20（workers=1） | https://github.com/boris-w/cupper/actions/runs/47737508830 | 20 passed，另一轮 40 passed |
| S3 ×20（第一次改法，`e586f764`） | https://github.com/boris-w/cupper/actions/runs/47737500214 | 20 failed，原因见上 |
| S3 ×20（新改法，`102e1baf`，workers=1） | https://github.com/boris-w/cupper/actions/runs/47741004589 | 20 passed |
| 分支 nightly `job=e2e`（`0f6aeaab`） | https://github.com/boris-w/cupper/actions/runs/47745165302 | success；e2e 99 passed、0 failed；test-e2e-focus ok；其余作业全部 success |
| PR #138 | https://github.com/boris-w/cupper/actions/runs/47742338188 | 8/8 pass |

- 本机：eslint、prettier、tsc 通过。
- 本机还跑过一次 S3 和三次单份探针，只用来看 DOM 和看能不能跑通，不作为结果。探针文件没有提交，下载的产物已删除。
- 改动量：+31/−14（tools/e2e，不含 docs），停止线 80，硬线 120。

## 提交列表

```
0f6aeaab Merge branch 'main' into fix/T277-nightly-nfr9
102e1baf test(e2e): E2E-S3 hovers again until the "+" is there
e586f764 docs(task): T277 notes, the activatePanel fix
d50059bf test(e2e): activatePanel waits for each Tab to move the focus
4f8cbb44 docs(task): T277 causes and the one-night failures
1dc73cd9 test(e2e): E2E-S3 hovers a line once the review document is highlighted
9f0db5ef test(e2e): NFR9's error card has one action, its details aside
```

## 遗留问题 / 范围外发现

1. **产品缺陷（请记进交接事项）**：审查文档里，pierre 重画一个文件的行后（hunk 操作行到了、高亮回来了、注释变了），悬停出现的"+"会挂回已经脱离文档的旧行号格，界面上看不到。用户要把指针移到另一行，"+"才会出现。
   - 原因在 pierre 1.6.4 的 InteractionManager：同一个 `pre` 再次 `setup` 时不清掉 `hoveredLine`，`placeUtility` 仍把"+"挂到旧的 `numberElement` 上。
   - 真实用户一般会移动鼠标，影响不大。以后做审查文档的任务时可以评估要不要修：例如重画后按当前行重新定位悬停行，或者向上游报。
2. **只挂过一晚的三项**（只记录，没修）：
   - E2E-composer-steer-default（45322640152）：就是上面第 3 项的 activatePanel 竞态，已修。
   - E2E-SEC-fake-host（45923466567）：产物已过期，日志里看不到原因。
   - E2E-slash-commands（46908916788）：输入 `/zz` 后 20 秒内没出现斜杠菜单，看来会话的命令列表一直没到。没有再查。
3. 教训：照搬别的用例的等待条件之前，先确认两边的前提一样（这次是 README.md 有颜色，纯文本没有）。第一次提交前我没在本机单跑一遍 S3，结果白跑了一组 S3 ×20。
