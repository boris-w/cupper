# T277 nightly：E2E-NFR9-cli-crash 与 E2E-S3

- 派发日期：2026-12-07
- 执行者：子 agent（前端与 e2e；T270、T272 的执行者）
- 分支：`fix/T277-nightly-nfr9`
- 依赖：无。T179 依赖本任务

## 来由

main 从 11-23 起停在 b9a7b05b，之后 nightly 的 e2e 每晚失败：

- **E2E-NFR9-cli-crash**（`nfr2-nfr9.spec.ts:127`）每晚必挂：断言出错卡片上的按钮只有"重试"，实际多了"显示详情"（例如 run 47719517988）。这是 T272 的 C8 给出错卡片加的展开按钮，T272 改了 `error.spec.ts`，没有改这里。
- **E2E-S3**（`review.spec.ts:251`）两晚失败（45923466567、46606985771），都是 `locator.click: Timeout 30000ms exceeded`。
- 各只失败一晚、只记录的：E2E-composer-steer-default（45322640152）、E2E-SEC-fake-host（45923466567）、E2E-slash-commands（46908916788）。

## 范围

**做**（计划 T277 一行）：

1. **E2E-NFR9-cli-crash**：断言跟上出错卡片的新结构。要核对的是"可执行的动作只有重试"，展开按钮不算动作；写法上按角色或标记区分，而不是把"显示详情"也列进期望。同文件里同类的断言（如果有）一并检查。
2. **E2E-S3**：下载两晚的 error-context，看点的是哪个元素、为什么点不到。T260、T270 查过审查文档在 hunk 到达和高亮完成后会重建文件头，点击会落空；如果是同一个原因，照它们的写法先等文档画完。原因在产品就先报告。
3. 只失败一晚的三项：各看一眼 error-context，写进汇报；不修。
4. 修完在 runner 上连跑：NFR9 ×10，S3 ×20（由 `main` 触发 e2e-repeat，同时给 `spec` 和 `test`）；最后在分支上跑一次 nightly 的 `job=e2e`。

**不做**：codex-drift（T278）。

## 验收标准

- [ ] 两项都给出原因；连跑通过，分支上的 nightly e2e 通过。
- [ ] 没有为了通过而加 sleep。
- [ ] PR 上 GitHub CI 的 8 个检查都通过，汇报里写上链接。

## 规模

- 停止线：80；硬停止线：120。

## 注意

- focus 用例本机不跑（守则第 10 条）。
- 守则第 1 条：不执行 merge、rebase。`gh` 只用只读命令；要推送、触发 workflow 时告诉 `main`，参数写全（`spec` 和 `test` 都给）。

## 工作方式

worktree 是 `.claude/worktrees/T037`，编排者已切到新分支 `fix/T277-nightly-nfr9`，从 main 开出（含本任务书）。

## 汇报要求

完成后按 `docs/templates/task-report.md` 的结构，把汇报全文作为最终回复返回。不要自己创建 `report.md`。汇报里不要写本机的绝对路径。
