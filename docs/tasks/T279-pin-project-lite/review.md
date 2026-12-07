# T279 评审

- 评审人：编排者
- 日期：2026-12-07
- 结论：**通过，合并**（PR #141）

## 核对

- **规模**：只改 `Cargo.lock` 两行（版本号和校验和），代码改动为 0。
- **CI**：PR #141 https://github.com/boris-w/cupper/pull/141 ，1ea29a30 上 8 个检查全过（run 47738878350），`license` 恢复正常。
- **复现**：刷新索引后，旧的 lock 报 `error[yanked]`，新的 lock 四项全过；cargo-deny 0.20.2，与 CI 一致。

## 逐项意见

1. `pin-project-lite` 是间接依赖，只升这一个包，没有连带升级。
2. `deny.toml` 不加忽略项。

## 记下的点

- 本机索引缓存旧时 `cargo deny check` 会报通过、复现不出撤回；我第一次在本机核对就是这样，靠下载 CI 的 cargo-deny 日志才看到 `error[yanked]`。本机核对依赖问题先刷新索引。
- 它挡着的 PR #138–#140、#142：合并后由我把 main 合进各分支重跑。
