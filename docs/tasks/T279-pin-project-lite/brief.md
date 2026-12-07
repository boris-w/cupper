# T279 pin-project-lite 0.2.17 被撤回

- 派发日期：2026-12-07
- 执行者：子 agent（宿主与界面；T275 的执行者）
- 分支：`fix/T279-pin-project-lite`
- 依赖：无。所有 PR 的 `license` 检查都被它挡住，优先做

## 背景

2026-12-07 起，PR 上的 `license` 作业里 `cargo-deny`（0.20.2）报 `error[yanked]: detected yanked crate (try cargo update -p pin-project-lite)`（例如 PR #138 的 job 146360843340）：Cargo.lock 里的 `pin-project-lite 0.2.17` 被 crates.io 撤回。它是间接依赖（tokio、hyper、reqwest、futures 等都用它）。本机的索引缓存旧，`cargo deny check` 在本机报通过，要先刷新索引才能复现。

## 范围

**做**：

1. `cargo update -p pin-project-lite`，只改 `Cargo.lock`。确认它不是直接依赖；如果连带升级了别的包，逐个列在汇报里，说明为什么不能避免。
2. 本机刷新索引后 `cargo deny check` 通过（advisories、bans、licenses、sources）。
3. 宿主测试和 clippy 通过（单份）。

**不做**：升级其他依赖；改 `deny.toml`（不加忽略项）。

## 验收标准

- [ ] `cargo deny check` 通过，`Cargo.lock` 里的 `pin-project-lite` 是未撤回的版本。
- [ ] PR 上 GitHub CI 的 8 个检查都通过，汇报里写上链接。

## 规模

只改 lock 文件，代码改动应为 0。

## 注意

- 守则第 1 条：不执行 merge、rebase。`gh` 只用只读命令；要推送时告诉 `main`。
- T275 的 PR #139 也被这条挡住，T150 保持不动。

## 工作方式

worktree 是 `.claude/worktrees/T054`，编排者已切到新分支 `fix/T279-pin-project-lite`，从 main 开出（含本任务书）。

## 汇报要求

完成后按 `docs/templates/task-report.md` 的结构，把汇报全文作为最终回复返回。不要自己创建 `report.md`。汇报里不要写本机的绝对路径。
