# T113 Codex 兼容矩阵与 B 层补录

- 派发日期：2026-12-07（2026-11-23 第一次派发后，代码部分拆成 T274、T275，都已合并）
- 执行者：子 agent（CI 与工具；T274、T278 的执行者）
- 分支：`test/T113-codex-compat`
- 依赖：T112、T274、T275（都已合并）。T273、T157 依赖本任务

## 背景

作者 2026-11-23 同意由子 agent 用本机已登录的真实 Codex 跑本任务，消耗的额度作者同意（`docs/meetings/2026-11-23-manual-acceptance/` D4）。第一次开工时估算发现兼容套件只支持 Claude，代码部分拆了出去：T274 让套件能跑 Codex（只用假 agent），T275 补了 sanitize 和 rec-shape-diff。本任务只剩真实运行和入库。

## 范围

**做**（计划 T113 一行）：

1. **真实运行**：`cargo xtask compat --real --agent codex`，用作者配置里的默认模型、推理档位 low（T274 已这样实现）。覆盖 Q8 复核、Q25、Q34、未信任项目拒绝启动（COMPAT-untrusted-project-codex）。T113 估算时预计 150–250 个回合。
2. **B 层金样例**：用宿主重录取消场景，补 GOLD-B-codex-s07（`gold_b.rs` 里加一行 `gold_b_codex_...`，T274 已做好按录制头选 agent）。
3. **已验证范围**：写进清单（MAN-compat-codex 的证据，格式见 `docs/manual/README.md`）。
4. **核实 T274 汇报里"给 T113"的两节**：Codex 的崩溃方式（`KillCli` 后下一个 prompt 以 restartable 失败、再下一个正常完成），以及六条真实运行要核实的假设。逐条写结论；与假设不符的，剧本或判定要跟着改。
5. **交接事项里接收任务含 T113 的各行**：逐条处理或说明不处理的原因。codex-drift 积累的影响项（imageGeneration 和音频的 `fileId`、`moderation`、错误类别映射，含 T278 新增的花费上限类错误）只核对、只记录，升级适配器不在本任务。

**真实运行的约束**（P-14 及计划第 1 节）：
- 只在临时仓库里运行；不读写 `~/.codex`、`~/.claude`（包括 `auth.json`），T274 已让 Codex 运行不读 `~/.codex` 的任何文件；
- **真实运行之前先告诉 `main`**：`main` 请作者用一条命令备份 `~/.codex/config.toml` 和 `hooks.json`，确认备份好了你再跑；跑完告诉 `main`，由作者用 `cmp` 比对，只回报变没变；
- 外发请求不带个人信息；Codex 走作者的网关时会因过载重连，结果"不确定"时重跑（T102）。

**入库前**：录制和报告过 `tools/sanitize` 和本机敏感词清单（`.private/sensitive-words.txt`），结果和清单交 `main` 审阅；作者抽查是可选的。

**不做**：升级 codex-acp；改 codex-drift 工具。

## 验收标准

- [ ] COMPAT-untrusted-project-codex、GOLD-B-codex-s07 通过；MAN-compat-codex 有证据。
- [ ] T274 的崩溃方式和六条假设逐条有结论；交接事项逐条有结论。
- [ ] 入库内容过敏感词扫描、经 `main` 审阅。
- [ ] PR 上 GitHub CI 的 8 个检查都通过，汇报里写上链接。

## 规模

代码应当很少（剧本或判定按实测修正）。开工前估一遍报给 `main`，等回复再跑真实运行。

## 注意

- 守则第 1 条：不执行 merge、rebase。`gh` 只用只读命令。
- 守则第 7 条：外发请求不带作者的邮箱、姓名、账号。
- 参考：T274 的汇报（`docs/tasks/T274-compat-codex/report.md`）、T278、T269 的审阅记录，T102、T066 的实测。

## 工作方式

worktree 是 `.claude/worktrees/T052`，编排者已切到新分支 `test/T113-codex-compat`，从 main 开出（含本任务书）。

## 汇报要求

完成后按 `docs/templates/task-report.md` 的结构，把汇报全文作为最终回复返回。不要自己创建 `report.md`。汇报里不要写本机的绝对路径。
