# T279 汇报：pin-project-lite 0.2.17 被撤回

结论：Cargo.lock 里的 pin-project-lite 从被撤回的 0.2.17 换成了 0.2.19，只改了这一个包，PR #141 的 8 个检查全部通过，`license` 检查恢复正常。

PR #141：https://github.com/boris-w/cupper/pull/141 。在 1ea29a30 上 8 个检查全部通过：https://github.com/boris-w/cupper/actions/runs/47738878350

## 做了什么

- 执行 `cargo update -p pin-project-lite`，版本从 0.2.17 升到 0.2.19。Cargo.lock 里只有这个包的版本号和校验和两行有变化，没有连带升级任何别的包。
- 确认它不是直接依赖：所有 Cargo.toml 里都没有它，是 tokio、hyper、futures 等引进来的间接依赖。
- deny.toml 没有改，也没有加忽略项。代码改动为 0。

## 关键取舍

只升这一个包。cargo 选的是兼容范围内最新、没有被撤回的版本，不涉及其他依赖。

## 验证方式

- 先刷新本机索引（`cargo deny fetch`），再用旧的 lock 复现：`cargo deny check advisories` 报 `error[yanked]`，结果 FAILED。
- 换成新的 lock 后，`cargo deny check` 四项（advisories、bans、licenses、sources）全部 ok。用的 cargo-deny 是 0.20.2，和 CI 一致。
- cupper-host 带 test-harness 跑 clippy，通过；lib 测试 538 项全过。
- PR 上 8 个检查全部通过，`license` 检查恢复正常。

## 提交列表

- 1ea29a30 build: pin-project-lite 0.2.19, 0.2.17 being yanked

## 遗留问题 / 范围外发现

- 本机索引缓存旧的时候，`cargo deny check` 会报通过，复现不出撤回。本机核对依赖问题时要先刷新索引。
- T275 的 PR #139 还停在 T150 里，等你合并 main 后重跑。
