# cupper 开发任务拆分（M1a、M1b）

- 版本：v1.3.96
- 日期：2026-10-20
- 状态：v1.0 已确认（2026-10-19，用户确认任务的顺序和粒度，tag `gate/plan`）；v1.1 按用户决定"界面 100% 复刻 Codex"修订（D04）；v1.2 落实安全工程师对请求面板的确认条件（D04 第 2 轮）；v1.3 写进技术验证 T003 的结论（D05），待编排者确认
- 依据：技术设计 v1.6（[`02-design.md`](02-design.md) 与 [`design/`](design/12-milestones.md)；v1.0 打 tag `gate/design`）；PRD v1.3（[`01-prd.md`](01-prd.md)）；界面复刻程度的用户决定 F1–F6 [`meetings/2026-10-19-ui-fidelity/minutes.md`](meetings/2026-10-19-ui-fidelity/minutes.md)（v1.1，任务书 [`tasks/D04-ui-fidelity-revision/brief.md`](tasks/D04-ui-fidelity-revision/brief.md)）；请求面板的安全确认 [`meetings/2026-10-19-ui-fidelity/security-engineer.md`](meetings/2026-10-19-ui-fidelity/security-engineer.md)（v1.2，任务书 [`brief-r2.md`](tasks/D04-ui-fidelity-revision/brief-r2.md)）；技术验证 T003 的汇报 [`tasks/T003-tech-validation/report.md`](tasks/T003-tech-validation/report.md)（v1.3，任务书 [`tasks/D05-t003-findings/brief.md`](tasks/D05-t003-findings/brief.md)）；ADR-01 至 ADR-11；设计评审纪要 [`meetings/2026-10-16-design-review/minutes.md`](meetings/2026-10-16-design-review/minutes.md)；用户决定 [`meetings/2026-10-16-gate-design-decisions/minutes.md`](meetings/2026-10-16-gate-design-decisions/minutes.md)（含"补充：Apple Developer 账号"）；计划评审意见与第二轮确认 [`meetings/2026-10-16-plan-review/`](meetings/2026-10-16-plan-review/agenda.md)，编排者裁定（[`tasks/P02-plan-revision/brief.md`](tasks/P02-plan-revision/brief.md)、[`brief-r2.md`](tasks/P02-plan-revision/brief-r2.md)）
- 用途：编排者照着本文件逐个写 brief、派发任务（[`00-process.md`](00-process.md) 的"任务生命周期"）；任务完成后在第 9 节打勾。对评审意见的逐条回应见 [`tasks/P02-plan-revision/responses.md`](tasks/P02-plan-revision/responses.md)

## 0. 结论

- **共 137 个任务**：M1a 78 个（含 2 个条件任务），M1b 54 个（含 5 个条件任务），"发布（推迟）"5 个。规模：M1a 非条件任务 S 3、M 48、L 25；M1b 非条件任务 S 11、M 26、L 12；发布组 S 1、M 1、L 3。L 的都在表后注明了为什么不再拆。
- **没有远端也能验收**（U-P1：先不建远端）：所有 CI 检查都经 `cargo xtask ci <作业>` 在本机干净的 worktree 里执行，workflow 文件照写、暂不启用；入库的只有结构化摘要（1.8）。M1a 退出改为在作者机器上连跑 20 次加 5 次降速变体（T099）；本机替代不了的两项（macOS 14、15 上的对端校验，CI 负载下的稳定性）在 T099、T179 的记录里列为缺口，由用户确认。
- **M1a 关键路径**（按规模加权，S=1、M=2、L=3，共 35；2026-10-19 v1.3.11 后）：T001 → T010 → T011 → T017 → T012 → T013 → T031 → T033 → T043 → T088 → T044 → T046 → T090 → T091 → T099。v1.3.11 拆分 T043 后，交互接线（T088）串在 T043 与 T044 之间，关键路径由 33 增至 35；桌面链等其他零松弛链见第 3.4 节。任务表里加粗的编号在零松弛的链上。
- **M1b 关键路径**（从 T099 起，共 21；v1.3.86 拆出 T221 后由 17 增至 19，v1.3.87 拆出 T238 后增至 21）：T099 → T120 → T221 → T121 → T130 → T131 → T238 → T148 → T154 → T179。
- **v1.3 的变化**（D05：技术验证 T003 的结论，设计 v1.6；明细见 2.8）：K1 已通过，T057 不触发；T050 的扩展消息全部走 SDK，加两条 SDK 约束的用例；T055 加 `CommandsChanged` 去重和新的关闭顺序；T038 按"对 Claude 工具命令只剩祖先链"设定血缘信号的期望；T063、T066 观察多次 resume 后的进程数，T066 加 6 会话和关闭时有命令运行两个剧本；T074 的 Electron 起始版本改为 44.x 的最新补丁。依赖和波次不变。
- **v1.2 的变化**（D04 第 2 轮：安全工程师对请求面板"附条件可以"，设计 v1.5；明细见 2.7）：请求面板的焦点、编号、"拒绝并附一条消息"的规则写进 T083；导航键清掉尚未用掉的输入（T077）；宿主核对 `digit` 与序号（T031）、记录 `reply_to`（T011、T012、T043）；还原确认按触发来源分开（T130、T131、T139）；通知没有操作按钮的单元测试（T150、T158）；新增 E2E-SEC-panel-numbering、E2E-reject-with-message、E2E-SEC-revert-confirm、UNIT-notifier-no-actions。依赖和波次不变。
- **v1.1 的变化**（D04：用户决定界面 100% 复刻作者本机安装的 Codex，设计 v1.4、PRD v1.3；明细见 2.6）：
  - 界面任务按设计 v1.4 的 Codex 规格改写"做"和验收；T084 直接用设计 5.7.10 的 token，不再等 T106。
  - 审批和提问改为替换输入框位置的请求面板：T083 改为"请求面板与请求记录行"，输入框和排队消息拆到新增的 T086；真实输入规则的变化在 T077，e2e 在 T090–T093（新增 E2E-SEC-panel-arming）。请求面板的安全落点待安全工程师确认（设计 Q41，8.2 的 P-23）。
  - F3 定为进 M1 的元素都有了归属（5.8）：新增 T132（回合改动卡片与撤销）、T149（排队消息的编辑与插话，`session/queue_edit` 提前到 M1b，属于附加，在契约冻结之前写进契约）。
  - T106 改为"复刻核对：暗色与未核实项"，可以提前，只有 T152 依赖它；M1b 的界面任务不再依赖 T106，M1b 由 B1–B8 变为 B1–B7。关键路径不变。
  - 以后的界面任务可以按 F2 只读查看本机 App 包（1.11）。
- **v0.3 的变化**（第二轮确认的 17 条条件，明细见 2.5）：
  - 本机 CI 补细则：机器级锁，e2e、`ui`、性能、nfr1 类作业串行；"干净 worktree"的含义；摘要里加逐编号结果清单；截图元数据只严格比对 Chromium；`security-macos14` 在作者机器上运行，不算作 macOS 14 的覆盖（1.8）。
  - 5.8.1（设计 v1.3）落到任务：`dev_key` 只接受拉起宿主的进程（T021、T030、T037）；CLI 按构建种类校验宿主，自用构建的 CLI 编进宿主的 cdhash（T005、T045、T092）。
  - M1b 的界面任务都依赖视觉规格 T106；T106 由子 agent 只读主仓库里的参考图（P-20 已裁定）。
  - 自用构建关闭 `enableCookieEncryption`，`disable-library-validation` 也给 helper，验收用 T160 自己的产物；剩余风险写进"自用前须知"和 T157。
  - 更正：退化模式下 CLI 照常按 uid 只读接入，`install_cli` 不隐藏；K7 不通过的影响只有 NFR-8 不成立和 TCC 授权要重新确认（7.3）。
- **v0.2 的主要变化**（明细见 2.4）：
  - 验收挂错任务的都改了（测试 #2、#3）：T033 只验收网关层；宿主集成测试拆成 T062、T063、T068、T069 四个，依赖一满足就派发。每个进程级用例需要的执行者，都在它所属任务的前置闭包里，核对方法见 P02 的 `notes.md`。
  - 用例编号改为"登记表加自动推导"：精确匹配，并核对用例确实执行并通过（1.6、T002）。设计里的编号已统一成完整写法（设计 v1.2）。
  - 界面：token 和三栏外框提前到 M1a 的 T084；输入框预留插槽；复刻度贯穿 M1b，包括视觉规格 T106、两次 MAN-ui6、复刻度修正 T148（1.11）。
  - 自用构建单独一套身份和数据目录，开启 hardened runtime；T160 合并时附"自用前须知"（P-5、P-15）。
  - 新增 Electron 大版本跟进 T107；SP-6 拆成 T103 和 T108，T103 排在代码高亮之后。
  - 安全要求写进任务：兼容套件的自我约束（T064）、真实录制过本机敏感词清单并由用户抽查（T052、T066、T113）、Q35 以私钥隔离为通过条件（T105）、委托票据的安全要求（T079）。
- **检查点**：K1 技术验证 T003 → 驱动层（已通过，2026-10-19）；K2 测量闸门 T078 → K3 契约冻结 T016；K12 首批真实录制 T066；K4 M1a 退出 T099；K5–K9 是 M1b 的验证与 SP-6；K10 M1b 退出；K11 账号到位（4.4）。
- **还需要用户定的事**：第 6 节第 1 行（上游反馈；T099、T179 的缺口届时确认），以及 T106 之前补截暗色主界面等截图（第 6 节第 12 行）。P-16 至 P-21 都已处理（8.1）；第 8.2 节有 1 条需要编排者处理的事项。

## 1. 拆分原则

### 1.1 粒度与规模

- 一个任务交给一个子 agent 一次完成，在独立 worktree 的独立分支上开发、测试、提交（[`CLAUDE.md`](../CLAUDE.md) 的子 agent 守则）。
- 规模按改动行数估计（含测试，不含生成物、录制、金样例、截图基线和字体等夹具文件）：

  | 规模 | 行数 | 说明 |
  |---|---|---|
  | S | ≤ 400 | 半天到一天 |
  | M | 400–900 | 一到两天 |
  | L | 900–1,500 | 两到三天；表后的注写明为什么不能再拆 |

- 分支名按 [`CLAUDE.md`](../CLAUDE.md) 的约定：`<类型>/<编号>-<英文短名>`，例如 `feat/T043-session-actor`；技术验证类任务用 `spike/<编号>-<短名>`，代码放 `spikes/<编号>-<短名>/`，不进产品代码。
- 上限约 1,500 行。子 agent 开工后发现会明显超出，先停下来汇报，由编排者按注里的拆分点拆成两个任务，不硬塞进一个分支。
- 执行经验（2026-10-19，M1a 前两波）：测试通常占改动的 40%–55%，例如 T024 实现约 690 行、测试约 560 行。测试基础设施类任务，测试客户端和断言辅助本身就很大：T051 的测试实际 922 行，估计时只算了约 420 行。写任务书和估行数时，把测试和测试辅助单独列一项。
- 执行经验（2026-10-19，M1a 第 3–5 波）：宿主任务的实现常比草估多出约 70%，rustfmt 会把字段多的结构体字面量展开；组合多个纯核心的性质测试要模拟很多端口，约多出 50%。估规模时，实现按草估的 1.7 倍、组合性质测试按 1.5 倍计（T058 的建议）。

### 1.2 每次合并后 main 都可用

- **每个任务的基本验收**：`cargo xtask ci pr` 在本机干净的 worktree 里通过（1.8）；新增的 IT、E2E 用例在本任务里连续跑 10 次全绿，次数和摘要写进汇报（测试 #7）。表里的"验收"一栏只列这之外的内容。界面任务（T081–T086、T130–T132、T139–T149、T150–T154）的汇报另附复刻度审阅用的截图，在使用系统字体（SF Pro、苹方）的 e2e 构建里截取，不用开源字体的回归基线（1.11）。
- **未实现的方法统一返回 `unsupported`**：宿主按方法注册执行者，没有执行者的方法返回 `unsupported`。M2、M3 的方法（`diag/export`、`stream/ack`）以及 `session/queue_edit` 的 `remove`、`move` 两种 op 在 M1 结束时仍是这样（`queue_edit` 的 `replace`、`steer` 按 F3 在 T149 实现）；`host/prepare_upgrade` 在 T183 之前也是。为了不掩盖遗漏，T033 加 UNIT-unsupported-set：枚举协议的全部方法，断言"返回 `unsupported` 的集合"恰好等于按里程碑允许的集合；T099、T179 各核对一次（测试 #8）。
- **接口由使用方先定义，实现方后接上**：例如 T040 定义 `driver::api`，T043 用进程内替身测试，T055 实现；T043 的快照端口在 T061 合并前为空，回合快照记为 `skipped`，不带 `reason`（T043 裁定：写 `not_a_repo` 对 git 项目是错的）。替身只出现在测试代码里。
- **测试任务"就地修"的上限**：单处修复不超过 100 行、不改接口；超出的另开 fix 任务，测试任务先把相关用例标为待修（测试 #10）。
- 不留技术债（[`CLAUDE.md`](../CLAUDE.md) 的工程原则）：条件任务只在触发时派发，触发前不写后备代码（P-7）。

### 1.3 契约先行

- 协议的全部类型（含 M1b 才用的方法和事件）在 T010–T015 完成，宿主、CLI、host-client、界面都在它之后；`driver::api` 在 T040；ShellAPI 里与协议无关的部分在 T070，依赖协议类型的部分（`HostPort`、`PrivilegedAction` 等）在 T071；帧级 TS mock 宿主和 HostPort 合同测试在 T071。
- 冻结（T016）排在测量闸门 T078 之后，并且依赖 ShellAPI 的主要使用方 T077、T081–T083、T085、T086（P-1）。冻结前修改契约：单独提交，在同一任务里重新生成 `packages/protocol`，在汇报里列出改了什么；T015 的生成物一致性检查从那时起一直开着。冻结之后只能附加（[5.12.5](design/12-milestones.md#5125-契约冻结清单)），`xtask ci protocol` 把关。

### 1.4 测试基础设施先行

| 基础设施 | 任务 | 之后的使用者 |
|---|---|---|
| 本机 CI 入口 `cargo xtask ci` | T001 | 全部任务 |
| 用例编号登记与 trace-ids | T002 | 每个任务在 `tests/ids.toml` 里登记自己产出的编号 |
| 时钟、纯核心框架、静止屏障的参与者登记 | T022 | 全部宿主任务；T047 在它上面实现 `test/clock_advance` |
| 启动载荷、`test_config`（含 `durations`）、故障点框架 | T023 | 全部宿主任务 |
| 只运行网关的测试夹具（test-harness 门控） | T030 | T033、T073 的 `dev_key` 用例由拉起夹具的测试进程出示密钥 |
| 假 agent、录制格式与回放、敏感词扫描 | T051、T052、T067 | 驱动、集成测试、金样例、测量闸门、真实录制 |
| test-harness 测试接口（`clock_advance`、`seed`、录制导出） | T047 | 集成测试、闸门、兼容套件 |
| 故障点夹具（断言库） | T069 | T121、T124 只登记新的故障点 |
| 帧级 TS mock 宿主、HostPort 合同测试 | T071 | T076 用同一套合同测试真实实现；界面截图 |
| token、三栏外框、页面骨架 | T084 | 全部界面任务 |
| 截图回归设施、`xtask ci ui` | T118 | 全部界面任务 |
| 行类型注册表、基础组件 | T128 | 全部界面任务 |
| e2e 夹具与辅助函数（一次给齐）、`@smoke` 标签 | T090 | 全部端到端任务只新增用例文件 |
| 兼容套件框架 | T064 | 真实录制（T066、T113） |

时间相关的两条规则（测试 #4）：

- 新增定时器的任务，在同一任务里把时长接到 `test_config.durations`，用例用短时长，不等 T047。
- 新增 actor 的任务，在 T022 的静止屏障里登记；没有登记就启动时，debug 构建断言失败。T047 另有一个用例枚举全部 actor 类型。

### 1.5 并行与区域

区域借用 CODEOWNERS 的思路，判断哪些任务可以同时进行而不冲突：

| 区域 | 代号 | 路径 |
|---|---|---|
| 工程与 CI | C | 根目录配置、`.github/`、`tools/trace-ids`、`tools/license-gate`、`tools/codex-drift`、`tests/` |
| 协议 | P | `crates/cupper-protocol`、`protocol/`、`tools/gen-protocol-ts`、`tools/schema-compat`、`packages/protocol` |
| Rust 宿主 | H.core、H.store、H.gw、H.idx、H.orch、H.drv、H.git、H.rt、H.diag | `crates/cupper-host/src/` 下对应模块（core 含 clock、supervisor、test 接口；idx 含 attention、trust、settings） |
| 系统接口 | H.sys | `crates/cupper-sys` |
| CLI | H.cli | `crates/cupper-cli` |
| 假 agent 与测试数据 | H.fake | `crates/cupper-fake-agent`、`testdata/`、`tools/sanitize`、`tools/rec-shape-diff` |
| xtask 与运行时 | H.xt | `crates/xtask`、`runtime/` |
| TS 库 | T.lib | `packages/shell-api`、`packages/i18n`、`packages/host-client` |
| 界面 | T.ui | `packages/ui-core` |
| 原生扩展 | D.nat | `crates/cupper-desktop-native` |
| 桌面主进程 | D.main | `apps/desktop` |
| 文档、原型实测 | Doc、SP | `docs/user/` 等；`spikes/` |

规则：

- 不同区域的任务可以并行；同一区域的任务默认串行，除非 brief 写明各自拥有哪些目录或文件。以下几处必须写明：
  - 界面：T080 负责状态层与查询，T136 负责安全规则（v1.3.28），T084 负责外框、骨架和插槽，T128 负责行类型注册表和基础组件，T118 负责截图设施（v1.3.22）；T082 只写行列表和消息类的行；T083 写请求面板和请求记录行，T086 写输入框和排队消息，两者经 T084 的输入框位置插槽衔接（v1.1）；T085 写新建会话页（桌面 #2）。
  - 输入框：T086 预留底栏左右两组插槽和弹出层挂载点，T242、T141、T142、T145、T149 只新增文件；T142、T145 与 T244 共用弹出层，串行（桌面 #4）。
  - 桌面主进程：M1b 里改 `apps/desktop` 的任务（T131、T142、T147、T152、T153）在 brief 里列出各自负责的文件。
  - e2e：T090 一次给齐辅助函数，T091–T093 只新增用例文件（桌面 #13）。
  - 测量闸门：T078 的负载页面和钩子放测试专用目录，不碰 T077 的文件（桌面 #10）。
- 共享的热点和避免冲突的约定：
  - 工作区成员用通配（`crates/*`、`packages/*`、`apps/*`、`tools/*`），新 crate 和 package 不改根清单；`[workspace.dependencies]` 的冲突由编排者合并时处理。
  - `crates/cupper-host/src/lib.rs` 只放 `mod` 声明，各模块的接线放在模块内部。
  - `xtask ci` 的每个作业一个文件；workflow 同样一个作业一个文件。
  - i18n 文案按功能分文件（`locales/<语言>/<功能>.json`）。
  - `tests/ids.toml` 按任务分段，每个任务只追加自己的一段，不需要删行（1.6）。
  - 表结构在 T160 之前只改 `0001`（P-4）。
- 实际并行度：作者机器上同时运行的子 agent 建议不超过 3–4 个（Rust 编译占 CPU）；e2e、`ui`、性能、nfr1 这几类作业由 `xtask ci` 的机器级锁串行（1.8）。
- 截图基线的合并顺序：T152 修正暗色取值、加上半透明侧边栏时，一并更新它影响到的已有基线；与 T152 同波的界面任务（v1.1 为 T130、T145、T149、T151）等 T152 先合并，再在新的取值下重新生成各自新增的基线后合并。

### 1.6 用例编号与登记

- 验收引用 [5.9.10](design/09-testing.md#5910-测试编号与人工验证清单) 的编号；本计划新增的编号写"新增"，命名同样是 `<层>-<范围>-<名称>`，截图回归用 `UI-` 前缀（设计 v1.2 已写进 5.9.10）。设计里的编号已统一成完整写法，trace-ids 只做精确匹配（P-3，测试 #6）。
- **登记表加自动推导**（测试 #5；设计 v1.3 的 5.9.10 已改为这套机制）：
  - `tests/ids.toml` 列出设计和本计划里的全部编号，每个编号带：里程碑、产出任务、所属套件（PR、每晚、发布、人工）、状态。
  - 一个编号分几次完成时，登记成若干子编号，全部子编号通过才算通过。本计划用到的有：
    - IT-NFR9-failpoints = `-core`（T069）+ `-git`（T229）+ `-worktree`（T236）；
    - UNIT-cli-resolver、UNIT-option-map、GOLD-A-option-map、GOLD-A-tool-fields = `-claude`（T053、T054、T095）+ `-codex`（T110、T111）；
    - E2E-new-session-agent、MAN-compat、COMPAT-untrusted-project = `-claude` + `-codex`；
    - MAN-notification = `-spike`（T101）+ `-product`（T254）；
    - MAN-ui6 = `-shell`（T152）+ `-full`（T148）；
    - UI-settings = `-agents`（T151）+ `-general`（T147）；
    - IT-sys-peer = `-current`（T021，作者机器上的系统）+ `-macos15` + `-macos26`（每晚由 `security-peer` 在 runner 上跑）；`-macos14`、`-current` 自 2026-11-02 不适用（最低支持版本提到 15；用户的 Mac 是 macOS 26，由 `-macos26` 覆盖，M1a 同步会 D2）。
    - PERF 编号一律登记为 `status = "record"`（只记录）：在登记的套件里有 `measured` 或 `pass` 就算完成，不按预算判定；托管 runner 的摘要把 PERF 结果记作 `measured`；登记为 `active` 的编号只有 `measured` 时算问题（M1a 同步会 D1，T219）。
  - 互为替代的条件任务（T131 与 T139、T250 与 T158）登记同一个编号，由实际派发的那个产出；MAN-keyboard 每个 Electron 大版本做一次（T077、T107），证据按版本区分。
  - "待完成"由 trace-ids 自动算出，任务不手工删行。
  - trace-ids 读测试运行结果（cargo-nextest 的 JUnit 报告和 Playwright 的 JSON 报告；stable 工具链下 libtest 的 JSON 输出不可用），确认编号确实执行、通过，并且跑在登记的套件里。`#[ignore]`、`test.skip` 的用例不算。
  - 人工项（MAN）的证据是 `docs/` 下带日期和版本的记录，格式见 `docs/manual/README.md`（T173；登记表的 `versions` 有 `any`、`major`、`exact` 三种精度，`any` 只要求写上版本）；MAN-keyboard 要与当前 Electron 大版本对得上，升级后旧证据失效。
  - 条件任务的编号在检查点通过后标为"不适用（Kx 已通过）"，不挡里程碑退出（P-7）。
  - 对端校验的编号按 runner 的 macOS 大版本记作 IT-sys-peer-macos15、-macos26（v1.3.69 起由 CI 覆盖，2026-11-02 起为 15 和 26）。本机跑的 `security-peer` 只记作 `IT-sys-peer-current`（该编号自 2026-11-02 不适用），摘要记下系统版本。
  - 里程碑退出时，trace-ids 读入库摘要里的逐编号结果清单（1.8），所以"待完成为空"可以从仓库复核。
- 端到端用例按 5.12.4 的〔PR〕〔晚〕标 `@smoke` 或不标，trace-ids 核对每个编号的套件（T090）。

### 1.7 条件任务与可以提前的任务

- **条件任务**（名称前标"（条件）"）只在检查点不通过时派发：T057（K1 已通过，不触发）、T079（K2 已达标，不触发）、T119、T139、T158、T159；T162 在 Q35 *通过*时派发。依赖图里用虚线表示。
- **可以提前的任务**（前置一栏标"可提前"）：T101、T102、T104、T105、T106（v1.1）、T110、T114。依赖满足后可以在 M1a 期间派发，但评审资源优先给 M1a 的关键链。其余 M1b 任务在 T099 之后派发。

### 1.8 CI（GitHub Actions，本机可复现）

v1.3.65 起，用户决定建 GitHub 公开仓库 `boris-w/cupper`，CI 放到 GitHub Actions 上跑，每个任务一个 PR，替换 U-P1"先不建远端"（`docs/meetings/2026-10-26-github-remote/`）；T197 落实，v1.3.69 按落实后的情况改写本节。PR 以 GitHub 上 `pr` 组合各作业的检查为准；本机的 `cargo xtask ci <作业>` 照旧可用，用于复现和合并前的自查。

| 项 | 做法 |
|---|---|
| 统一入口 | `cargo xtask ci <作业>`，作业与 [5.1.6](design/01-repo-build-ci.md#516-ci-流水线) 一一对应（`rust`、`protocol`、`ts`、`ui`、`license`、`testdata-scan`、`e2e`、`security-peer`、`compat-framework`），另有组合作业 `pr`（每个 PR 的全部作业）和 `nightly`（每晚的全部作业）。GitHub 上一个 `ci` workflow 用矩阵把 `pr` 的 8 个作业分到各自的 runner，每个都只调用 `cargo xtask ci <作业> --in pr`；按路径跳过和取子集都由 xtask 判断，workflow 不写 `paths`。检查名是 `ci / <作业> (<runner>)`，main 的保护规则要求这 8 个都通过 |
| 环境 | 本机："干净 worktree"指 git 状态干净（`git status` 为空）；worktree 之间只共享下载缓存（cargo registry、pnpm store）和编译器缓存，不共用 `CARGO_TARGET_DIR`（T015 实际遇到）。runner：每个作业一台全新机器，缓存只有 cargo 注册表与 target（rust-cache）、pnpm store、runtime-pack 与 git-lfs 的下载；运行时包的 stage 按清单核对文件与哈希才算就绪，不进任何缓存（T197）。e2e 用的 App 和 `CupperHost.app` 必须由当前提交构建，摘要记下产物哈希 |
| 机器级锁 | e2e、`ui`、性能、nfr1 这几类作业在本机取同一把机器级锁，串行运行，避免子 agent 和编排者互抢 CPU、造成计时类误报；runner 上每个作业独占一台机器，锁不起作用也不碍事。e2e 的 Playwright workers 取"核数减一，最多 2"（T090、T197） |
| 验收记录 | 卷宗里记 PR 和运行的链接。GitHub 上的结构化摘要与原始日志作为构件上传（日志保留 7 天），不提交进仓库；本机跑的摘要仍可随任务提交。摘要的内容不变：提交、工具链版本、macOS 版本、机型泛称、各作业的通过数和失败数、耗时、逐编号的结果清单（编号、套件、结果、提交）和 e2e 产物哈希，入库或上传前过个人信息扫描（`xtask ci` 自带字段白名单检查，再过 `testdata-scan`）（测试 #11）。托管 runner 上身份名单为空，通用模式的扫描照旧 |
| 每晚作业 | `nightly.yml` 每晚定时运行，也可手动触发：differential、`security-peer`（在 `macos-15` 和 `macos-26` 上各一次）、e2e 全集、compat-framework。`perf`（`macos-15`）也在 nightly 里跑，只记录：测量照做，各指标的 n、p50、p95、最大值以历史行的格式写进摘要的 `perf` 列表，不按预算判定、不判退化，也不写 `history.jsonl`；e2e 全集同样跑 PERF-bridge-gate，只记录 p99（`CUPPER_PERF_RECORD_ONLY`）；托管 runner 上的 PERF 编号在摘要里记作 `measured`（M1a 同步会 D1，T219）。编排者每天看一次 nightly 的结果 |
| 截图基线 | 渲染因素固定（随夹具附带开源字体，固定视口、缩放、语言、时区、虚拟时钟，关闭动画，隐藏光标）。基线由 `ui-baseline.yml` 在 runner 上生成，产出为构件，经 PR 入库；元数据记下 macOS 和 Chromium（Electron）版本。Chromium 版本严格比对，对不上就失败；macOS 不同（不论大小版本）只给提示，由像素决定（T084，v1.3.69 由 T197 改：runner 与作者机器上的基线逐字节相同） |
| 性能趋势 | "历史中位数"取自入库的历史数值序列 `testdata/perf/history.jsonl`（只含日期、提交、版本、机型泛称和统计值），只由作者机器上的 `xtask ci perf` 或 `ci nightly` 追加，并在那里判退化：某项 p50 超过同一指标、同一机型历史 p50 中位数的 1.5 倍判为退化（T047、T117）。按 2026-11-02 的决定，目前不安排在作者机器上跑（`docs/meetings/2026-11-02-perf-local/`）；runner 上的数值只在 nightly 摘要的 `perf` 列表里。PERF 不卡任何里程碑；有了自用构建、用户愿意时在真机上补测，届时再定是否恢复闸门（M1a 同步会 D1，T219） |
| LFS | xtask 下载锁定版本的 git-lfs 到缓存目录，核对哈希后使用，本机也能跑（T061、T121，测试 #12） |
| M1a 退出 | 在退出候选的同一个提交上：`xtask ci e2e --suite nfr1` 连续 20 次全绿（Playwright 并行度同 CI 设定，不允许重试、跳过或隔离，失败一次查明根因后清零），再跑 5 次降速变体（占用一半核心的负载进程或降低优先级）；`xtask ci pr` 与 `xtask ci nightly` 各通过一次。连跑在 GitHub 的 macOS runner 上做（`e2e-repeat` 或 nightly 的 e2e 全集），运行期间没人操作机器；PERF 不作为退出条件，只记录（M1a 同步会 D1，T219） |
| 本机替代不了的项 | 已由 CI 覆盖：macOS 15、26 上的对端校验由每晚的 `security-peer` 在 `macos-15`、`macos-26` 上跑，按 runner 的 macOS 大版本记作 IT-sys-peer-macos15、-macos26（T197；2026-11-02 起不再有 macOS 14，最低支持版本提到 15）。CI 负载下的稳定性由 runner 上的连跑覆盖。作者真机上的对端校验（IT-sys-peer-current）自 2026-11-02 不适用：用户的 Mac 是 macOS 26，由 IT-sys-peer-macos26 覆盖（M1a 同步会 D2） |
| 仓库设置 | 外部贡献者的工作流一律需要批准；workflow 默认只读，只用 `pull_request` 触发；只允许 GitHub 官方的 action 和 `Swatinem/rust-cache`，必须锁定到提交 SHA；不用自托管 runner；签名密钥只放受保护的 environment（R12） |

子 agent 不 push（[`CLAUDE.md`](../CLAUDE.md) 守则第 1、9 条）：要在 GitHub 上跑时请编排者推送、开 PR。编排者合并前核对 PR 上的检查与子 agent 的汇报（流程见 [`00-process.md`](00-process.md)）。

### 1.9 "用户参与"一栏

- **是**：需要用户在场或操作（系统授权框、实体键盘、证书、亲自走流程、抽查入库内容），或会消耗用户的额度。
- **知情**：在作者机器上运行、会弹窗口或长时间占用机器，派发前告知时段，运行期间不操作机器。
- **可选**：用户愿意时可以手动补一项验证。

### 1.10 真实 agent 的使用约束

- T160 交付之前，不用开发构建在真实项目上运行真实 agent；之后只用自用构建处理真实项目，开发构建和测试只用临时目录或 `cupper-dev/`（P-15，安全 #1、#3）。
- 不经宿主的真实运行（T003、T102）：临时仓库放在每个用户自己的临时目录，剧本固定、不联网取内容，不选持久类选项，权限模式显式设定（Claude `default`；Codex `read-only` 或 `workspace-write`），运行前后对配置文件做哈希对比（安全 #8）。
- 经宿主的真实运行（T066、T113）：兼容套件以 test_harness 身份运行，必须自我约束（T064，安全 #4）；录制和报告入库前过本机敏感词清单，并由用户抽查（安全 #5）。
- 真实 Codex 运行前，用户自己备份 `~/.codex/config.toml` 和 `hooks.json`（放在仓库外，权限 0600）；spike 只在临时仓库里运行，不读写 `auth.json`；运行后报告列出差异，新增的 `[projects]` 信任项单独列出，由用户决定保留还是恢复；子 agent 不改用户配置（P-14）。

### 1.11 界面复刻度

v1.1 起以作者本机安装的 Codex 客户端为准，100% 复刻（用户决定 F1，PRD UI-6 v1.3）；规格在设计 5.7.4、5.7.5、5.7.10。

| 时间 | 做什么 | 谁 |
|---|---|---|
| M1a 的 T084 | 按设计 5.7.10 建立 token（亮色经截图核对，暗色先用推算值）和三栏外框，组件从第一天起只引用 token | 子 agent |
| 每个界面任务 | 按设计的 Codex 规格实现。需要核对细节时，可以按 F2 只读查看本机 App 包：不启动 App，不读用户数据目录，解包只放 `$TMPDIR` 并且用完删除，不把对方的代码、样式表、图标、图片、字体复制进仓库，汇报里写明看过哪些资源。汇报附固定窗口尺寸、固定夹具下的截图，在使用系统字体（SF Pro、苹方）的 e2e 构建里截取，不用开源字体的回归基线；编排者对照设计审阅，偏差当场退回 | 子 agent 截图，编排者审阅 |
| T106 之前 | 补截暗色主界面截图和 ui-spec 7.3 中需要截图核对的几项，只放在主仓库的 `.private/references/`（第 6 节第 12 行） | 作者 |
| 可以提前 | T106 复刻核对：按 F2 只读查看本机 App 包、对照截图，核对设计的 Q36–Q40；结果由编排者更新设计 5.7.10，T152 据此修正暗色 | 子 agent（P-20） |
| T152 之后 | ~~MAN-ui6-shell~~：2026-11-23 取消，体验类人工验收不再作为闸门 | — |
| 全部界面功能完成后 | ~~MAN-ui6-full~~：2026-11-23 取消；T148 由执行者自行全量比对并修正，T154 的截图基线锁定的是修正后的视觉 | 子 agent |
| T179 | MAN-S1 至 MAN-S4（真实 agent 的流程；2026-11-23 起由 T273 的子 agent 跑，交互细节不再单独检查） | 子 agent |

## 2. 任务清单

前置一栏只列直接依赖，可由其他依赖推出的间接依赖省略。加粗的编号在关键链上（松弛为零）。

### 2.1 M1a：宿主骨架

| 编号 | 名称 | 类型 | 设计依据 | 前置 | 做什么 / 不做什么 | 验收（用例编号） | 规模 | 用户参与 | 区域 |
|---|---|---|---|---|---|---|---|---|---|
| **T001** | 仓库与工程骨架、本机 CI 入口 | build | 5.1.1–5.1.6；1.8 | — | 做：Rust 与 pnpm 两套工作区（成员用通配）、工具链锁定、clippy 的 `disallowed-methods` 与 `await_holding_lock`、`deny.toml`、lint 与格式配置；`xtask` crate 与 `cargo xtask ci <作业>` 入口（`rust`、`ts`、`license` 三个作业先只有 `cargo deny`；运行前检查 git 状态干净；e2e、`ui`、性能、nfr1 类作业取机器级锁、串行运行；结构化摘要含逐编号结果清单与 e2e 产物哈希，原始日志放 `.private/`，摘要的字段白名单与个人信息自检）；workflow 文件只调用这个入口，暂不启用。不做：其他 crate 和 TS 包 | `xtask ci pr` 在干净 worktree 里通过；`disallowed-methods` 的负面样例让 clippy 失败；新增 UNIT-ci-summary（摘要只含白名单字段，含路径或用户名时拒绝写入）、UNIT-ci-lock（两个持锁作业不会同时运行；git 状态不干净时拒绝运行） | M | 否 | C、H.xt |
| T002 | 用例编号登记与 trace-ids | build | 5.9.10；1.6 | T001 | 做：`tests/ids.toml`（设计和计划里的全部编号：里程碑、产出任务、套件、子编号、"不适用"状态）；`tools/trace-ids`（精确匹配；读 cargo-nextest 的 JUnit 和 Playwright 的 JSON 报告，确认编号在登记的套件里执行并通过；里程碑退出时改读入库摘要里的逐编号结果清单；核对 MAN 证据的日期与版本；"缺口（用户已确认）"状态；待完成清单自动推导）；`xtask ci testdata-scan`。不做：PII 扫描、兼容报告校验 | `xtask ci testdata-scan` 通过；新增 UNIT-trace-ids（缺测试、被跳过、套件不符、MAN 证据过期、子编号未齐都报错） | M | 否 | C |
| T003 | 技术验证：Q8（Claude）、Q9、SP-4b #7 与版本复核 | spike | 5.12.2（技术验证）、5.13 Q8 与 Q9、5.9.5、5.8.4 | — | 做：用 SP-1 的 TS 客户端跑 Claude 并发剧本；用 SDK `=3.3.0` 写探针确认扩展消息的收发；观察真实适配器拉起命令时的进程树；复核锁定版本和测量闸门的负载数字。约束：临时仓库放在每个用户自己的临时目录、剧本固定且不联网取内容、不选持久类选项、权限模式显式设为 `default`。不做：产品代码 | 报告：Q8 逐轮数据（5.9.5 的通过条件）、Q9 逐项结论、SP-4b #7 结论、版本建议；运行前后哈希覆盖 `~/.claude/settings.json` 和 `~/.claude.json` 中与权限有关的字段 | M | 是：真实 Claude CLI，消耗少量额度（U-R5 已许可） | SP |
| T004 | xtask runtime-pack 与运行时清单 | build | 5.1.5、5.10.3、5.6.6 | T001 | 做：`cargo xtask runtime-pack`（下载并校验 Node、codex-acp、esbuild-wasm，本机重签 Node，隔离目录里算 claude-agent-acp 打包产物哈希，提取并归类适配器读取的环境变量）与 `--verify`；`runtime/manifest.json`、`runtime/locks/`、打包脚本、许可证文本。不做：宿主侧安装器 | `runtime-pack --verify` 通过；新增 UNIT-runtime-pack-envscan（未归类的变量名让命令失败） | M | 否 | H.xt |
| T005 | xtask host-bundle | build | 5.10.1、5.10.2、5.7.9 | T004、T023、T045 | 做：`cargo xtask host-bundle` 按构建种类组装 `CupperHost.app`（Info.plist、`Helpers/node`、`Resources/runtime/`）并 ad-hoc 签名；构建顺序是先签宿主、取得 cdhash，再编译 CLI（自用构建把宿主 cdhash 编进 CLI，5.8.1）并单独签名。不做：自用构建的签名参数（T160）、Developer ID（T180） | 新增 IT-host-bundle-layout（布局、identifier、Info.plist 不含用途说明、CLI 内嵌的 cdhash 等于同一产物里宿主的 cdhash） | S | 否 | H.xt |
| T006 | 许可证门禁第一层 | ci | 5.1.6（license）、ADR-11 | T004、T074 | 做：`tools/license-gate` 第一层（按锁文件和 metafile 求每个 JS 入口的生产依赖闭包，出现 Anthropic SDK 或 Claude Code 就失败；运行时组件许可证齐全）与负面样例，接入 `xtask ci license`。不做：最终产物扫描（T182） | 新增 UNIT-license-gate-negative | M | 否 | C |
| T007 | 桌面主进程 II-b：退出确认与重启宿主 | feat | 5.7.2（`lifecycle`）、5.5.1、5.8.1（退化模式） | T075 | 做：`cupper-sys` 按 pid 取可执行文件路径（`proc_pidpath`）和 cdhash（`csops`），原生扩展导出 `processImage(pid)`、`fileCdhash(path)`；`lifecycle`（单实例锁、退出前查 `host/status` 弹原生确认框、`host/exit`、关机和 `before-quit-for-update` 跳过）；"无法验证宿主"与"重启宿主"（发 SIGTERM 前核对 `host.lock` 里的 pid 的可执行文件路径和 cdhash 属于本构建的宿主） | 新增 UNIT-host-restart（含"pid 不属于本构建的宿主时不发信号"、关机跳过确认） | M | 否 | D.main |
| T008 | 驱动层 II-b：适配器的生命周期 | feat | 5.6.1、5.6.8 | T055 | 做：重启退避与 `crashed`（时长接 `test_config.durations`）、关闭顺序按 5.6.8（先 `session/close`，发信号前枚举全部后代，按各自的进程组发信号）、资源采样（记下后代的进程组和 `claude` 进程数，Q43）与采样接口、假 agent 的 `setsid` 孙进程 | IT-K21-reap-group（补"后代在另一个进程组"）、IT-adapter-restart（v1.3.18 由 T055 移来） | M | 否 | H.drv |
| T009 | 驱动层 II-c：能力与状态 | feat | 5.6.2、5.6.7 | T055 | 做：能力缓存与探测目录（`steering.supported` 从 `initialize` 响应顶层的 `_meta` 读取）、`CommandsChanged` 按会话去重、`agents/capabilities`、`agents/refresh`、`AgentStatus`（交给索引的接口，T034 之前空实现） | UNIT-commands-dedup（v1.3.18 由 T055 移来）；能力缓存与 `agents/refresh` 的用例 | M | 否 | H.drv |
| **T010** | 协议基础：分帧、信封、ID、错误码、规范 JSON 与注解 | feat | 5.3.1、5.3.8、5.3.9、5.4.4、5.2.15 | T001 | 做：迁移 SP-4a 的 frame、rpc（`Method` 加 `SCOPE`、`IDEMPOTENCY`）、open_enum、text、coalesce、sync、transport；事件信封与流 ID、ID 前缀类型、错误码与 reason、限额、RFC 8785 与 `d_` 摘要、六种 schema 注解的机制、整数上界。不做：具体的事件和方法 | UNIT-digest-jcs；新增 UNIT-proto-base | M | 否 | P |
| **T011** | 协议事件目录 I：事件基础、领域类型与索引流 | feat | 5.3.5、5.3.7、5.4.4、5.12.5 第 2 组；协议补充 5.3.11 | T010 | 做：`open_union!` 宏与严格/宽容两种解码（`Strictness`）；`EventBody` 的骨架与所属流的判定；公共领域类型（`Content`、`BlobRef`、`PromptContent`、`AgentKind`、`PrincipalKind`、`ClientKind`、`ClientRole`、`Tier`、`ResolvedBy`、`Cost`，`ids` 新增 `BlobHash`、`IntentId`、`GroupId`）；索引流的全部事件（`project.upserted` 的 `trust_state`、`SessionSummary` 的 `pending_kind`、`AgentStatus` 等）；`SessionCapabilities`（含 `turn.interrupt_stops_commands`）；`fallback.summary` 的填法；`ErrorData.resolved_by` 改为具名字段。不做：会话流的事件、条目、交互请求（T017）；方法、视图 | 新增 UNIT-proto-events-index（索引流与领域类型往返，含未知类型、未知枚举值、残缺数据在严格与宽容模式下的结果；`open_union!`） | L | 否 | P |
| **T017** | 协议事件目录 II：会话流、条目、ToolCall 与交互请求 | feat | 5.3.5、5.3.6、5.12.5 第 2 组；协议补充 5.3.11 | T011 | 做：会话流的全部事件（`session.configured` 的 `project_config` 与 `confirmation_required`、`workspace.*`、`turn.*` 的时间字段与 `final_item_ids`、`item.*` 与 `ItemPatch`、`queue.updated` 的条目带 `content` 与 `reply_to`、`snapshot.recorded` 的 `stat` 与 `reason`、用量）；条目联合（`user_message` 的 `reply_to`、`tool_call` 即 `ToolCall` 与按 `tool_kind` 的必填字段表、`late_tool_output`、`plan`、`notice`、`error` 等）；交互请求与 `Option.effect`（`unknown`、`tier_after`、`rule`、`ends_turn`）、回答；`request_digest`；`item.delta` 的 `field` 与 `Mergeable`、`x-mergeable`。不做：方法、视图 | 新增 UNIT-proto-events-session（会话流、条目、交互请求往返，含未知与残缺；`item.delta` 按 `(item_id, field)` 合并） | L | 否 | P |
| **T012** | 协议方法 I：方法基础、握手与流 | feat | 5.3.2、5.3.3、5.3.4（前两组） | T017 | 做：方法声明的基础（`MILESTONE`、`ERRORS` 常量与 `x-milestone`、`x-errors` 注解，`ErrorData.supported` 具名字段，声明宏，方法目录，权限矩阵、`command_id` 与幂等、整数上界三类测试的框架）；`host/hello`、`initialize`（各 `auth` 变体、`role`、`features`、`limits`、`host_proof`）及生命周期各方法；流与内容各方法（`stream/*`、`history/page`、`blob/*`，事件按 `Raw<T>` 宽容解码）；逐个声明 scope 与幂等。不做：项目、agent、会话、交互（T018）；其余方法（T013） | 新增 UNIT-proto-methods-core-stream（往返；方法级 scope 与 5.8.3 一致；宽容解码） | M | 否 | P |
| **T018** | 协议方法 I-b：项目、agent、会话与交互 | feat | 5.3.4（第三至五组）、5.2.6 | T012 | 做：项目与 agent、会话（`session/archive` 除外，v1.3.4 移给 T013）、交互各方法的参数与结果（含 v1.4 定义的 `session/queue_edit` 的 `QueueOp`、`interaction/respond` 的 `input.key: digit`，以及 v1.5 的 `session/send.reply_to`），按 T012 的声明方式逐个声明 scope、幂等、里程碑与错误码，并往 T012 的方法目录和测试表里加行；5.3.11 中"T012 开工前的裁定"的各项取值。不做：其余方法（T013） | 新增 UNIT-proto-methods-core-session（往返；方法级 scope 与 5.8.3 一致） | M | 否 | P |
| **T013** | 协议方法 II：git、文件、设置、认证、诊断与测试 | feat | 5.3.4 | T012 | 做：git、worktree（含与 `session/archive` 共用的阻塞原因枚举；v1.3.4 起 `session/archive` 也在本任务）、文件、`workspace/open`、设置、`auth/*`、`policy/describe`、`diag/*`、`test/*` 各方法，以及按构建特性门控的方法在 schema 里的标注。不做：任何实现 | 新增 UNIT-proto-methods-ext | M | 否 | P |
| T014 | 协议视图与同步规则 | feat | 5.3.3、5.2.8（视图窗口）、5.7.6 | T017 | 做：`IndexView`、`SessionView`（窗口、进行中回合、待处理交互、配置、能力、队列）、`apply` 与按 `turn_no` 排序、`late_by_ref`、快照 ops 的生成与切分、连续性与 epoch 重置规则、视图的序列化格式。不做：存储侧检查点、TS reducer | 新增 PROP-view-coalesce、UNIT-view-window、UNIT-view-late-by-ref | M | 否 | P |
| T015 | schema 导出与 TS 生成链 | build | 5.3.10、5.1.5、5.1.6（protocol） | T013、T014、T018 | 做：`export-schema` 完整输出、`protocol/schema/v1.json`、`tools/gen-protocol-ts`（hey-api 与三处后处理）、`packages/protocol` 生成物、`protocol/fixtures/`（含未知值）、`xtask ci protocol`（生成物一致性检查从此一直开着）。不做：兼容比对与冻结（T016） | `xtask ci protocol` 通过；新增 UNIT-proto-fixtures、UNIT-ts-fixtures | M | 否 | P、T.lib、C |
| T016 | 契约冻结 | chore | 5.12.5；P-1 | T077、T134、T135、T078、T082、T166、T083、T085 | 做：`tools/schema-compat`（方向敏感）、`protocol/released/v1-m1a.json`、`packages/shell-api/api-m1a.d.ts` 与类型断言，接入 `xtask ci protocol`。不做：契约内容的修改 | 破坏性改动的样例（删字段、下发方向必填改可选、上行新增必填、ShellAPI 删成员）让 `xtask ci protocol` 失败，附加式改动通过；新增 UNIT-schema-compat | M | 否 | P、T.lib、C |
| T020 | cupper-sys I：进程与系统信息 | feat | 5.1.3、5.8.5、5.2.13 | T001 | 做：迁移 SP-4a 的 `sys.rs`：`spawn`（SETSID 可选、`CLOEXEC_DEFAULT`、显式 stdio、默认信号处置、环境变量白名单）、进程组清理、libproc（启动时间、父进程链、会话与进程组）、`kern.bootsessionuuid`、`DARWIN_USER_TEMP_DIR`。不做：IOPM、UserNotifications | 新增 UNIT-sys-spawn（只继承 fd 0–2；去掉 CLOEXEC 的变异检查应失败）、UNIT-sys-reap-group | M | 否 | H.sys |
| T021 | cupper-sys II：对端校验与代码签名 | feat | 5.8.1、5.1.6（security-macos14）、Q24 | T001 | 做：合并 SP-4b 的 Security FFI：`LOCAL_PEERTOKEN`、`LOCAL_PEERPID`、SecCode 校验与动态状态字、编译期签名要求、csops、四类错误；实测 `proc_pidinfo` 的 `PROC_PIDUNIQIDENTIFIERINFO`（读自己的 `p_puniqueid`、对端的 `p_uniqueid`，供 5.8.1 的"`dev_key` 只接受拉起宿主的进程"）；`xtask ci security-macos14`（在作者机器的系统上运行，摘要记下系统版本） | 新增 IT-sys-peer-current（最后一次 I/O 进程语义、exec 与 fork 被拒、`SCM_RIGHTS` 被丢弃、csops、错误码；作者机器上的系统），IT-sys-peer-macos14、IT-sys-peer-macos15 登记为缺口；新增 UNIT-sys-uniqueid（不可行时报告并退回"pid 加启动时间"） | M | 否 | H.sys、C |
| T022 | 宿主核心骨架 I：时钟、纯核心框架与静止屏障登记 | feat | 5.2.16、5.2.3 | T001 | 做：`cupper-host` crate（lib、bin，特性 `dev-auth`、`test-harness`）、`Clock`、`SystemClock`、`ManualClock`、`IdGen`、纯核心 `step(input, now)` 的框架与测试驱动器、静止屏障的参与者登记（actor 未登记就启动时 debug 构建断言失败）。不做：启动契约（T023）、`test/clock_advance` 方法（T047） | 新增 UNIT-clock-manual、UNIT-idgen、UNIT-quiescence-registry | M | 否 | H.core |
| T023 | 宿主核心骨架 II：启动契约、注入点与故障点 | feat | 5.2.13、5.8.1（启动载荷）、5.9.9 | T022 | 做：`--data-dir`、`--build-info`；stdin 启动载荷（2 s 超时、编译期门控、读完指向 `/dev/null`、退出码 1；`test_config` 只经它传入）；`test_config` 全部注入点的结构（含 `durations`）；故障点框架；无特性运行的用例。不做：注入点的使用方 | 新增 UNIT-startup-payload、UNIT-failpoint；UNIT-release-features | M | 否 | H.core |
| T024 | 存储 I：写线程、读池与持久性 | feat | 5.2.8、5.9.8（写线程、数据代次） | T010、T022 | 做：写线程（组提交、每操作 savepoint、只在 `SystemClock` 下等 2 ms、确认回执）、4 个只读连接、两档持久性配置、`data_epoch` 判定纯函数与注入输入。不做：表结构（T025） | 新增 UNIT-writer-savepoint、UNIT-epoch-decision | M | 否 | H.store |
| T025 | 存储 II：表结构、迁移与升级器 | feat | 5.4.2、5.4.6；P-4 | T023、T024 | 做：`0001` 迁移（5.4.2 的全部表与 raw.db）、迁移框架（编进二进制、同事务更新版本、`VACUUM INTO` 备份、退出码 4 和 6、两脚本之间崩溃不重跑、测试可以注入一组脚本）、事件升级器框架、检查点的 `view_v`。不做：业务读写 | IT-migrations（第二个脚本由测试注入） | M | 否 | H.store |
| T026 | 存储 III：流、检查点、回合快照与历史 | feat | 5.2.3、5.2.8、5.3.3、5.4.5 | T014、T025 | 做：迁移 SP-4a 的 hub 为 `store::streams`（追加三步、订阅在流锁内读取、懒加载、淘汰；同步原语经 `cfg(shuttle)` 门面）、扇出接口、回合结束同事务写检查点和不可变的回合快照、`history/page` 读取、events 裁剪。不做：订阅协议（T033） | 新增 PROP-stream-seq（shuttle）、PROP-stream-replay | L | 否 | H.store |
| T027 | 存储 IV：blob、原始帧与保留清理 | feat | 5.2.8、5.4.5 | T025 | 做：按内容寻址的 BlobStore、原始帧有界队列写 raw.db（满了丢弃并计数）、各类保留清理（经 Clock，时长接 `test_config.durations`）。不做：blob 传输（T033） | 新增 UNIT-blobstore、UNIT-raw-queue、UNIT-retention | M | 否 | H.store |
| T028 | 日志与脱敏 | feat | 5.11.1、5.11.2 | T022 | 做：tracing JSON Lines 与按大小轮转、两档脱敏、`info` 不记内容、适配器 stderr 管道读取（每实例保留 64 KB）、panic hook。不做：诊断包（M2） | UNIT-redaction、UNIT-redact-auth-status | M | 否 | H.diag |
| T030 | 网关 I：连接、握手与本地认证（peer、codesign） | feat | 5.2.4、5.8.1、5.3.2 | T012、T021、T025 | 做：迁移 SP-4a 的 conn、outbox、wire；监听套接字的路径与权限、`host.lock`；准入（uid、签名结论、固定令牌，每次读取后比对）；读循环经 `recv_closing_fds`，收到 fd 就断开并记审计；写循环（编好的帧进入发送队列，按字节预算，超出时按流重置）；`host/hello`、只接受一次的 `initialize`、版本协商；`peer` 与 `codesign` 两种认证、principal 与角色；`ping`、连接审计。`dev_key`、`harness` 在本任务里一律回 `unauthenticated`（v1.3.5 起归 T039）。不做：方法分发、发送时合并与补发（T033）、"孤立"状态（T037） | 新增 IT-handshake（peer、codesign 与错误码部分）、IT-pinned-token（crate 内，真实套接字，含收到 fd 的用例） | L | 否 | H.gw |
| T039 | 网关 I-b：密钥认证与双向证明 | feat | 5.8.1、5.3.2 | T030、T045 | 做：证明的计算放进 `cupper-protocol`（纯函数，HMAC-SHA256，常量时间比较，CLI 和原生扩展共用）；`dev_key`（只接受拉起宿主的那个进程：比对对端的 `p_uniqueid` 与自己的 `p_puniqueid`）与 `harness` 认证；宿主的 `host_proof`；`dev-auth` 构建启动时 ppid 已是 1 就以退出码 1 退出；`cupper-sys` 按 pid 等待退出码（kqueue `NOTE_EXITSTATUS`）；CLI 客户端库的 `harness` 认证与 e2e 构建按 `harness` 证明校验宿主；只运行网关的测试夹具进程（test-harness 门控，T073 复用）。不做：审计落盘（T037） | 新增 UNIT-proof-binding、IT-devkey-launcher-only（拉起夹具的测试进程出示 `dev_key` 被接受，持同一密钥的其他进程被拒）、IT-devkey-orphan-start；IT-handshake 的密钥部分 | M | 否 | H.gw |
| **T031** | 策略 | feat | 5.2.5、5.8.2、5.8.3 | T013、T018、T022 | 做：方法级由 `SCOPE` 驱动；资源级规则（档位、privileged 选项、安全设置键、window 角色的输入证据与按键（v1.4：`digit` 须与所选选项的序号相符）、400 ms、信任门控的钩子）；`policy/describe`。不做：账本 | UNIT-tier-rules、UNIT-policy-matrix（含 `digit` 与序号的核对：特权和效果未知的选项也占序号） | M | 否 | H.gw |
| T032 | 命令账本 | feat | 5.2.5（账本） | T025 | 做：principal 稳定 ID 加 `command_id` 为键、三种状态、去掉 `command_id`/`attestation`/`input` 后的 JCS 参数哈希、48 小时内存表、`idempotency_mismatch`、`outcome_unknown`、结果与首批事件同事务的接口。不做：路由 | 新增 UNIT-ledger | M | 否 | H.gw |
| **T033** | 网关 II：分发、账本与路由 | feat | 5.2.4、5.2.5、5.3.4 | T026、T027、T030、T031、T032、T045 | 做：读循环 → 策略 → 账本 → 路由（方法表在运行时登记，带 `x-builds` 的只在相应构建登记；会话命令按序投递会话端口，索引命令投递索引端口；`Ticket` 随调用交给执行者）、每连接 64 个在途、`policy/describe` 的处理器（`Facts` 由会话端口提供）、连接与断开的通知、未注册方法返回 `unsupported`、组装入口；用到 `dev_key` 的用例由拉起网关夹具的测试进程自己出示。不做：订阅与历史（v1.3.7 起归 T019）、blob 传输（T029）、会话和索引的业务、进程级用例（T062） | 只验收网关层（crate 内，端口用替身）：新增 IT-command-order、UNIT-unsupported-set（返回 `unsupported` 的方法集合等于按里程碑允许的集合，每项写明原因）；账本重放、策略拒绝在网关层的用例 | L | 否 | H.gw |
| T019 | 网关 III：订阅、历史与发送合并 | feat | 5.3.3、5.3.4（流）、5.2.8 | T033 | 做：`stream/subscribe` 四种情况与快照分页、补发与缺口处理（补发读到缺口时发 `stream/reset`）、`stream/unsubscribe`、发送时按 `coalesce_ms` 合并、慢客户端重置、订阅模式写日志（Q16，经审计 channel 进 host.log）、`history/page`（`not_found` 按会话流 head 为 0 判定）。不做：分发（T033）、blob（T029） | 新增 IT-gw-subscribe（四种订阅、续传、快照分页、慢客户端重置、帧上限、epoch 与游标规则） | L | 否 | H.gw |
| T029 | 网关 IV：blob 上传与下载 | feat | 5.3.1、5.3.4（blob）、5.3.9 | T033 | 做：`0x02` 分片的接收与缓冲上限、`blob/put`（声明的 `size` 与哈希核对，`Mismatch` → `conflict`，`TooLarge` → `too_large`）、`blob/get`（`offset`/`length` 截取、分片下发）、断开时丢弃上传缓冲。不做：图片按 agent 的 10 MiB 限制（T043） | 新增 IT-gw-blob | S | 否 | H.gw |
| T034 | 索引 actor 与项目信任 | feat | 5.2.9、5.3.5（索引流）、5.5.10 | T033、T035、T037、T098 | 做：`IndexActor`（索引流与 `projects` 表的唯一写者）骨架与 `IndexPort`、`Part` 与检查点、启动第 7 步并每次按 `projects`、`sessions` 表对账、`project/add`（git 不可用时照常添加，`is_git = false`）、`project/trust`、`project/trust_info`（findings 与差异合计不超过 48,000 字节，协议附加 `findings_omitted`、`diff_omitted`）、`clients`、`host`（含 `last_exit_abnormal`）、宿主组装（登录 shell → `CliLocator` → git 的发现，T055 复用）；`IndexNotes` 先只接 `pending`。不做：状态计算、已读与在场、通知意图（v1.3.19 起归 T100）；系统通知、`project/remove` | 新增 IT-project-add-trust；对账与检查点的用例 | L | 否 | H.idx |
| T035 | 项目信任扫描：范围、摘要与状态 | feat | 5.2.6（项目信任）、5.9.8 | T011、T022 | 做：`trust` 模块：工作区到 git 根目录每一级的项目配置、符号链接一律跟随、2,000 个文件或 16 MB 上限、摘要、工作区外标记、逐文件清单（`projects.trust_manifest`）与差异、状态转换。不做：门控（T044）；findings 解析（v1.3.15 起归 T096） | 新增 UNIT-trust-scan | L | 否 | H.idx |
| T036 | 设置 | feat | 5.2.11（设置） | T033 | 做：设置模块（默认值、启动时从 `settings` 表读、读取接口）、`settings/get`、`settings/update`（安全相关键要 privileged，与账本记录同一事务）、登记进 `Routes` 并从 UNIT-unsupported-set 删行、`cli_path` 与 `env_passthrough` 接进 agent 发现（改了就重新发现，经 `agents.updated` 体现）。M1a 不推送设置变更（没有设置页，`settings.updated` 事件与索引视图的 `settings` 随 T151 以附加方式加）；桌面特权操作 `settings` 移到 T147，`AgentsUpdated.git` 移到 T151（v1.3.56）。不做：界面偏好 | 新增 UNIT-settings | S | 否 | H.idx |
| T037 | 宿主生命周期 I：启动串联与有序退出 | feat | 5.2.13、5.5.6 | T020、T026、T027、T030 | 做：主线程 `CFRunLoop` 与 `main` 重组、stdio 重定向、数据目录检查、启动 10 步串联与退出码 3–6、启动时直接写库清理状态（回合 → interrupted、交互 → expired、`sessions.state`）、写线程死亡的通知、有序退出（SIGTERM、`host/exit`、写线程死亡）、网关的连接登记表与 `host/shutdown` 广播、`host/status`、`host/exit`。不做：空闲退出、孤立状态、自检、按 `adapters` 表清理残留、审计落盘（v1.3.10 起归 T059）；防休眠（T156）；会话恢复（T043） | 新增 IT-lifecycle（启动前直接写库造出运行中的回合和待处理交互，断言转为 interrupted、expired；SIGTERM 与 `host/exit` 的有序退出；退出码 3–6；与真实宿主握手） | L | 否 | H.core |
| T059 | 宿主生命周期 II：监护、孤立、自检与清理 | feat | 5.2.13、5.5.6、5.8.1 | T037 | 做：监护者纯核心（空闲退出、孤立状态、待升级、是否接受新会话和新回合；空闲时长接 `test_config.durations`）、`dev-auth` 构建下监视父进程、自检（新连接、适配器拉起之前；`host/status` 与 `host.updated` 的 `pending_upgrade`）、按 `adapters` 表与 `groups` 清理残留（TERM → 限时等待 → KILL；清理完才启动 Maintenance）、给 T129 的待升级入口、`routes.streams`。不做：防休眠（T156）；审计落盘与正式格式（T138，v1.3.31） | 新增 UNIT-orphan-policy、IT-self-check、IT-idle-exit | L | 否 | H.core |
| T038 | CLI 提权 I（宿主侧）：状态与授权 | feat | 5.8.4、5.8.6、5.2.4 | T034、T055 | 做：提权纯核心（全局一个未决、10 分钟内被拒 2 次后静默 10 分钟、2 分钟过期、按连接授权最长 15 分钟、断开即撤销）；`IndexActor` 接线（`auth/elevate`、`auth/elevation_get`、`auth/elevation_respond`、定时器、`elevation.*` 与 `clients.updated` 的 `elevated`、审计）；网关里连接与提权共享的已授 scope，`Dispatch` 与权限矩阵按它判定；授权绑定连接与固定令牌；各时长接 `test_config.durations`；血缘与核实信息先经一个窄接口取（v1.3.24）。不做：血缘与核实信息的实现、IT-elevate（T133）；原生确认框（T077） | 新增 UNIT-elevation-core、IT-elevation-grant（进程内：授予、scope 更新、断开与过期撤销） | L | 否 | H.gw |
| T133 | CLI 提权 II：血缘、核实信息与 IT-elevate | feat | 5.8.4、5.8.5、5.8.1 | T038 | 做：`cupper-sys` 补控制终端、签名身份（identifier 与 Team ID）、`setsid` 包装；血缘三信号（同会话、同进程组、祖先链；适配器取 `adapters` 表里未结束的行，`start_us` 防 pid 复用），信号的期望按 T003 的结论（5.8.4）：对 Claude 的工具命令只有祖先链会命中，CLI、MCP、hooks 仍在适配器的进程组里；`auth/elevation_get` 的核实信息（路径、签名身份或未签名、pid、父进程链、"无法确认来源"）与"是否本 App 自带的命令行工具"（路径相符，且运行中的代码与宿主同一签名证书、identifier 为 CLI 的，不读 App 包内的文件，设计 5.8.4；协议加字段）；测试构建专用的提权探针与假 agent 扩展 | IT-elevate（v1.3.24 由 T038 移来：适配器后代被拒：经祖先链识别的工具命令、与适配器同进程组的 MCP 或 hooks；限频、过期、断开即失效）；新增 UNIT-lineage-signals | M | 否 | H.gw |
| **T040** | 会话纯核心 I：驱动接口与队列 | feat | 5.2.6、5.6.2 | T017、T022 | 做：`driver::api`（5.6.2 的命令、事件、`AgentError` 分类）；`QueueCore`（先进先出、暂停与恢复、版本号、`queue_edit` 的 `replace`、上限 50）。不做：`TurnMachine` 与四条 PROP（T048）、Steer（T140）、自发回合（T041） | 新增 UNIT-queue-core | M | 否 | H.orch |
| **T048** | 会话纯核心 I-b：回合状态机 | feat | 5.2.6、5.2.16、5.6.2 | T040 | 做：`TurnMachine`（各状态、3 s 准备超时、10 s 中断兜底、在途规则、先 close 再 resume；结束顺序为 Settle → 结束快照 → `turn.completed`；出队与暂停）及其与 `QueueCore` 的接线；`ResolutionReason` 补 `turn_ended`。不做：Steer（T140）、自发回合（T041）、交互请求的跟踪（T042） | PROP-queue-fifo、PROP-interrupt-10s、PROP-turn-single-prompt、PROP-prompt-inflight-no-end | L | 否 | H.orch |
| **T041** | 会话纯核心 II：合并器、分组与最终回答 | feat | 5.2.6、5.3.5、5.2.15 | T048 | 做：与 `TurnMachine` 的衔接（`HoldQueue`、`TurnSignal`）；`Coalescer`（迁移写入时合并：40 ms 窗口、条目模型、Settle 收尾、晚到输出、`turn.completed` 与 `final_item_ids`）；`group_id` 与 `final_item_ids` 判定。不做：`AutonomousJudge` 与组合测试环境（v1.3.8 起归 T058）、actor 接线 | UNIT-final-items、UNIT-grouping；新增 PROP-coalescer | M | 否 | H.orch |
| **T058** | 会话纯核心 II-b：自发回合判定与组合 | feat | 5.2.6、5.3.5、Q10 | T041 | 做：`AutonomousJudge`（Q10：Codex 以 threadStatus 为准、Claude 以带 `cost` 的 `usage_update` 或 10 s 静默为准；静默结束后的 30 s 出队保护；Ending 期间到达的更新在 `turn.completed` 后立即开自发回合承载）；组合测试环境（把回合机、裁判、合并器按 T043 的接线组合成测试用核心，兼作 T043 接线的参考）。不做：actor 接线（T043） | PROP-autonomous-dequeue-guard、PROP-turn-snapshot-immutable | M | 否 | H.orch |
| T042 | 交互代理纯核心 | feat | 5.2.7、5.3.6 | T031 | 做：`InteractionBroker`：入账（摘要、`actionable_by`）、回答检查链、撤回与失效、Claude 多问题提问的拆分与合并、`unsupported_schema`。不做：选项对照表数据（T053） | 新增 PROP-interaction、UNIT-question-mapping | M | 否 | H.orch |
| **T043** | 会话 actor I：骨架、创建、发送与中断 | feat | 5.2.6、5.5.2（本地模式）、5.5.3、5.5.5 | T033、T041、T042、T058 | 做：组合核心（从 `session_props` 提成正式代码）、`SessionActor` 循环与执行、`Alarm`、`AgentPort`、`sessions`/`turns`/`queue_entries` 的行、`SessionManager` 与 `SessionPort`、`session/create`（本地模式，第一条消息随受理落盘）、`send`（排队；`queue.updated` 的条目带完整 `content`）、`interrupt`、`queue_resume`、`get`、`capabilities`、回合事件与检查点、快照端口（T061 前记 `skipped`）；经网关的整条路径；用进程内驱动替身测试。不做：交互接线与 `reply_to`（v1.3.11 起归 T088）；恢复、空闲退出与超长输出（T089）；档位、信任门控、崩溃（T044） | 新增 IT-orch-lifecycle（进程内：创建、发送与排队、中断、恢复队列、经网关的整条路径） | L | 否 | H.orch |
| **T088** | 会话 actor I-b：交互接线 | feat | 5.2.7、5.3.6、5.3.4（交互） | T043 | 做：把交互代理接进组合核心（替换性质测试里的计数替身）、`interaction/respond`、`interaction/get`、`session/send.reply_to` 的核对（写进用户消息和排队条目）、`interactions` 行、通知索引的接口、`interaction.responded` 审计（带 `ConnId` 的网关审计记录）。不做：恢复（T089） | 新增 IT-orch-interaction | M | 否 | H.orch |
| T089 | 会话 actor I-c：载入与恢复 | feat | 5.2.6、5.2.8、5.5.5 | T043 | 做：按需载入（`deliver` 与重启后的 `get`；并发载入同一会话只起一个 actor）；`TurnMachine`、`QueueCore`（含 `command_id`、`reply_to`、暂停原因）、设定者、信任闸门从库恢复；`ignore_for_good` 持久化（迁移 `0002`）；`Input::Ended` 载入已结束的请求，`interaction/get` 读表；补写 T037 启动清理留下的事件并决定是否暂停队列；`StreamWriter::append` 空 `bodies` 的行为；恢复后 `session/get` 与索引一致。检查点作废与准备阶段崩溃拆给 T169，空闲退出与超长输出拆给 T175（v1.3.38）。不做：崩溃与晚到输出的后续（T044） | 新增 IT-orch-recovery | M | 否 | H.orch |
| T169 | 会话 actor I-d：崩溃后的重建与会话层的特权审计 | feat | 5.2.6（崩溃与恢复）、5.2.8、5.8.6 | T089、T163 | 做：检查点作废（`view_v` 不符、日志已修剪）时从行和能力缓存重发 `session.configured`、`session.capabilities`、`queue.updated`；准备阶段崩溃后重开第一个回合，第一条消息不丢；被中断回合里没结束的条目（如进行中的工具调用）补写 `item.completed`（v1.3.41）；会话层的 `privileged.executed`（经 `session/create`、`session/set_config` 切到 `full_access`，经 `interaction/respond` 选写入权限规则的特权选项，在会话 actor 判定通过处发出，格式照 T163 的 `formal()`）（v1.3.39） | 新增 IT-orch-rebuild、UNIT-audit-session-privileged | M | 否 | H.orch |
| T175 | 会话 actor I-e：空闲退出与订阅时载入 | feat | 5.2.6、5.2.13 | T089 | 做：actor 空闲 10 分钟退出（经 `Clock`、可经 `test_config.durations` 缩短，登记进静止屏障），退出后再投递走按需载入；订阅会话流时会话不在内存也触发按需载入，让重启后的补写马上进流（v1.3.43）。超长输出拆给 T177（v1.3.45） | 新增 IT-orch-actor-idle | S | 否 | H.orch |
| T177 | 会话 actor I-f：超长工具输出 | feat | 5.3（`output_state`）、5.2.6 | T175 | 做：超过内联上限后停发 delta、转 `truncated`，宿主每秒至多一次用 `item.updated` 更新 `output_tail` 和 `output_bytes`，结束时给出 blob 引用加尾部预览；状态与节拍在合并器（纯核心）里，写 blob 由 actor await，`item.completed` 排在 blob 引用之后；回合结束时仍在运行的超长工具记 `abandoned`、保留尾部、不写 blob（v1.3.45 由 T175 拆出） | 新增 IT-orch-long-output | S | 否 | H.orch |
| T178 | e2e 不联网，启动时就装好对话框替身 | test | 5.9.4、5.9.9 | T176 | 做：e2e 夹具默认把 `runtime.registry_url` 指向本机，检查普通用例跑完没有非回环连接；e2e 构建里在主进程弹出第一个对话框之前就装好替身（非 e2e 构建不含，`flavors.test.ts` 证明），补"启动时套接字就被占住"的 E2E-SEC-fake-host 变体（v1.3.49，T176 的发现） | 不新增编号 | S | 否 | D.main |
| T185 | `cargo xtask size`：按任务书的停止线报告行数 | chore | 1.2；守则第 8 条 | — | 做：统计任务分支自己的增删（排除 lock、生成物、文档与数据、合进来的 main），读任务书的停止线并报告余量或超出，`--json`；写进流程或任务书模板：每次提交后跑一次（v1.3.49，三个任务写完才统计、越线才发现） | 不新增编号 | S | 否 | C |
| T189 | 两处偶发失败 | fix | 5.9.4、1.8 | — | 做：E2E-SEC-real-input（`test-e2e-focus` 段里等面板"手动"提示超时）与 `unit_fake_scripts_faults_per_segment`（`exit_on_start` 的假 agent 10 s 内没退出），在高负载下复现、查明根因并修复；T099 要求同一提交上连续 20 次全绿（v1.3.57，T069 的 CI 撞上） | 不新增编号 | S | 否 | C |
| T190 | 可选字段不发 `null` 的守卫 | test | 5.3.1、5.3.10 | T016 | 做：守卫测试：序列化 `cupper-protocol` 的金样例与夹具后，断言 schema 里的非必填属性上没有 `null`（值本身可为 `null` 的具名定义如 `CliPath` 除外），漏写 `skip_serializing_if` 时失败（v1.3.58，T016 的遗留） | 新增 UNIT-proto-absent-not-null | S | 否 | P |
| T191 | 性能趋势补全 | test | 5.9.6 | T117 | 做：PERF-snapshot 每种情况补到 30 个样本（现为 T186 的 5 个，p95 只能取最大值）；PERF-bridge-gate 的事件循环延迟 p99 写进历史：e2e 夜间跑 `gate.spec.ts` 时设 `CUPPER_PERF_OUT`，`perf` 作业里统计、追加、判定的代码抽成共用函数给 e2e 作业调用，绝对闸门 p99 < 5 ms 仍由用例自己断言（v1.3.59，T117 的遗留） | 不新增编号 | S | 知情：e2e 要开窗口 | H.xt、H.git、C |
| T195 | 不需要焦点的 e2e 用例不抢焦点 | test | 5.9.4、1.8 | T093、T189 | 做：不带 `@focus` 的 e2e 用例启动的 App 不激活、不抢前台、不出现在 Dock（只在 e2e 构建里，由启动参数或环境变量打开，发布构建的行为不变）；用前台应用采样证明这一阶段前台从不是测试 App；`@focus` 用例照旧抢焦点；被遮挡窗口的降频参数与 `throttled` 测量照旧有效（v1.3.63，用户决定：e2e 跑的时候不要接管桌面） | 不新增编号 | S | 知情：要跑 e2e | D.main、C |
| T196 | 高负载下的两处偶发失败 | fix | 5.9.1、1.8 | — | 做：`unit_trust_scan_forking_directory_links_hit_the_entry_limit`（墙钟上限 10 s，负载 16 时用了 23 s）与 `it_lifecycle_host_exit_and_sigterm_exit_in_order`（负载 27 时没等到 `host/shutdown`），在高负载下复现、查明根因并修复，不用重试；T099 要求同一提交上连续 20 次全绿（v1.3.64，T190 的 CI 撞上） | 不新增编号 | S | 否 | H.core |
| T197 | 启用 GitHub Actions | ci | 5.1.6、1.8 | T001、T093、T189 | 做：`pr` 组合里的每个作业一个 workflow（`rust`、`protocol`、`ui`、`e2e`、`compat-framework` 在 `macos-15`，`ts`、`license`、`testdata-scan` 在 ubuntu），都只调用 `cargo xtask ci <作业>`；工具链、Node、pnpm 的安装与缓存（action 锁定到提交 SHA）；`ci nightly` 的定时运行；e2e 在 runner 上的 workers 数与 `@focus` 两阶段；摘要作为构件上传；`workflow_dispatch` 跑单个用例 N 次，用它补完 T189 的 E2E-SEC-real-input 50 次连跑；权限只读、只用 `pull_request` 触发；改写 1.8 各行。编排者在 T197 通过后打开 Actions、给 main 设保护规则（v1.3.65，用户决定建远端） | 不新增编号 | M | 否 | C |
| T198 | TS 单测里的固定等待 | fix | 5.9.1 | — | 做：`apps/desktop/src/main/bridge/testing.ts` 的 `settle()` 只等固定 10 ms，runner 负载高时不够，`UNIT-hostport-contract-bridge` 在 GitHub 上偶发失败（PR #2）；改为等条件成立，并排查 TS 测试里同样写法的固定等待；T099 要求同一提交上连续 20 次全绿（v1.3.66，T195 的 PR 撞上） | 不新增编号 | S | 否 | D.main、T.lib |
| T199 | 网关同步用例的时序依赖 | fix | 5.9.1 | — | 做：`it_gw_sync_reconnect_replays_without_gaps`（`tests/gateway_sync.rs`，"no range events live"）断言合并窗口 200 ms 内实时流里出现 range 事件，在 GitHub runner 上偶发失败（PR #3，job 121550735981），main 上同一测试通过；另有 E2E-NFR1-4（"a window whose connection dropped resumes from its cursor"）在负载约 47 时等"the window connects again"超时（20 s），同属断线重连；`it_nfr9_crash_under_load_kill9_again_and_again`（`tests/crash_concurrency.rs`，"no load in round 4"）在 runner 上宿主重启后的等待上限内没等到 200 条输出（PR #4，run 40322065826）；cargo 重新链接后 `cupper-host` 的第一次执行要等系统扫描，落在最先启动宿主的用例上（照 T196 的 `first_start` 先跑一次）；`fake_agent_host_from` 的 `connect` 失败时已拉起的宿主没人回收（T196 的遗留）；复现、查明是用例时序还是产品行为，修复，不用重试；T099 要求同一提交上连续 20 次全绿（v1.3.67） | 不新增编号 | S | 否 | H.gw |
| T200 | 窗口重连时主进程卡住 | fix | 5.7.1、NFR-1 | T199 | 做：E2E-NFR1-4 在 runner 上约 1% 的概率失败：窗口的数据连接断开后，Electron 主进程不再连宿主，也不再记日志，`app.evaluate` 挂住（run 40443859457、40445893797、40448998123 各一次，T199 查明）。用 T199 留下的诊断（失败时先附日志、`main-sample.txt` 采样栈）定位卡在主进程 JS 还是原生扩展的 `connectHost`/relay，修复，并在 runner 上连跑证明；T099 的 nfr1 连续 20 次全绿依赖本任务（v1.3.70） | 不新增编号 | S | 否 | D.main、D.nat |
| T201 | 运行时装好之前启动适配器 | fix | 5.2.12、5.6.2 | T066（发现） | 做：宿主启动后在后台安装运行时（约 9 s），这期间某个 agent 要启动适配器时，`driver/runtime/launch.rs` 的 `start` 直接核对 node 和打包文件的哈希，文件还没装好就返回 `RuntimeFailed`，第一个回合以 `runtime_failed` 结束、会话进入 error（T066 用真实 Claude 冒烟时发现，假 agent 不走 `Program::Runtime`，以前没暴露）。按设计 5.2.12 的"时机"改为等安装完成：装好后照常启动；安装失败时回合按原来的错误结束。用户第一次用 Claude、升级换了适配器版本之后，都会走到这条路 | 新增 IT-runtime-first-prompt-waits（进程级：本地 registry 放慢下载，安装完成前发 prompt，回合在安装完成后正常运行；安装失败时以 `runtime_failed` 结束） | S | 否 | H.drv |
| T202 | Claude 的思考流与计划拒绝 | fix | 5.6.3、5.3.6、MS-2 | T066（发现） | 做：T066 用真实 Claude 发现两处与宿主假设不符：① sonnet 的回合里没有一条 `agent_thought_chunk`：近期模型的 `thinking.display` 默认 omitted，宿主建会话时没有请求思考显示，cupper 因此永远显示不出 Claude 的思考（MS-2）；改为在 `session/new`、`session/resume` 的 `_meta.claudeCode.options.thinking` 请求带摘要的显示，字段按锁定的 claude-agent-acp 0.91.0 核实；② Claude 计划确认的 `reject` 在真实 CLI 上以 `cancelled` 结束回合，选项映射改为 `ends_turn: true`（设计 5.3.6 已改）。合并前经用户许可，用真实 CLI 只跑 thinking、plan 两个剧本，报告入库 | 新增 UNIT-claude-session-thinking、UNIT-claude-plan-reject-ends-turn；COMPAT-claude-thinking 由真实运行完成 | S | 是：真实 CLI 跑两个剧本（sonnet，约 2 个回合） | H.drv |
| T203 | 宿主测试找到本机真实的 CLI | test | 5.9.1、5.6.6 | T201（发现） | 做：IT-runtime-startup 等没有配置 `test_config.agents` 的宿主用例走生产路径的 CLI 发现，`HOME` 是本机的真实目录，本机在常见位置装了 Claude 时，宿主会对它执行一次 `--version`（T201 发现）。不耗额度，但违反"自动化测试不运行真实 CLI"（5.9）。测试夹具给宿主一个只在测试目录里的 `HOME` 和登录 shell 环境（`test_config.login_env`），让发现只看得到测试自己放的程序；补一个用例断言测试里发现到的 CLI 都在测试目录之下 | 新增 IT-host-tests-no-real-cli | S | 否 | H.drv |
| T204 | 已入库录制的补充脱敏 | test | 5.9.3 | T066、T102（发现） | 做：① `tools/sanitize` 补上 T102 发现的漏洞：Codex 的 MCP 服务器名（工具标题 `mcp.<服务器>.<工具>`、`rawInput.server`、`_meta` 键名里的驼峰写法）、声明 AIR 时命令列表的 `skillPath`；`words`、`scan` 接受绝对路径；② 以前入库的 SP-1、T003 录制，以及从它们来的 `testdata` 录制和金样例里，还留着用户 skill 的 `input.hint`（T066 发现，脱敏工具当时漏了它），全部按新规则重新脱敏，重新生成受影响的金样例，逐条说明差异；③ 全仓库的录制用新规则和本机敏感词清单复扫。git 历史不重写（用户 2026-10-26 的决定） | 新增 UNIT-sanitize-codex-mcp | S | 否 | H.xt |
| T205 | 两个偶发失败：安装失败原因与 GOLD-B 收尾 | fix | 5.9.1、1.8 | T201、T066（发现） | 做：① `it_runtime_first_prompt_waits_for_the_install`（IT-runtime-first-prompt-waits，`tests/lifecycle.rs`）在 main 的 push 运行里失败一次（run 40639964185）：第二段读到的 `adapter.failure` 是 `"-"`，期望 `hash_mismatch`；② `gold_b_claude_approval`（`tests/gold_b.rs:394`）在 PR #20 的运行里失败一次（run 40643620891）：收尾时 `host/exit` 的请求得到 `Closed(Some(Eof))`，宿主在回复之前就关了连接。查明根因并修复（测试的时序，或者宿主在退出时没有先送出应答），在 runner 上用 `test-repeat` 连跑证明 | 不新增编号 | S | 否 | H.drv、H.core |
| T206 | NFR9 崩溃用例在 runner 负载下超时 | fix | 5.9.1、NFR-9、1.8 | T199、T205（发现） | 做：`it_nfr9_crash_under_load_kill9_again_and_again`（`tests/crash_concurrency.rs:344`）在 PR #21 的运行里失败（run 40649145948），"no load in round 3"；PR #4（run 40322065826）也失败过一次，"no load in round 4"。每轮要在 30 s（`PATIENCE`）内看到 200 条新 delta，而 coalescer 按 40 ms 的节奏写，至少要 8 s，runner 负载高时余量不够；T199 只改了用例。按用例要验的东西（kill -9 之后恢复、流不丢不重）重新设计等待：靠事件或虚拟时钟，不靠墙钟赌余量，也不削弱 NFR-9 的验证；在 runner 上用 `test-repeat` 连跑证明 | 不新增编号 | S | 否 | H.core |
| T207 | 原生扩展的中继用例在 runner 上超时 | fix | 5.9.1、5.7.1 | T206（发现） | 做：`relay::tests::unit_native_relay_forwards_both_ways_until_the_host_closes`（`crates/cupper-desktop-native/src/relay.rs:182`）在 PR #22 的运行里失败（run 40661950733），`read_to_end` 等满 10 s 的读超时返回 `WouldBlock`：宿主一端关闭之后，中继没有在 10 s 内把主进程那一端也关掉。查明是测试的等待太紧还是中继在负载下关得慢（后者是产品问题：窗口会晚发现连接已断），修复，在 runner 上用 `test-repeat` 连跑证明 | 不新增编号 | S | 否 | D.nat |
| T208 | e2e 的两处偶发失败：退出后的 status 与重载后的历史 | fix | 5.9.4、1.8 | T206（发现） | 做：① `E2E-quit-confirm: idle, quitting asks nothing and leaves the host to its idle rule`（`tools/e2e/src/app.spec.ts:96`）在 10-28 的 nightly e2e 全集里失败（run 40779645990）：退出之后 `cupper status` 以退出码 3 结束；② `E2E-NFR1-4: after a reload, earlier history comes in front without moving the view`（`tools/e2e/src/nfr1.spec.ts:215`）在 main 的 push 运行里失败（run 40651531549）：`locator.click` 等满 30 s。查明根因并修复（测试的等待，或者产品的行为），在 runner 上用 `e2e-repeat` 连跑证明 | 不新增编号 | S | 否 | D.main、D.ui |
| T209 | 审阅 codex 0.166.0 的漂移 | chore | 5.1.6、ADR-08 | T114 | 做：10-29 的 nightly 里 `codex-drift` 报了 codex 0.166.0 的漂移（run 40967230840），按 T114 的流程逐条审阅：和 0.165.0 那条记录比，多了哪些变化，对 codex-acp 2.2.2 有没有影响；用 `tools/codex-drift review` 写入 `testdata/codex-drift/reviewed.json`，跟进任务写 T113 | 不新增编号 | XS | 否 | C |
| T246 | 审阅 codex 0.167.0 的漂移 | chore | 5.1.6、ADR-08 | T114、T209 | 做：11-06 起 nightly 的 `codex-drift` 每晚报 codex 0.167.0 的漂移（最近一次 run 42527310258），照 T114、T209 的流程逐条审阅：和 0.166.0 那条记录比多了哪些变化（`imageGeneration` 去掉必填的 `result`、`ReviewDelivery` 去掉 `detached`、`audio.url` 删除等），对 codex-acp 2.2.2 有没有影响；用 `tools/codex-drift review` 写入 `testdata/codex-drift/reviewed.json`，跟进任务写 T113；有影响先报 `main` | 不新增编号 | XS | 否 | C |
| T247 | test-repeat 认不出带颜色的 vitest 输出 | ci | 5.1.6 | — | 做：test-repeat 判定"用例确实跑过并通过"的正则 `Tests +[1-9][0-9]* passed` 遇到 vitest 在 runner 上带颜色的输出（`CI` 已设）对不上，每次都记成失败（T245 的 run 42589259180：40 份日志都是 11 passed，汇总却是 0 passed）。在 Run 步骤关掉颜色或判定前去掉转义码，并用同一组参数重跑一次确认判为通过 | 不新增编号 | XS | 否 | C |
| T255 | e2e-repeat 一条用例都没跑时判通过 | ci | 5.1.6 | — | 做：e2e-repeat 的两组运行（`rest` 与 `@focus`）都带 `--pass-with-no-tests`（两组里本来可能有一组是空的），`test` 又有默认值 `E2E-SEC-real-input`；`spec` 换了而 `test` 没改时一条用例都不跑，结果仍判为成功（T149 的 run 42764334381）。改为两组的 JSON 报告里合计跑过的用例数为 0 时判失败，并在摘要里写出每组跑了几条；用一组匹配不到用例的参数和一组正常参数各跑一次确认 | 不新增编号 | XS | 否 | C |
| T259 | 审阅 codex 新版本的漂移（11-11 起） | chore | 5.1.6、ADR-08 | T246 | 做：11-11 起 nightly 的 `codex-drift` 每晚报新版本的漂移（例如 run 43328452471），照 T246 的流程：确认 npm 上的新版本，和上一条记录逐行比出新出现的变化，逐条查对 codex-acp 2.2.2 的影响，用 `review` 写进 `testdata/codex-drift/reviewed.json`；有影响的单列给 T113 | 不新增编号（分支上的 `codex-drift` 判通过） | XS | 否 | C |
| T260 | nightly 在未改动的 main 上不稳定的三项 | fix | 5.9.4、5.9.8 | — | 做：main 停在 06f5cb87 期间，nightly 11-12、11-13 失败：① E2E-review-comment 两晚都在点审查文档的 `[data-utility-button]` 时超时（11-11 同一提交通过；GitHub runner 11-11 换了镜像）；② helpers 的"主进程未捕获的错误要记日志、不弹框"用例 11-12 失败一次；③ UNIT-views-differential 11-12 超时（5 s 上限，随机用例变多）。逐项查清原因再修，原因在测试就改测试，在产品就先报告；用 e2e-repeat、test-repeat 在 runner 上复现与确认 | 不新增编号（相关用例在 runner 上连跑通过） | S | 否 | T.ui、C |
| T261 | codex-drift：与已审记录相同的漂移视为已审 | chore | 5.1.6、ADR-08 | T259 | 做：`tools/codex-drift` 按版本号查记录，协议没变的补丁版本（T259 里的 0.167.1、0.167.2）也会让 nightly 的 `codex-drift` 报未审，每次都要人工记录。改为：npm 的 `latest` 没有自己的记录时，漂移与某条已审记录逐行相同就判通过，并打印沿用的是哪个版本的结论；有任何不同仍报未审。工具的单元测试覆盖相同、多一处、少一处 | 不新增编号（工具的单元测试；分支上的 `codex-drift` 判通过） | XS | 否 | C |
| T264 | 审阅 codex 0.169.0 的漂移 | chore | 5.1.6、ADR-08 | T259、T261 | 做：11-13 起 nightly 的 `codex-drift` 每晚报未审（例如 run 43770475159），npm 的 `latest` 是 0.169.0，漂移与 0.168.0 的记录不同（`AgentMessageModeration`、`AgentMessageDisplay`、`CodexErrorInfo` 的新枚举、`responsesapiClientMetadataPatch` 等）。照 T259 的流程：分清新变化出自哪一版，逐条查对 codex-acp 2.2.2 的影响，用 `review` 写进 `testdata/codex-drift/reviewed.json`；有影响的单列给 T113 | 不新增编号（分支上的 `codex-drift` 判通过） | XS | 否 | C |
| T269 | 审阅 codex 0.170.0、0.171.0 的漂移 | chore | 5.1.6、ADR-08 | T264 | 做：11-19 起 nightly 的 `codex-drift` 每晚报未审（例如 run 45083301404），npm 的 `latest` 是 0.171.0，`reviewed.json` 最后一条是 0.169.0。照 T259、T264 的流程：分清新变化出自哪一版，逐条查对 codex-acp 2.2.2 的影响（去掉的 `audio.url`、`input_audio.audio_url` 要特别看），用 `review` 写进 `testdata/codex-drift/reviewed.json`；有影响的单列给 T113 | 不新增编号（分支上的 `codex-drift` 判通过） | XS | 否 | C |
| T270 | nightly 的 focus 用例：E2E-NFR1-3 与 presence | fix | 5.9.4、5.7.8（RP-3） | — | 做：main 停在 71c84c72 期间 nightly 的 e2e 每晚失败：E2E-NFR1-3 的两个用例每晚报 `ten tabs did not reach the request panel`（`activatePanel` 的 Tab 上限，T265、T266 给顶栏加了可聚焦的元素，待确认），E2E-presence-suppresses-notification 三晚失败。focus 用例只在 nightly 跑，PR 检查没拦住。查清原因，原因在测试就改测试，在产品就先报告；各连跑 20 次，分支上的 nightly e2e 通过 | 不新增编号 | S | 否 | T.ui |
| T271 | 升级 url 到 2.5.9（RUSTSEC-2026-0592） | fix | 5.1.6（`license`） | — | 做：11-23 起 PR 的 `cargo-deny` 报 RUSTSEC-2026-0592（`url` ≤ 2.5.8 的 `Url::origin()` 处理嵌套 `blob:` URL 时栈溢出），`url` 经 reqwest、tower-http 间接依赖，`cargo update -p url` 到 2.5.9，只改 lock；所有 PR 的 `license` 检查被它挡住 | 不新增编号 | XS | 否 | H |
| T277 | nightly：E2E-NFR9-cli-crash 与 E2E-S3 | fix | 5.9.4 | — | 做：main 停在 b9a7b05b 期间 nightly 的 e2e 每晚失败：E2E-NFR9-cli-crash 断言出错卡片只有"重试"，T272 的 C8 加了"显示详情"；E2E-S3 两晚挂在审查文档的点击超时。断言按"可执行的动作"区分，S3 查清原因再修；各连跑，分支上的 nightly e2e 通过 | 不新增编号 | S | 否 | T.ui |
| T278 | 审阅 codex 0.172.0 至 0.174.0 的漂移 | chore | 5.1.6、ADR-08 | T269 | 做：11-24 起 nightly 的 `codex-drift` 每晚报未审，npm 的 `latest` 是 0.174.0，`reviewed.json` 最后一条是 0.171.0。照 T264、T269 的流程逐版比较、逐条查对 codex-acp 2.2.2 的影响，T274 的 Codex 剧本用到的方法有变化时单列给 T113 | 不新增编号（分支上的 `codex-drift` 判通过） | XS | 否 | C |
| T279 | pin-project-lite 0.2.17 被撤回 | fix | 5.1.6（`license`） | — | 做：12-07 起 PR 的 `cargo-deny` 报 `error[yanked]`：Cargo.lock 里的 `pin-project-lite 0.2.17` 被 crates.io 撤回（间接依赖），`cargo update -p pin-project-lite`，只改 lock；所有 PR 的 `license` 检查被它挡住 | 不新增编号 | XS | 否 | H |
| T249 | 升级 rusqlite 到 0.41（RUSTSEC-2026-0459） | fix | 5.2.8、5.4.6 | — | 做：11-09 起 PR 的 `cargo-deny` 报 RUSTSEC-2026-0459（SQLite < 3.54.0 的页缓存未初始化内存，`libsqlite3-sys` ≤ 0.38.2），宿主 `rusqlite =0.40.2` 升到 `=0.41.1`（libsqlite3-sys 0.39），照改接口变化；所有 PR 的 `license` 检查被它挡住 | 不新增编号 | XS | 否 | H.store |
| T210 | 脱敏与扫描：跨 chunk 的文本 | test | 5.9.3 | T110（发现） | 做：`tools/sanitize` 的脱敏和扫描都是逐帧做的，被切进多个 `agent_message_chunk`（以及思考块）的路径、名字看不到，T110 在 Codex s05 里就碰到一个被切成约 35 块的本机临时路径。先把同一条消息（按会话和条目归组）的文本折叠起来再匹配；匹配到时，在原帧上把命中的各块改写成占位，帧数和 seq 不变。补用例，全仓库的录制和金样例复扫 | 新增 UNIT-sanitize-across-chunks | S | 否 | H.xt |
| T211 | 最低支持版本提到 macOS 15 | ci | 5.1.6、平台约束、Q24 | — | 做：GitHub 于 2026-11-02 停用 macOS 14 的 runner，用户决定只支持最近两三年的版本（`docs/meetings/2026-11-02-macos-floor/`）。对端校验的作业 `security-macos14` 改名 `security-peer`：每晚在 `macos-15`、`macos-26` 上各跑一次，改动 `cupper-sys` 的 PR 在 `macos-26` 上跑；摘要按 runner 的大版本记作 IT-sys-peer-macos15、-macos26；`LSMinimumSystemVersion`、electron-builder 的 `minimumSystemVersion` 改成 15.0；README 同步。先核实 GitHub 的 `macos-26` runner 可用 | IT-sys-peer-macos14 不适用；新增 IT-sys-peer-macos26 | S | 否 | H.xt、C |
| T212 | CI 上 e2e 失败时留下附件 | ci | 5.1.6、5.9.4 | T208（发现） | 做：`xtask ci e2e` 先跑 `test-e2e`、再跑 `test-e2e-focus`，两轮共用 `dist/test-results`，Playwright 每轮开始时清空它，后一轮把前一轮失败用例的附件（main.log、host.log、截图、trace）删掉了，T208 查的两次 CI 失败都只剩 JSON 报告。两轮各用自己的输出目录，workflow 失败时把两轮的附件都作为构件上传；本机 `--record` 的摘要照常记下附件的位置 | 不新增编号 | XS | 否 | H.xt、C |
| T213 | `host/exit` 之后读不到应答 | fix | 5.2.13、5.8.1 | T205（发现） | 做：`gold_b_claude_approval` 在 main 上又失败一次（run 41015350073，`gold_b.rs:394` 的 `Closed(Refused(PeerExited))`）：宿主送出 `host/exit` 的应答后很快退出，客户端每次读都要比对令牌（5.8.1），宿主退出后比对得到 `PeerExited`，已经到达的应答按规定不交付（T196 的裁定，不放宽）。所以客户端不能依赖读到 `host/exit` 的应答：以 EOF 或 `PeerExited` 结束等同于退出已受理。改 GOLD-B 的收尾和别的测试照此判定；核对 CLI、桌面主进程调用 `host/exit` 的地方都这样处理，不把它当失败报给用户；设计 5.2.13 补一句 | 不新增编号 | S | 否 | H.core、D.main |
| T214 | 确认退出后桌面不再拉起宿主 | fix | 5.7.1、5.7.2、5.2.13 | T213（发现） | 做：`before-quit` 里经控制连接发 `host/exit`，`will-quit` 才关控制连接；宿主关连接时 `ControlConnection` 立即重连，宿主不在时 `launcher.open` 会再拉起一个，新宿主留到空闲退出（T213 读代码发现，没有实测）。先实测：退出后是否拉起新宿主、窗口连接是否重连、重启宿主时是否两次连接；再修：决定退出后不再重连、不再拉起宿主，重启只建一次连接；e2e 加一例（退出后没有新的宿主进程），挂在 E2E-quit-confirm 下，runner 上连跑 100 次以上 | 不新增编号 | S | 否 | D.main |
| T215 | 握手被拒时桌面能弹"重启宿主"，重启后窗口重新连接 | fix | 5.8.1、5.7.1、5.7.2、5.5.1 | T214（发现） | 做：key 不同的 app 连旧宿主时，控制连接 3 次里 2 次报 `closed` 而不是 `unauthenticated`，不弹"需要重启宿主"，也不再重试（推测宿主回完握手错误就关连接，应答按 5.8.1 被拒收）；重启宿主后窗口不再连接。先核实原因；修成握手被拒时桌面稳定拿到拒绝原因（不放宽 5.8.1，改宿主行为或协议约定前先报编排者），重启后窗口重新连接；两条都有用例，新 e2e 在 runner 上连跑 100 次以上 | 不新增编号 | S | 否 | H.gateway、D.main |
| T216 | IT-lifecycle 的清理用例在 trap 生效之前就发了 SIGTERM | fix | 5.2.13 | T099（发现） | 做：`it_lifecycle_startup_ends_what_the_last_run_left_running` 在 M1a 退出候选 18b3640 的 `ci` 运行和 8f96864 上各失败一次（期望 `[15, 9]`，实际 `[15, 15]`）：测试起忽略 SIGTERM 的后代后没等 `trap` 生效就起宿主。只改测试：后代先输出就绪，测试读到再起宿主（照 `proc.rs`）；查同类写法；runner 上修前修后各 600 次对照 | 不新增编号 | S | 否 | H.core |
| T217 | 点击请求面板后键盘能操作面板 | fix | 5.7.4、5.7.8 | T099（发现） | 做：MAN-keyboard 时用户发现，面板没有自动接管键盘时，点卡片空白处只把状态设为 active，DOM 焦点不进面板，按键落空，只有 Tab 有效（有时要按两下）；另有两次先点了输入框，面板却没有自动接管。修成点击空白处把焦点移进面板（就绪前的点击规则不变），Tab 一下进面板；查清自动接管失败的条件；单元测试覆盖 | 不新增编号 | S | 否 | D.ui |
| T218 | 录制导出用例：adapter 重启后的回合在负载下 30 秒内没完成 | fix | 5.2.13、ADR-09 | T216（发现） | 做：`it_recording_export_two_instances_read_back_and_sanitize` 在整个 lifecycle 二进制 3 份并行的 900 次里失败 4 次：`exit 0` 后 adapter 要重启，第三个回合 30 s 内没完成。查清是产品（重启路径慢、消息在重启窗口里卡住）还是测试（PATIENCE 不够，要先证明正常耗时）；对症修；runner 上修前修后各 600 次对照 | 不新增编号 | S | 否 | H.core |
| T219 | PERF 改为只记录、不卡闸门；真机对端校验改为不适用 | ci | 5.9.6、5.9.10、5.1.6 | T099 | 做：M1a 同步会 D1、D2（`docs/meetings/2026-11-02-m1a-sync/`）：nightly 在托管 runner 上跑 `perf`，只记录、不按预算判定（PERF-bridge-gate 同）；登记表能表达"只记录"，trace-ids 支持；IT-sys-peer-current 改为不适用；用一次 nightly 的摘要让 `trace-ids verify --milestone M1a` 通过；设计和计划要改的口径列给编排者 | 不新增编号 | S | 否 | C |
| T220 | PERF-bridge-gate 的压力用例在 runner 上点不开会话 | fix | 5.7.1、5.9.6 | T219（发现） | 做：`gate/m1a` 候选 5da6f1c 的 nightly（41445179537）里，T219 刚放上 runner 的压力用例（6 路、每秒 200 片段）在 `openSession` 处 30 s 等不到侧边栏按钮稳定；查清是测试（流式开始后才点侧边栏）还是产品（流式期间侧边栏不停重排）；对症修，产品问题先报编排者；`e2e-repeat` 修前修后各 30 次以上 | 不新增编号 | S | 否 | D.main、D.ui |
| T224 | 重启用例里 `restart` 与 prompt 的先后 | fix | 5.6.8、1.8 | T111（发现） | 做：`driver::runtime::tests::it_adapter_restart_backs_off_then_crashed`（T111 加的 `agents/restart` 段）在 T220 的 PR 运行里失败一次（run 41585641594，`tests.rs:823`）：期望重启期间的 prompt 以 `SessionNotFound` 失败，先到的却是 `AdapterExited`，prompt 先于 `restart` 到了运行时，被旧实例接下后随实例结束（T218 的规则）。查清两条消息的先后为什么没有保证，用例改为不依赖它，或者先等重启生效；产品行为两种结局都正确的话不改产品；在 runner 上连跑验证 | 不新增编号 | S | 否 | H.core |
| T225 | 重连途中或包被换掉后退出 App 会卡住 | fix | 5.5.6、5.7.1 | T160（发现） | 做：T160 在 runner 上发现，control 连接正在重连（宿主因待升级或崩溃退出后）时退出 App，主进程卡在优雅退出里，第二个 SIGTERM 才结束（nightly 41586879127 的 E2E-selfuse-replace）。缺口：`ControlConnection.end()` 不取消进行中的 `#connect()`，`launcher.open()` 返回后不看 `#ended` 就 `attach`，`HostClient.attach()` 对已 `close()` 的客户端也会改回 ready；查清卡在退出的哪一步；第 3 次运行里退出时没有重连在进行、App 包已被换掉，同样卡住，范围扩大到"包被换掉、宿主不在"等四种情形。修主进程：退出开始后丢弃进行中的重连、保证退出走完；新增回归用例（e2e 构建上让宿主退出、在重连途中退出 App）。用户安装 Cupper Local 之前合并 | 新增 E2E-quit-during-reconnect | S | 否 | D.main |
| **T044** | 会话 actor II：档位、越权、崩溃与晚到输出 | feat | 5.2.6（配置项、崩溃与恢复、晚到的工具输出） | T035、T043、T088、T095、T098 | 做：档位核对与 `config_unconfirmed`、回合中越权先改回再中断、发送闸门（暂停期间空闲时也不开回合）、`session/confirm_config`、`facts` 的 `mode_tier`（`session/set_config` 仍是 M1b，越权判断预留它作为合法来源）；适配器退出后 resume 与 `agent_restarted`、K6、K7；`late_tool_output` 与 `may_still_run` 的核对。不做：信任门控（v1.3.19 起归 T109）；进程级集成测试（T062、T063、T068） | 新增 IT-orch-gating（进程内） | L | 否 | H.orch |
| T045 | cupper-cli I：客户端库、连接与宿主校验 | feat | 5.2.14、5.3.3 | T012、T014、T020 | 做：迁移 SP-4a 的 client：构建种类（特性 `dev-auth`、`self-use`、`test-harness`，都不开为发布）与 `--build-info`、套接字发现、按构建种类校验宿主（5.8.1：发布按签名要求；自用按编译期写入的宿主 cdhash，经审计令牌比对，之后每次读取比对令牌；开发按同目录宿主文件的 cdhash 弱校验并在输出里标"宿主未经签名校验"；e2e 由 T039 补上 `harness` 证明），发布构建拒绝 `weak_auth`；连接与握手（peer）、请求关联、`command_id`。不做：Mirror 与客户端同步状态机（v1.3.6 起归 T049）；子命令；cdhash 的写入（T005） | 新增 UNIT-cli-host-verify（四种构建的校验分支；cdhash 不符时拒绝连接）、UNIT-cli-client（握手与请求关联） | M | 否 | H.cli |
| T049 | cupper-cli I-b：Mirror 与客户端同步状态机 | feat | 5.2.14、5.3.3 | T045 | 做：纯核心 `Mirror<V: View>`（只能经 `Mirror::index()`、`Mirror::session(id)` 构造）；`Waiting`、`Loading`、`Live` 三态；只有游标对得上的 `replay` 才保留视图和游标，其余（包括未知的 mode）一律丢弃；快照页核对 `at_seq`、`epoch` 和页序号；连续性缺口带游标重新订阅，`ViewError` 或信封解码失败不带游标重新订阅；`stream/reset` 保留游标；`Waiting` 时旧订阅的数据一律忽略。不做：子命令（T046） | 新增 UNIT-mirror | S | 否 | H.cli |
| **T046** | cupper-cli II：命令行 | feat | 5.2.14 | T038、T133、T044、T049、T100 | 做：`status`、`sessions`、`watch`、`history`、`new`、`send`、`interrupt`、`pending`、`approve`/`reject`、`answer`、`elevate`、`repl`、`--json`、`--harness-key-fd`（仅测试构建）。不做：`cupper diff`（T120）、`--steer`（T140） | 新增 IT-cli-commands（真实宿主加假 agent，逐个命令断言 `--json` 输出） | L | 否 | H.cli |
| T047 | test-harness 测试接口与静止屏障 | feat | 5.2.16、5.9.9 | T034、T039、T043、T055 | 做：全宿主静止屏障（`Participant::idle` 的唤醒器判定，写线程、另起的 task 与 `spawn_blocking`、外部 I/O 三类另计）与各参与者接线、`test/clock_advance`、`test/run_maintenance`、`test/seed`（含 SP-1 分布和单回合 2,000 条目，seed 之后经 test-harness 专用入口让索引重新对账）、`host/status.pid`、已能接上的注入点。不做：录制导出（v1.3.21 起归 T116）、性能测量与趋势（归 T117）；通知的记录模式（T150） | 新增 IT-clock-advance（含"全部 actor 类型都已登记"的枚举用例）、IT-seed | L | 否 | H.core |
| T050 | 驱动层 I：传输、线路分接与 ACP 连接 | feat | 5.6.1、5.6.9（K27、K28）、5.6.10、5.2.16 | T003、T022 | 做：`AcpTransport`（stdio、内存双工）、线路分接（编号、结构化脱敏入原始帧（含 `_auth/status_update` 的账号字段）、K19 改写；不再路由扩展消息）、ACP 连接任务（回调只发 channel、`fs`/`terminal` 不支持、`clientInfo.name` 固定）、扩展消息按 T003 的结论全部走 SDK（`_session/steering` 用派生宏声明为请求类型，`_auth/status_update` 用类型化的通知处理器，`$/cancel_request` 由 SDK 标记 `Responder::cancellation()`）；SDK 的两条约束：处理器链最后注册无类型的 `on_receive_dispatch`（K27），放弃等待用 `detach()`、不丢弃 future（K28）；SDK 保持 `=3.3.0`。不做：提取层、AgentRuntime | 新增 UNIT-tap、UNIT-transport-memory、UNIT-acp-unhandled（沿用 T003 的 `tests/unhandled.rs`：未知请求回 method not found，未知通知丢弃）、UNIT-acp-detach（放弃等待后不发 `$/cancel_request`） | M | 否 | H.drv |
| T051 | 假 agent：剧本模式与 persona | feat | 5.9.2 | T001 | 做：迁移 SP-4a 的假 agent；启动配置（persona、登录状态、故障注入、进程分段）、5.9.2 新增的全部剧本命令、回显收到的 `_meta` 选项（供 IT-trust-settingsources）、原始行通道、全局不变式。不做：回放模式（T052） | 新增 UNIT-fake-scripts | L | 否 | H.fake |
| T052 | 录制格式、SP-1 录制转换与敏感信息扫描 | feat | 5.9.3 | T002、T051 | 做：录制格式 v1 的读写库（`cupper-protocol`，不做文件 I/O）、SP-1 的 48 份录制一次性转换入 `testdata/recordings/`、`tools/sanitize` 迁移、`testdata/` 与入库 CI 摘要的通用 PII 扫描、本机敏感词清单（只放 `.private/`，不入库）接入 `xtask ci testdata-scan`。不做：录制导出（T047）、回放模式与 persona 比对（v1.3.12 起归 T067） | 新增 UNIT-rec-format、UNIT-sensitive-list；PII 扫描通过 | L | 否 | H.fake |
| T053 | Claude 提取层、能力提取与 A 层金样例 | feat | 5.6.2–5.6.5、5.6.7、5.3.6、5.9.3 | T040、T050、T052 | 做：Claude 提取层（逐帧纯函数）、交互请求的分类与构造（选项先按 kind 兜底，结果保守）、kind 兜底与未知 kind、配置项按 category 透传、能力提取；A 层金样例运行器接入 `xtask ci rust`；"每份录制都有金样例"的检查。不做：Codex（T110）；按工具区分的选项对照表、档位表与"取值都在表里"的检查（v1.3.14 起归 T095） | GOLD-A-claude-s01、s02c、s03、s05、s06、s07、s07b、s09（及其余 Claude 录制）、GOLD-A-unknown-enums、GOLD-A-tool-fields-claude、UNIT-capabilities、UNIT-capabilities-plan | L | 否 | H.drv、H.fake |
| T054 | CLI 发现：可信 PATH、CLI 解析与环境变量规则 | feat | 5.6.6、5.2.10（程序路径） | T020、T022 | 做：可信 PATH 规则、运行时清单编译期内嵌（已验证范围、`env` 分类）、`claude`/`git`/`git-lfs` 的绝对路径、数据驱动的 CLI 解析器（Q19 Claude 部分，按"realpath 落在哪个包的哪个入口位置"认 npm 安装）、配置目录校验、适配器环境变量规则。不做：登录 shell 与版本检测（v1.3.13 起归 T094）、Codex 的安装布局（T111） | UNIT-cli-resolver-claude、UNIT-realpath；新增 UNIT-env-rules | L | 否 | H.drv |
| T055 | 驱动层 II：AgentRuntime 核心与宿主组装 | feat | 5.6.1、5.6.2、5.8.5 | T027、T028、T053、T054、T094 | 做：`AgentRuntime` actor（实例、路由、在途 prompt、`AskId` 与应答句柄）、拉起（注入与运行时目录两种分支、按内嵌清单的核对函数、`CliLocator`、环境规则、登录 shell、`spawn`、`adapters` 表、`AdapterLog`、`Tap` 与连接）、驱动命令、事件与交互请求、退出广播、宿主组装（`SessionManager` 与 `AgentRuntime` 作为 `Part`）、假 agent 的路径约定。不做：Codex、Steer；重启退避、关闭顺序、资源采样（v1.3.18 起归 T008）；能力缓存、去重、`agents/*`、`AgentStatus`（归 T009）；运行时目录本身（T056） | IT-process-hygiene、IT-K13-echo-cwd、IT-K26-client-info；宿主经网关用假 agent 跑通一个回合 | L | 否 | H.drv |
| T056 | 运行时安装器 I：复制、原子提交与自检 | feat | 5.2.12、5.10.3、ADR-08 | T004、T020、T025 | 做：内嵌清单补字段、组件状态机（纯核心）与驱动、自检后按清单复制包内文件（边读边算 sha-256，Node 另核对 cdhash，复制中包被替换能发现）、`<数据目录>/runtime/<组件>/<版本>/` 与 staging、原子提交、坏了挪开重装、旧版本回收、`--self-test`（退出码只反映随包组件与内嵌清单一致，已安装运行时的状态作为字段输出）。不做：按锁文件下载与本机打包（v1.3.20 起归 T115）；codex-acp 的复制（T111） | 新增 IT-runtime-install（不需要下载的故障：包内文件哈希不一致、提交前被杀、安装后被篡改、重复运行、复制中包被替换；`--self-test`） | L | 否 | H.rt |
| T057 | （条件）Q8 后备：同一种 agent 的 prompt 全局串行（K1 已通过，不触发） | feat | 5.13 Q8、ADR-09 | T055 | 不触发：K1 已通过（T003，2026-10-19），IT-q8-fallback-claude 在 `tests/ids.toml` 里标"不适用（K1 已通过）"。原触发条件：K1 的 Q8（Claude）不通过。做：按 agent 配置的串行闸门，或只对该 agent 退回每会话一个适配器进程（按 T003 的报告二选一） | 新增 IT-q8-fallback-claude | M | 否 | H.drv |
| T060 | Git 服务 I：GitCmd 与三档类型 | feat | 5.2.10（调用约定、三档） | T054 | 做：`GitCmd` 构造器（固定参数、绝对路径、可信 PATH、环境、工作目录、超时）、带 stdin 和 stderr 的 git 拉起辅助、三档类型从第一次调用起分开（编译期证明）、快照档的最小入口。不做：仓库档的规则与指纹（v1.3.16 起归 T097）、仓库档的执行（T098）、快照档（T061）、用户档（T123） | 新增 UNIT-git-cmd | M | 否 | H.git |
| T061 | Git 服务 II：快照档与回合快照 | feat | 5.2.10（快照档）、5.2.6、5.9.8 | T043、T060 | 做：私有对象库、每工作区 GIT_DIR、白名单配置（含 LFS 标准取值换成绝对路径的生成）、复制 info 文件与 sharedindex、保留 mtime、自定义过滤器占位、排除超大和嵌套仓库、`snapshot.recorded`，接入快照端口；Q32 快照档逐键确认。真实 git-lfs 实测、`xtask git-lfs` 与性能基准拆给 T186（v1.3.51）。不做：diff（T120） | IT-git-snapshot-parity；新增 IT-git-racy、IT-git-filter-placeholder、IT-git-snapshot-malicious | L | 否 | H.git |
| T186 | Git 服务 II-b：LFS 实测、快照的性能与回合前后的配置指纹 | test | 5.2.10（快照档、LFS）、5.9.6 | T061 | 做：`cargo xtask git-lfs`（锁定版本从官方 release 下载、核对哈希、解压，请求不带个人信息）与 CI 步骤；用真实 git-lfs 跑快照档（Q32 的 LFS 部分）；PERF-snapshot 与基准数据（`perf` 作业未实现前写成每晚运行的用例）；回合开始和结束时随快照计算仓库可执行配置指纹（T097 的纯函数），前后不同就在回合里写 `notice{repo_config_changed, params: {paths}}`（v1.3.53，T061 的发现）（v1.3.51 由 T061 拆出） | 新增 IT-git-lfs-snapshot、PERF-snapshot（由 T061 移来）、IT-git-turn-fingerprint | S | 否 | H.git、H.xt |
| T062 | 宿主集成测试 I：网关同步、历史与通知意图 | test | 5.9.1、5.9.8；测试 #2 | T019、T029、T044、T047、T049、T059、T089、T100 | 做：真实宿主进程加 claude 形态假 agent 加 CLI 库：迁移 SP-4a 端到端测试 1–7、数据代次的进程级用例、历史与通知意图；缺陷按 1.2 的上限就地修 | IT-gw-sync、IT-NFR2-epoch、IT-history-from-host、IT-notification-intent；新增 IT-host-orphaned（回合进行中拉起宿主的父进程退出：不再开始新回合，回合结束后有序退出） | L | 否 | H.gw、H.orch |
| T063 | 宿主集成测试 II：驱动与回合（K 清单） | test | 5.9.1、5.6.9 | T008、T009、T037、T044、T055 | 做：claude 形态假 agent 的进程级 K 清单用例；多次 resume 同一个会话后，断言宿主侧没有累积进程（上游 #1011，Q43）；依赖一满足就派发；缺陷按 1.2 的上限就地修。不做：codex 形态（T112） | IT-K1-close-resume、IT-K5-withdraw、IT-K6-crash-resume（含多次 resume 后的进程数）、IT-K6-output-then-crash、IT-K9-autonomous、IT-K14-old-cli-auth、IT-auth-none、IT-K19-unknown-kind-privileged、IT-thought-claude、IT-plan-entries | M | 否 | H.orch、H.drv |
| T064 | 兼容套件框架 | feat | 5.9.5、5.1.6（compat-framework） | T044、T047、T056、T116 | 做：`cargo xtask compat` 的编排与剧本表类型、"基本"组 10 个剧本（新建会话、普通回合、非零退出码、允许、拒绝、提问、计划、两种取消、思考流）、执行者核心（cupper-host 的 test-harness 测试目标）、只断言结构、报告与 JSON schema（schemars 生成）、录制脱敏并过本机敏感词清单后入库、`--fake`（可重复地用假 agent 经宿主产出 B 层录制与金样例，替换 T065 的一次性程序）、`xtask ci compat-framework`。真实模式与其余剧本拆给 T187，审阅与校验工具拆给 T188（v1.3.55） | `xtask ci compat-framework` 通过；新增 UNIT-compat-report | L | 否 | H.xt、H.fake |
| T187 | 兼容套件 II：真实模式与安全约束 | feat | 5.9.5 | T064 | 做：真实模式的自我约束（每个剧本显式设权限模式：Claude `default`、Codex `read-only` 或 `workspace-write`；拒绝 privileged 选项和放宽档位，除非剧本声明且只作用于临时仓库；临时仓库只建在每个用户自己的临时目录）、真实配置的前后哈希对比、`--real` 与 `--dry-run`、真实配置的宿主启动（e2e 种类的 `CupperHost.app`）；基本组 10 个剧本的真实提示词与准备文件；报告的新结果取值与 `cli_sessions`；真实报告写进 `testdata/compat/reports/`、录制入库；`lsof` 断言与遗留进程检查；Steer 记不适用（M1b）。其余 10 个剧本拆给 T192（v1.3.55 由 T064 拆出；v1.3.60 再拆） | 新增 UNIT-compat-guards（由 T064 移来） | M | 否 | H.xt、H.fake |
| T192 | 兼容套件 IV：剧本补全 | feat | 5.9.5 | T187 | 做：其余 10 个剧本：两种恢复（`crash-resume`、`host-restart`）、`image`、`concurrent-two`（Q8）、`six-sessions`、`close-running`（K21）、`resume-procs`（Q43）、`untrusted-project`、`hooks-reload`（Q28）、`config-scope`（Q34）；每个都有假 agent 脚本与真实提示词，加上所需的步骤与执行者能力（追加发送、杀 CLI、重启宿主、回合中写文件、图片上传、多会话并发、进程检查）；`--fake` 能跑的都跑（v1.3.60 由 T187 拆出） | 不新增编号 | M | 否 | H.xt、H.fake |
| T193 | 守卫的样例补全 | test | 5.3.1 | T190 | 做：T190 的守卫只覆盖到样例里出现的可选属性（134/211），其余 77 个（`ItemUpdated`、`ItemCompleted` 各 15，`ToolCall` 11，`SettingsPatch` 11，`LateToolOutput` 5 等）按导出的 schema 为每个方法的类型和每种事件生成"可选字段全填"的合法实例，经 Rust 类型读入再序列化后同样检查；排在 M1b 第一次附加改契约（T151）之前（v1.3.61，T190 的遗留） | 不新增编号（扩展 UNIT-proto-absent-not-null） | S | 否 | P |
| T188 | 兼容套件 III：报告校验与已验证范围 | feat | 5.9.5、5.1.6（testdata-scan、compat-framework）、5.10.3 | T064 | 做：`cargo xtask compat-reports [--write]`：`testdata/compat/reports/` 下的报告逐份严格读入与语义检查、schema 不过期，从计入的报告重算已验证 CLI 范围（没有报告时以 ADR-08 的起始值为基线）并与 `runtime/manifest.json` 比对，`--write` 只重写清单的 `cli.*.verified`；`testdata-scan` 加这一步；compat-framework 进 `ci pr`，按路径判断（v1.3.55 由 T064 拆出；v1.3.62 再拆，审阅工具移到 T194） | 新增 UNIT-compat-tools | S | 否 | H.xt |
| T194 | 兼容套件 V：审阅工具 | feat | 5.9.5、5.9.10 | T064 | 做：`tools/rec-shape-diff`（对比两份录制的方法、update 种类、`_meta` 键路径、`option_id`、`stopReason`、错误码）；`tools/trace-ids --compat <报告>`：`tests/ids.toml` 里给 COMPAT 编号登记 `scenario` 与 `cli`，通过的剧本让对应编号完成（v1.3.62 由 T188 拆出） | 新增 UNIT-rec-shape-diff、UNIT-trace-ids-compat | M | 否 | C、H.fake |
| T065 | B 层金样例运行器 | test | 5.9.3（B 层、规范化） | T044、T047 | 做：进程内宿主核心加内存传输加按录制 `t` 推进的 ManualClock、按 `x-id`/`x-time`/`x-path` 的规范化、严格模式、`pnpm test:golden` 的 B 层；先用假 agent 经宿主产出的录制 | 新增 GOLD-B-fake | L | 否 | H.orch、H.fake |
| T066 | 首批真实录制：Claude 兼容套件 | test | 5.9.3、5.9.5 | T064、T065、T115、T187、T188、T192、T194 | 做：在作者机器上用真实 Claude 跑兼容套件；录制、A/B 层金样例、报告入库前过本机敏感词清单并由用户抽查；"已验证 CLI 范围"由报告生成；记录 Q8 复核、Q10、Q28、Q34（Claude）的结论；claude-agent-acp 保持锁定的 0.91.0，0.93 只作为候选版本跑（升级前先处理 Q42）；按 T003 新增三个剧本：6 个会话并发、关闭时有命令正在运行（K21）、多次 resume 同一会话后的 `claude` 进程数（Q43）；扩展已验证的 Claude CLI 范围。通过条件见注 | MAN-compat-claude、COMPAT-claude-thinking、COMPAT-untrusted-project-claude；新增 COMPAT-claude-six-sessions、COMPAT-claude-close-running、COMPAT-claude-resume-procs；新增 GOLD-B-claude（至少覆盖普通回合、审批、取消三个剧本） | M | 是：真实 Claude CLI，消耗额度（思考流剧本用 sonnet 或 opus）；入库前抽查录制和报告 | H.fake |
| T067 | 假 agent 回放模式与 persona 比对 | feat | 5.9.2（回放模式） | T052 | 做：假 agent 的 `--replay`（与下一个 `send` 帧比对：方法相同、JSON-RPC id 重映射、路径换占位、`_meta` 忽略、prompt 精确比较；比对通过后按序发出 `recv` 帧；进程级回放按 1/100 压缩时间；适配器发起的请求等宿主应答，并要求选项与录制一致；多实例录制按段回放，接 `--segment-file`）、persona 与 SP-1 录制形态的自动比对（替换 T051 的常量核对）。不做：宽松比对档（没有使用方）、B 层回放（T065） | UNIT-replay（v1.3.12 由 T052 移来） | M | 否 | H.fake |
| T068 | 宿主集成测试 III：交互、信任与档位 | test | 5.9.1、5.9.8（项目信任、配置档位） | T009、T034、T044、T055、T096、T109 | 做：提问、计划确认、交互失效、档位越权、项目信任的进程级用例；依赖一满足就派发；缺陷按 1.2 的上限就地修 | IT-form、IT-plan-confirm、IT-interaction-expire、IT-config-unconfirmed、IT-trust-stale、IT-trust-rescan-before-prompt、IT-trust-settingsources | M | 否 | H.orch、H.idx |
| T069 | 宿主集成测试 IV：并发、故障点、崩溃一致性与外发 | test | 5.9.1、5.9.8（故障点、崩溃一致性） | T044、T047、T089、T169 | 做：6 个会话共用假适配器；故障点夹具（断言库：完整性检查、seq 连续、历史前缀、账本语义、第一条消息不丢）与 M1a 的故障点；高负载下反复 `kill -9`；宿主放进拒绝出站的 Seatbelt。不做：git 写操作与 worktree 的故障点（T121、T124 只登记新点、复用夹具） | IT-six-sessions-shared-adapter、IT-NFR9-failpoints-core、IT-NFR9-crash-under-load；新增 IT-host-egress-seatbelt | L | 否 | H.orch、H.store |
| T070 | shell-api（与协议无关的部分）与 i18n | feat | 5.7.3、5.7.7（本地化） | T001 | 做：`@cupper/shell-api` 里不依赖协议类型的成员（`init` 与 `ShellInfo`、`onCommand`、`onNavigate`、`openExternal`、`pickDirectory`、`system`、`window`、`prefs`、`updates`）及其浏览器 mock；`@cupper/i18n`（i18next、语义码为键、按功能分文件、一种语言、不可见字符转义工具）。不做：`host.*`、`HostPort`、`requestPrivileged` 的类型（T071） | 新增 UNIT-shell-mock、UNIT-i18n-escape | M | 否 | T.lib |
| T071 | host-client I：连接、切帧与握手，ShellAPI 的协议部分 | feat | 5.7.6、5.3.3、5.7.3 | T015、T070 | 做：连接状态机、切帧（含 `0x02`）、握手、请求关联、断线后同一 `command_id` 重发；ShellAPI 的 `host.*`、`HostPort`、`Handshake`、`PrivilegedAction`/`PrivilegedResult`；帧级 TS mock 宿主与浏览器 mock 的 HostPort；HostPort 合同测试套件。不做：订阅、游标与同步规则（v1.3.9 起归 T087）；视图（T072） | 新增 UNIT-hc-conn、UNIT-hostport-contract-mock | L | 否 | T.lib |
| T087 | host-client I-b：订阅与同步 | feat | 5.7.6、5.3.3 | T071 | 做：`sync.ts` 与 `HostClient.subscribe`：订阅与游标（含 `data_epoch`）、快照分页与重置、连续性与三种计数、断线重连后的重新订阅；同步规则与 Rust 的 Mirror 一致；事件逐个 `safeParse`。不做：视图（T072） | 新增 UNIT-hc-sync | M | 否 | T.lib |
| T072 | host-client II：视图 reducer 与交叉验证 | feat | 5.7.6、5.9.1（差分测试） | T087 | 做：TS 的两个视图 reducer（窗口、历史插入、`late_by_ref`）与按条目订阅的版本号；与 Rust 视图用 fixtures 交叉验证（接入 `xtask ci protocol`）；差分测试接入 `xtask ci nightly` | 新增 UNIT-views-parity、UNIT-views-differential | M | 否 | T.lib、P |
| T073 | cupper-desktop-native | feat | 5.1.3、5.7.2、5.8.1 | T020、T039 | 做：napi-rs 扩展：经 `cupper-sys::spawn` 拉起宿主并写启动载荷、连接并完整校验宿主签名后返回 fd、每次读取的令牌比对、`dev_key` 证明与 `host_proof` 校验。用例里由加载扩展的 Node 测试进程拉起 T030 的网关夹具并自己出示 `dev_key`。不做：Electron 侧逻辑 | 新增 UNIT-native（对 ad-hoc 签名的网关夹具跑通拉起、校验、证明） | M | 否 | D.nat |
| T074 | 桌面主进程 I：应用骨架、构建与加固基线 | feat | 5.7.2、5.7.8、5.7.9、5.10.6 | T070 | 做：`apps/desktop`（Electron 用 44.x 的最新补丁版本，2026-10-19 时是 44.9.0，开工时复核）、Vite 构建三个入口、`app://cupper` 与 CSP、路径规范化、webPreferences、导航与新窗口拦截、权限处理器、开关白名单、BrowserWindow 的参数（默认 1280 × 820、最小 480 × 600、`hiddenInset`、交通灯位置，设计 5.7.4）、单实例锁、userData、构建种类常量、dev 与 e2e 的打包配置、prefs、main.log、菜单骨架。不做：宿主连接、自用构建配置（T160） | 新增 UNIT-main-hardening；`pnpm build:e2e` 产物可启动 | L | 否 | D.main |
| T075 | 桌面主进程 II：拉起宿主与 control 连接 | feat | 5.7.1、5.7.2、5.5.1、5.9.9 | T005、T071、T073、T074 | 做：主进程加载原生扩展并用 `buildInfo()` 核对 flavor；dev、e2e 构建的打包配置（`cupper_native.node` 放 asar 外，`CupperHost.app` 放进 `Contents/Helpers/`）；主进程的 `net.Socket` `HostPort`；`hostLauncher`（载荷与 `HostKey` 只留内存、被杀后原样重传、500 ms、退出码 3–6、更新空窗不拉起的开关）；`hostConnection`；`controlClient`；`CUPPER_E2E_DIR`（读 `harness_key`、`test_config.json`）。不做：退出确认与重启宿主（v1.3.17 起归 T007） | 新增 UNIT-launcher（拉起部分）；用 e2e 宿主产物真实拉起并握手的集成用例 | L | 否 | D.main |
| T076 | 桌面主进程 III：windowBridge 与 preload | feat | 5.7.1、5.7.3、5.7.8（命令白名单） | T075 | 做：每窗口 `windowBridge`（数据连接绑定文档实例、代发 initialize、入方向字节块批量、出方向解析与白名单与重新序列化、`sendBlob`、8 MB 流控、重连顺序、按窗口断连的钩子）、preload 的 ShellAPI 实现；用 TS mock 宿主按判定负载做一次预测量。不做：真实输入与特权（T077） | 新增 UNIT-bridge-whitelist、UNIT-bridge-flow、UNIT-bridge-lifecycle；UNIT-hostport-contract-bridge（与 mock 用同一套合同） | L | 否 | D.main |
| T077 | 桌面主进程 IV：真实输入与 Q26 | feat | 5.7.8（真实输入、请求面板的落点）、5.7.2、Q26 | T076 | 做：`inputGuard`（9 条规则、可注入时钟；v1.4：数字键 1–9 进白名单并写 `digit` 证据，↑ ↓ ← → 作为导航键：不触发第 3 条，但清掉尚未用掉的输入，v1.5）与接线（`before-input-event`、鼠标、焦点、`focusedFrame`）、`windowBridge` 的 `#send` 里写入证据、已放行 `command_id` 表（入方向跟住帧边界以认出宿主的响应）、获得焦点的时间改用同一时钟、给 T134 的"消耗一次真实输入"接口；在 Electron 上复测 Q26。不做：特权操作与原生确认框（T134，v1.3.26） | 新增 UNIT-input-guard（含数字键；导航键不触发第 3 条，但清掉尚未用掉的输入）；MAN-keyboard（Enter、Esc、数字键、输入法，按当前 Electron 大版本记录） | M | 是：MAN-keyboard 需要作者用实体键盘确认 | D.main |
| T134 | 桌面主进程 V：特权操作与原生确认框 | feat | 5.7.8（原生确认框）、5.7.3（`PrivilegedAction`）、5.5（添加项目与信任）、5.8.4（提权确认框） | T077 | 做：`privileged` 框架（要求真实输入、Esc 不能触发、一次一个、逐次加长的冷却）、七种 action 各自经 control 连接取内容与发命令（`details` 键按 5.3.11 的 T031 裁定）、原生确认框（默认按钮取消或拒绝、agent 文本逐字显示并转义不可见字符；提权确认框醒目标出"申请方不是本 App 自带的命令行工具"）、`add_project` 流程（含 `digest_mismatch` 后重新确认）、文案、接上 preload 的 `requestPrivileged` | UNIT-privileged（v1.3.26 由 T077 移来） | L | 否 | D.main |
| T135 | 原生确认框补项目路径与"自带 CLI"提示 | feat | 5.7.8（原生确认框）、5.8.4、5.2.6 | T133、T134 | 做：`project/trust_info` 的结果加项目路径、`policy/describe` 对 `session/create` 的 `details` 加项目路径（协议改动，重新生成）；信任项目、新建会话的确认框显示路径；提权确认框按 `VerifiedRequester.bundled_cli` 醒目标出"申请方不是本 App 自带的命令行工具"（T134 评审：被攻破的渲染进程可以请求信任另一个项目，确认框里必须看得出是哪个项目） | 新增 UNIT-privileged-paths | S | 否 | D.main |
| T078 | 测量闸门：主进程转发 | test | 5.7.1（测量闸门）、5.9.6 | T047、T076、T080 | 做：按判定负载（索引流加 4 条会话流、5 MB blob、5,000 事件重同步）产生负载，数字经 T003 复核不变，命令列表的大帧已由 T055 去重、不计入；消费端是用 T080 store 的真实渲染进程（到达即应用、随即确认）；测主进程事件循环延迟 p99 与流重置，可见和遮挡各一次，另出 6 条流的压力报告；负载页面和钩子放测试专用目录，不碰 T077 的文件 | 判定报告（p99 < 5 ms 且无流重置；记下机型泛称、系统与 Electron 版本、负载参数，附 T076 的预测量）；新增 PERF-bridge-gate | M | 知情：在作者机器上弹窗口运行约 20 分钟 | D.main、H.core |
| T079 | （条件）utilityProcess 宿主桥加委托票据（K2 已达标，不触发） | feat | Q33、5.7.1、5.8.1 | T078 | 不触发：K2 已达标（T078，2026-10-26：判定负载下主进程事件循环延迟 p99 1.54–1.65 ms，没有流重置）。原触发条件：K2 不达标。前提：编排者按注里的安全要求修订 5.7.1、5.8.1 与 ADR-03，交安全评审和用户确认。做：协议加 `auth/delegate` 与 `auth: ticket`、网关的票据认证、主进程取票据交给 utilityProcess、由它持有数据连接；出方向白名单和 `input` 证据仍由主进程写入 | 重测 PERF-bridge-gate 达标；新增 IT-ticket-auth（重放、过期、跨窗口兑换、非 helper 兑换、伪造 `input`） | L | 是：ADR-03 修订需要用户确认 | D.main、P、H.gw |
| T080 | ui-core I：状态层 | feat | 5.7.6 | T072 | 做：`packages/ui-core` 的状态层：流 store（到达即应用、确认、按条目订阅、每帧一次 `versions.flush()`）、订阅策略（索引加 LRU 3、缓存未命中）、zustand 界面状态（接管 T084 的路由与布局 store、丢弃过期的 prefs 回传）；TanStack Query 的客户端、按事件失效与一个示例查询；host-client 的 `notify` 与校验模式（生产构建只校验非 delta 事件）。不做：外框与页面（T084）；`security/policies.ts`、ESLint 规则（T136，v1.3.28） | 新增 UNIT-ui-store、UNIT-ui-query | M | 否 | T.ui |
| T136 | ui-core I-b：安全规则 | feat | 5.7.8（Trusted Types、样式与代码规则） | T084 | 做：`security/policies.ts`（只有 `cupper-worker` 一个策略，禁止 `default`）；ESLint 安全规则、`ui-core` 的 import 限制、文案规则（每条有会触发的负面样例），规则落地时已合并的界面代码要全部通过 | UNIT-ui-lint-rules（v1.3.28 由 T080 移来） | S | 否 | T.ui |
| T137 | ui-core III-b：会话页警告框 | feat | 5.7.4、5.7.5（`<SessionBanners>`）、5.2.6 | T080、T081 | 做：会话页上方的"未信任""配置待确认"警告框（数据来自会话流 `session.configured` 的 `confirmation_required` 与项目的信任状态），"配置待确认"的确认走 `requestPrivileged({kind: 'confirm_config'})`，复用 T081 的 Toaster 与特权操作反馈；另修 T081 评审的两处：提权横幅不显示申请方自述的名字（改为通用文案）、"未信任"标签右对齐 | 新增 UI-session-banners、UNIT-ui-session-banners | S | 否 | T.ui |
| T138 | 审计落盘与正式格式 | feat | 5.8.6、5.2.13 | T037 | 做：审计接收端接到写线程，写 `audit` 表（保留 90 天，清理接进 Maintenance）并同时写 host.log；全部审计事件映射成 5.8.6 的事件名和记录内容（含 T088 的 `interaction.responded`、T044 的 `config.*`、T038 的 `elevation.*`）；`conn.accepted` 补对端可执行文件路径、签名 identifier、Team ID；补上还没有产生者的 `config.confirmed` 与 `project.trust.*`（信任、变为 stale、扫描失败）。不做：`host.*`、`git.unsafe_repo_config`、`privileged.executed` 的产生者（T163，v1.3.32） | 新增 UNIT-audit-format、IT-audit-retention | M | 否 | H.core |
| T163 | 审计产生者补全 | feat | 5.8.6、5.2.13、5.2.10 | T059、T138 | 做：`host.*`（启动、退出及原因、进入待升级、处于弱认证模式）在 `Host::start`、有序退出与 T059 的自检处发出；`git.unsafe_repo_config`（宿主拒绝执行的 git 调用：命令类别、配置来源位于工作区内的键）在仓库档拒绝处发出（`ScanContext` 等路径接审计发送端）；`privileged.executed`（方法、操作摘要、principal、连接）在网关受理 privileged scope 的调用处发出；各自的正式格式映射 | 新增 UNIT-audit-producers | S | 否 | H.core |
| T164 | 输入框的长文本 | feat | 5.7.4（输入框）、5.3.4（blob） | T029、T086 | 做：`HostClient` 的 blob 上传（算 sha-256、发 `0x02` 分片、调 `blob/put`；T029 已提供的部分照用）；输入框里超过帧预算的文本经 blob 上传、以 `text_blob` 发送 | UNIT-composer-long-text（v1.3.33 由 T086 移来） | S | 否 | T.ui |
| T165 | ui-core V-b：拒绝并附消息、请求记录行与多请求 | feat | 5.7.4（请求面板）、5.7.8（RP-12） | T083 | 做：RP-12"拒绝并附一条消息"（自由输入行；拒绝成功后才发跟进消息，带 `reply_to`；`already_resolved`、`expired` 时文字留在输入框并提示"已在别处处理"；M1a 一律排队；消息流里标明附属于哪次拒绝）；共用的行类型注册表实例与消息流里的请求记录行（"已批准""已询问 n 个问题""未回答"）；多请求的"1 / 3" | 新增 UNIT-request-followup、UI-request-records | S | 否 | T.ui |
| T166 | ui-core IV-b：消息流 II：消息行与 Markdown | feat | 5.7.4（消息流）、5.7.8（Markdown 与不可信内容）、5.7.10 | T082 | 做：助手正文（streamdown 配置、关闭 rehype-raw 后白名单清洗、只放行 http/https 链接并经 `openExternal`、不放行任何图片前缀、远程图片显示为链接、Markdown 排版参数）、ANSI 只映射到固定的 class；工具单行摘要（图标、过去时文案、运行中闪光、活动组汇总与展开、命令输出块）；思考（"正在思考""已思考 {时长}"）；提示与错误的警告框；登记进 T082 的行注册表实例 | UNIT-md-injection、UI-stream-markdown、UI-stream-tools（v1.3.35 由 T082 移来） | L | 否 | T.ui |
| **T167** | e2e 辅助函数 | test | 5.9.4（环境）、5.7.8（测试）、5.9.9 | T090 | 做：`__cupperTest`（`mount` 的可选 `onClient`，只在 e2e 构建里传入，发布构建经 Vite `define` 去掉）、CLI 的 `clock-advance <ms>`（只在 test-harness 构建里有）、按窗口断连、事件屏障、`kill -9`、CLI 提权、外发采样（只给采样器，`nettop` 能否作验收由 T092 定）、按键（经 `sendInputEvent`）、请求面板（等 `data-ready`、数字键、Tab 激活），各自有自检用例 | 各辅助的自检（写进 notes，不登记编号） | M | 否 | D.main、C |
| T168 | 请求面板与用户气泡的全文 | feat | 5.7.4（请求面板、用户消息）、5.3.4（blob）、5.3.6（`content_truncated`） | T164、T165 | 做：host-client 的 `getBlob`（按 `blob/get` 结果的 `chunks` 收集 `0x02` 分片，与 `putBlob` 对称）；请求面板里标了 `content_truncated` 的内容（命令、路径、详情）展开时下载全文，经 `escapeInvisible` 显示，全文显示出来之后才放开允许类选项（安全 #6）；用户气泡里的长文本块按需下载并显示全文 | 新增 UNIT-blob-fulltext | S | 否 | T.ui |
| T081 | ui-core III：侧边栏、横幅与 toast | feat | 5.7.4（侧边栏、窄窗口、toast）、5.7.5、5.7.10、5.12.2（界面） | T080、T084、T118、T128 | 做：按设计 5.7.4 的 Codex 样式实现侧边栏：头部（产品名、宿主状态点）、"新会话"一行、项目分组（"未信任"、悬停时的"+"和菜单、展开显示）、会话行（30 高；状态的转圈、蓝点、"等待批准""需要用户输入"标签、错误图标）、宽度拖动（240–520，存 prefs）、窗口窄于 768 时的浮层；提权横幅、添加项目、重连状态、Toaster（顶部居中、最多 3 条）、特权操作各返回值的反馈。不做：新建会话页（T085）；会话行和"⋯"菜单里的动作（T153）；会话页上方的"未信任""配置待确认"警告框（T137，v1.3.29） | 新增 UI-sidebar（各状态与 `pending_kind` 的两种标签、两种主题、窄窗口浮层）、UI-banners（含 toast 的位置）；新增 UNIT-ui-sidebar | M | 否 | T.ui |
| T082 | ui-core IV：消息流 I：行列表与锚点 | feat | 5.7.4（消息流）、5.7.6（长会话） | T080、T084、T118、T128 | 做：把会话视图拍平成行；共用的行类型注册表实例（`rows/`，T165、T166 照用）；行列表（按行虚拟化、加载更早的历史与视口锚点、贴底与回到底部按钮，host-client 补 `history/page` 的辅助）；带状态的回合标题（"已处理""你在 … 后停止了""已中断""失败"，不折叠）、用户气泡（最大 70%、折叠与"显示更多"、悬停"复制"）、未知事件的占位；接进会话页。不做：消息行与 Markdown（T166，v1.3.35）；请求记录行（T165）；高亮、计划、恢复指引、折叠（T143、T146）；改动卡片（T132） | 新增 UNIT-stream-anchor、UNIT-stream-rows | M | 否 | T.ui |
| T083 | ui-core V：请求面板与请求记录行 | feat | 5.7.4（请求面板）、5.7.5、5.7.8（请求面板的落点） | T080、T084、T118、T128 | 做：请求面板（在 T084 的输入框位置插槽里替换 T086 的输入框，保留草稿和附件；三类请求与未知类型的占位；编号选项，"效果未知"、持久选项、"拒绝将结束本回合"的标注；自由输入行与"拒绝并附一条消息"（RP-12：拒绝成功后才发跟进消息，带 `reply_to`；`already_resolved`、`expired` 时文字留在输入框并提示"已在别处处理"；遵守"跟进消息默认排队"和插话能力，M1a 没有 Steer，一律排队；消息流里标明附属于哪次拒绝）；"跳过""提交""关闭"到回答的映射；5.7.8 的 RP-1 至 RP-9（v1.5）：待命期、点击、焦点（有草稿或刚打过字时不自动获得焦点，打字键撤销键盘可操作状态，第一下 ⌘Enter 不提交，"请再按一次"只用于冷却期）、初始选中、编号等于 `options` 的序号且不重新排序、数字键与方向键、效果未知与特权选项（经 `requestPrivileged`）；不可见字符转义、"已截断"、"请再按一次"；多个请求时的"1 / 3"；别处处理后收起并提示；`data-ready` 等 DOM 标记）；消息流里的请求记录行（"已批准""已询问 n 个问题""未回答"）。不做：输入框本身（T086）；RP-12"拒绝并附一条消息"、请求记录行与共用的行注册表实例、多请求的"1 / 3"（T165，v1.3.34） | 新增 UNIT-request-panel（待命期、焦点规则、初始选中、动作到回答的映射、打字键撤销、第一下 ⌘Enter、编号与序号）、UI-request-panel（三类请求与单个请求的各状态、两种主题） | L | 否 | T.ui |
| T084 | ui-core II：token、三栏外框与页面骨架 | feat | 5.7.4、5.7.5、5.7.7（主题）、5.7.10 | T071 | 做：`packages/ui-core` 包骨架；设计 token 直接按设计 5.7.10（亮色经截图核对；暗色先用推算值，T106 核对后由 T152 修正）；三栏外框（侧边栏；主区；右侧侧边面板与 46 高的标签条，宽度拖动与键盘调整，宽度经 ShellAPI 的 prefs 存取；窗口窄于 768 时侧边栏变浮层，主区放不下时侧边面板自动收起）、Providers 与状态路由（不引入路由库）、会话页和新建会话页的骨架与插槽（输入框位置的插槽供 T086 和 T083 使用）、渲染进程挂载。不做：截图设施（T118）；行类型注册表与基础组件（T128） | 新增 UNIT-ui-shell-resize（拖动与键盘调整、窄窗口浮层、侧边面板自动收起与恢复）；桌面 App 启动后显示外框 | L | 否 | T.ui |
| T085 | ui-core VI：新建会话页（M1a） | feat | 5.7.4（新建会话页） | T081、T086 | 做：新建会话页（设计 5.7.4：大标题与项目选择器、输入框锚在视口高度的 42% 处、输入框下方的动作条：agent 选择（M1a 只有 Claude）、工作区（M1a 只有本地））；复用 T086 的输入框（`mode="new"`） | 新增 UI-new-session | S | 否 | T.ui |
| T086 | ui-core VII：输入框与排队消息（M1a） | feat | 5.7.4（输入框、排队消息）、5.7.7、5.7.10 | T080、T084、T118、T128 | 做：输入框（设计 5.7.4 的外形与底栏、发送按钮三态、附件条、Esc 的处理顺序与"两次 Esc 停止"；运行中发送：M1a 没有 Steer，一律排队；输入法；队列暂停时发送的确认；底栏左右两组插槽和弹出层挂载点）；排队消息的预览、暂停与"继续"；`data-send-state` 等 DOM 标记。不做：插话、排队消息的编辑（T140、T149）；请求面板（T083）；超过帧预算的长文本（T164，v1.3.33） | UNIT-composer-ime；新增 UNIT-composer-esc（两次 Esc 与 Esc 的处理顺序）、UI-composer（发送按钮三态、附件条、排队消息） | M | 否 | T.ui |
| **T090** | e2e 基础设施 | test | 5.9.4（环境）、5.9.9 | T007、T019、T029、T046、T077、T134、T081 | 做：Playwright `_electron` 夹具（e2e 构建、每用例临时根目录、临时仓库、假 agent、CLI 以 `--harness-key-fd` 接入）；原生确认框的替换与记录；`tools/e2e` 包与 `pnpm test:e2e`；其余辅助函数拆给 T167（v1.3.36）；`@smoke` 标签与 PR、每晚套件的对应；Playwright workers 固定为 2；`xtask ci e2e`（e2e 的 App 和 `CupperHost.app` 由当前提交构建，摘要记下产物哈希） | E2E-single-instance、E2E-quit-confirm | M | 否 | D.main、C |
| **T091** | NFR-1 验收套件 | test | 5.9.4（NFR-1） | T082、T166、T083、T165、T086、T089、T090、T167 | 做：严格按 5.9.4 写五个用例，含 CLI 提权走原生确认、"可以操作"后两端同时回答、三种断开、两次带屏障的 `kill -9`；只新增用例文件 | E2E-NFR1-1、E2E-NFR1-2、E2E-NFR1-3、E2E-NFR1-4、E2E-NFR1-5 | M | 否 | D.main、H.cli |
| **T092** | 安全 e2e I：窗口内 | test | 5.9.4（安全） | T083、T086、T090、T167 | 做：e2e 构建上窗口内的安全用例；假 agent 加可自定义权限选项的剧本；`__cupperTest` 在 e2e 分支加 `command`；`cupper-cli` 的 `exit_code()` 单元测试；连接层与外发拆给 T176（v1.3.44）；只新增用例文件 | E2E-SEC-csp、E2E-SEC-real-input（含数字键证据）、E2E-SEC-panel-arming（打字中或有草稿时不自动获得焦点、打字键撤销、第一下 ⌘Enter 不提交、"请再按一次"只在冷却期、待命期、点击、连续请求、弹出菜单遮挡）、E2E-SEC-panel-numbering（特权和效果未知的选项占编号；按效果未知选项的编号无效，按特权选项的编号走原生确认；`digit` 不符被拒）、E2E-SEC-privileged、E2E-SEC-double-initialize（window 连接上的第二次 `initialize` 在主进程被拦下） | M | 否 | D.main |
| T176 | 安全 e2e II：连接层与外发 | test | 5.9.4（安全）、Q27 | T090、T167 | 做：Node 的原始协议客户端与假宿主脚本；验证 `nettop` 采样整个 App 进程树的可行性（Q27），不可行就换方法并上报；评估网关上传缓冲的"每连接未决上传数"上限（T029），在 1.2 的上限内就地修；只新增用例文件（v1.3.44 由 T092 拆出） | E2E-SEC-fake-host、E2E-SEC-egress、E2E-SEC-no-key-client（没有密钥的客户端不能以 desktop_ui 接入，最多得到只读的 cli 身份；出示 `auth: dev_key` 但证明错误或缺失时得到 `unauthenticated` 并被断开，不降级成只读）、E2E-SEC-cli-fake-host（假宿主占住套接字时 CLI 拒绝连接） | S | 否 | D.main、H.gw |
| **T093** | 交互与项目 e2e | test | 5.9.4、5.12.4 | T083、T165、T085、T090、T167、T137 | 做：请求面板的键盘与点击（Enter、Esc、数字键、方向键，"跳过""关闭"的映射，"拒绝并附一条消息"）、提问面板、持久选项的原生确认、添加项目与信任、新建 Claude 会话；只新增用例文件 | E2E-approve-enter-esc、E2E-question-panel、E2E-persistent-option-native、E2E-project-add-trust、E2E-new-session-agent-claude；新增 E2E-reject-with-message（拒绝成功后才发送；CLI 先批准时文字留在输入框并提示"已在别处处理"；M1a 走排队） | M | 否 | D.main、T.ui |
| T095 | Claude 选项对照表与档位表 | feat | 5.6.4、5.6.5、5.3.6、Q7 | T053 | 做：按工具区分 `allow-with-updates` 的选项对照表与前缀风险（Q7：判断不出按持久）、模式到档位的映射表、"取值都在表里"的检查，换下 T053 的按 kind 兜底并重新生成受影响的金样例（s04、s04b、s05 等）。不做：Codex（T110） | GOLD-A-option-map-claude、UNIT-option-map-claude（v1.3.14 由 T053 移来） | M | 否 | H.drv |
| T096 | 项目信任 findings 解析 | feat | 5.2.6（项目信任：findings） | T035 | 做：从扫描范围里的文件解析 hooks、`env`、`apiKeyHelper`、`statusLine`、MCP 服务器、skills、agents、commands 和 `.codex/` 的配置项与 hooks；解析不了的记一条 `unparsed`（`FindingKind` 新增取值）；工作区外的目标逐项列出。不做：确认框（桌面任务） | 新增 UNIT-trust-findings | M | 否 | H.idx |
| T097 | Git 服务 I-b：仓库档的规则与指纹 | feat | 5.2.10（仓库档：每次调用前读配置、仓库可执行配置指纹） | T022 | 做：纯函数：`git config --list --show-origin --includes -z` 输出的解析、配置来源检查（工作区内与其他 agent 可写的位置，git 目录除外、include 到工作区照样拒绝）、覆盖参数的计算（无条件覆盖、可执行类键置空、git-lfs 标准取值例外、子段带 `=` 的键拒绝）、仓库布局与可执行配置指纹。不做：执行（T098） | 新增 UNIT-git-repo-rules；UNIT-git-fingerprint（v1.3.16 由 T060 移来） | M | 否 | H.git |
| T098 | Git 服务 I-c：仓库档的执行 | feat | 5.2.10（仓库档） | T060、T097 | 做：`RepoTier::run` 把 T060 的 `GitCmd` 与 T097 的规则接起来：调用前读配置并检查、覆盖、执行、不重试（被置空的 `required=true` 过滤器导致失败才判 `unsafe_repo_config`）、调用后比对指纹（只读命令丢结果）、`GitError` 与 notice 信号 | IT-git-repo-tier-malicious（v1.3.16 由 T060 移来） | S | 否 | H.git |
| T094 | 登录 shell 环境与版本检测 | feat | 5.6.6（登录 shell、版本检查）、5.2.10（git 版本检测） | T020、T022 | 做：带 `Clock` 超时的拉起辅助、登录 shell 取环境（标记截取、解析、退回常见路径与语义码）、`--version` 与四种版本分类、git 版本（暂定最低 2.39）与 git-lfs 检测（`/usr/bin/git` 是 xcode-select 占位程序时不运行它）。不做：可信 PATH 与 CLI 解析（T054） | UNIT-version-classify（v1.3.13 由 T054 移来）；新增 UNIT-login-shell | M | 否 | H.drv |
| **T099** | M1a 退出验收 | chore | 5.12.2（退出标准）；1.8 | T006、T016、T036、T061、T062、T063、T066、T067、T068、T069、T091、T092、T093、T117、T129、T136、T138、T163、T164、T168、T175、T176、T177、T186、T189、T190、T196、T197、T198、T199、T200、T201、T202、T203、T204、T205、T206、T207、T208、T209、T211、T212、T213、T214、T215、T216、T217、T218 | 做：在退出候选的同一个提交上：`xtask ci e2e --suite nfr1` 连跑 20 次，再跑 5 次降速变体，`xtask ci pr` 与 `xtask ci nightly` 各通过一次；核对 UNIT-unsupported-set、M1a 的待完成登记为空（按入库的逐编号结果清单复核）、契约已冻结；写记录（含本机替代不了的项：IT-sys-peer-macos15、IT-sys-peer-macos26 和 CI 负载下的稳定性已由 runner 覆盖，记下是哪次运行；其余缺口）。不稳定用例的修复另开 fix 任务 | 运行记录（结构化摘要）存档；缺口经用户确认；M1a 同步会纪要 | M | 知情：运行期间不操作机器；是：确认缺口、参加同步会 | C |
| T100 | 索引 II：状态计算、已读、在场与通知意图 | feat | 5.2.9 | T034 | 做：会话状态计算（含 v1.4 的 `pending_kind`）与 100 ms 合并的纯核心、`IndexNotes` 扩充与会话 actor 的接线（会话创建、回合开始与结束、标题、分支、归档、最近活动）、`session/mark_read`、只采信 desktop_ui 的在场、`notification.intent`、`agents` 的接口（T009 的 `AgentStatus`）。不做：系统通知；通知意图的进程级用例（T062） | UNIT-index-status（含 `pending_kind`）；新增 UNIT-index-intent（直接向 IndexActor 输入状态变化）（v1.3.19 由 T034 移来） | M | 否 | H.idx |

**注**

- **T001**：`xtask ci` 的摘要是 JSON，字段固定（1.8）；写入前检查字段白名单，并检查值里有没有路径、用户名这类内容，有就拒绝写入。原始日志写 `.private/ci-logs/`。工具链版本按 5.1.4"开工时按当天复核"。SP-4a 的 `frame.rs` 改由 T010 迁移。
- **T002**：机制见 1.6。初始登记按本计划第 5 节填写里程碑和产出任务；之后每个任务只追加自己的一段。
- **T003**：报告是以下任务的输入：T050（Q9 决定扩展请求走 SDK 还是分接层）、T055 和 T057（Q8）、T038（SP-4b #7 影响血缘信号）、T074（Electron 版本）、T078（负载数字）。代码放 `spikes/T003-tech-validation/`。约束见 1.10。可以与 T001 同时开始。v1.3：已完成，K1 通过；结论已写进设计 v1.6 和 T038、T050、T055、T057、T063、T066、T074、T078。
- **T005**：5.9.4 要求 e2e 构建"打包方式与发布构建相同"，需要组装 `CupperHost.app`；5.12.2 没有列它（P-8）。CLI 晚于宿主编译，才能把宿主的 cdhash 编进去（5.8.1）；CLI 与宿主是两个独立的 Mach-O，不存在 UI 与宿主之间那种互相依赖。
- **T011、T017（L）**：事件目录原为一个任务（T011）。开工前的模块估算约 2,150 行，超出上限，按守则第 8 条停下汇报后拆成两个依次进行的任务（2026-10-19）：T011 是事件基础、领域类型与索引流（约 1,055 行），T017 是会话流、条目、ToolCall 与交互请求（约 1,100 行）。拆分计划见 `docs/tasks/T011-protocol-events/notes.md`。
- **T012、T013**：T012 依赖 T017（用到交互请求的类型），T013 依赖 T011，彼此可以并行；按文件分开（例如 `methods/core.rs` 和 `methods/ext.rs`）。
- **T016**：排在测量闸门之后（P-1）。K2 不达标时等 T079 合并后再做。v1.3.54：K2 已达标，T016 不再等 T079。
- **T021**：`PROC_PIDUNIQIDENTIFIERINFO` 的字段名凭评审者记忆，以实测为准；不可行时报告，T030 退回"pid 加进程启动时间"（5.8.1）。
- **T022**：静止屏障的参与者登记在这里，屏障本身（`test/clock_advance`）在 T047。
- **T025**：T160 之前只改 `0001`；测试注入一组迁移脚本，覆盖"两脚本之间崩溃不重跑"（P-4，测试 #19）。
- **T026（L）**：流状态、检查点、回合快照共用"追加三步"和"回合快照写入后不可变"两条不变式，PROP-stream-replay 必须同时覆盖三者。shuttle 要求同步原语经 `cfg(shuttle)` 门面，写法在 brief 里写明（测试 #20）。
- **T030（L）**：握手、固定令牌和四种认证是一条不可分的安全路径，只合并一半会在 main 上留下可以绕过的连接入口。"只接受拉起宿主的进程"只限 `dev_key`，`harness` 认证不受影响；启动时 ppid 为 1 的退出码按 5.2.13 用 1（其他错误）。用到 `dev_key` 的用例由测试进程拉起只运行网关的夹具进程、再由同一个测试进程出示密钥（安全确认）；这个夹具在 test-harness 下编译，T033、T073 复用。"孤立"状态放在 T037。
- **T033（L）**：replay、snapshot 与断开清理共用连接和订阅状态。只验收合并时就能跑的网关层用例；迁移 SP-4a 端到端测试和数据代次的进程级用例移到 T062（测试 #2）。
- **T034（L）**：索引流的唯一写者同时承载项目、状态、在场和通知意图，状态计算依赖全部输入；`project/add` 用 T098 的仓库档取 git common dir。通知意图的进程级用例在 T062（测试 #3）。
- **T037（L）**：启动顺序、残留清理、空闲退出和有序退出共用子进程登记与退出路径，IT-lifecycle 需要它们同时存在。用例用"启动前直接写库"的夹具造数据，不需要会话和适配器（测试 #3）。"孤立"状态的进程级用例（回合进行中父进程退出）在 T062。
- **T034、T063、T068**：都跑真实宿主进程，补上依赖 T037（测试确认 #3）。
- **T048（L）**：TurnMachine 和 QueueCore 由同一组性质测试驱动（出队取决于回合结束），驱动接口类型（T040）是它们的输入。v1.3.3 起，T040 只做驱动接口和 `QueueCore`。
- **T043（L）**：一个邮箱、一个动作执行器承担创建、发送、中断和回合结束，拆开后 main 上的会话走不完一个回合。驱动用实现 `driver::api` 的进程内替身测试；索引通知经 T033 定义的接口。
- **T044（L）**：四类处理都是"驱动事件或外部变化 → 暂停、中断或写提示"，共用暂停与恢复逻辑和 IT-orch-gating 的夹具。v1.3.19 起信任门控拆给 T109，复用 T044 的发送闸门。
- **T045**：自用构建的 CLI 校验宿主用的 cdhash 由 T005 在编译期写入；开发构建的弱校验在输出里标"宿主未经签名校验"（5.8.1）。
- **T046**：IT-cli-commands 要 `new`、`send`、`approve`，前置补上了 T037、T043、T044（测试 #3）。
- **T047（L）**：并入原 T067（测试 #18），性能测量和测试接口共用 `test/seed`；IT-recording-export 需要真实适配器进程产生的原始帧，所以依赖 T055（测试 #3）。
- **T051（L）**：persona 决定每个剧本命令发出的帧形态，分开后剧本命令的测试无法断言真实形态。
- **T052**：SP-1 的录制只进 A 层（5.9.2）。本机敏感词清单由用户在 `.private/` 里维护（第 6 节），扫描器只读它，清单本身和命中的内容都不进仓库和汇报。
- **T053（L）**：提取层、对照表和 A 层金样例互为验收；金样例文件是生成物，不计行数。Q7 按"按工具区分，判断不出按持久"实现；是否向上游反馈由用户决定（第 6 节）。
- **T055（L）**：拉起、路由、退出广播与重启作用于同一个适配器实例的生命周期。用例直接驱动 `AgentRuntime`，不经会话 actor。
- **T056（L）**：下载、校验、打包、原子提交是一个整体，5 种故障用例要覆盖全过程。外发请求只访问 `registry.npmjs.org`，UA 不含用户信息。
- **T061（L）**：各种 index 形态、过滤器和恶意配置的断言共用同一套临时仓库夹具和 GIT_DIR 生成逻辑。
- **T062（L）**：SP-4a 的端到端测试 1–7 共用一套"多客户端加 `kill -9`"的夹具，数据代次的用例复用同一套重启夹具，分开会重复搭夹具。
- **T062、T063、T068、T069**：原 T062、T063 按主题拆成四个，依赖一满足就派发（测试 #10）。缺陷按 1.2 的上限就地修，超出的另开 fix 任务；与同波的 T064、T065 同在 H.orch，brief 写明各自的文件。
- **T066**：通过条件（K12，测试 #16）：剧本结果允许"不确定"，但第一批 GOLD-B-claude 至少覆盖普通回合、审批、取消三个剧本；每个剧本最多重试 3 次，整套最多重跑 2 次。仍然不行时，由用户决定 M1a 是否先退出、真实 B 层是否挪到 M1b 开头（届时 T066 改为 M1b 第 1 波的任务，T099 不再依赖它）。
- **T069（L）**：故障点夹具、M1a 的故障点和高负载 `kill -9` 共用"注入崩溃 → 重启 → 完整性检查"的同一套框架（测试 #15）。
- **T070、T071**：原 T070 拆开（桌面 #1）：T070 只做与协议无关的部分，第 1 波就能做，T074 只依赖它；`HostPort`、`Handshake`、`PrivilegedAction` 这些用到协议类型的成员挪进 T071。
- **T071（L）**：连接状态机、切帧和续传共用一个连接对象；ShellAPI 的协议部分、mock 宿主和 HostPort 合同测试都围绕同一个 `HostPort` 语义（桌面 #11）。
- **T074（L）**：加固基线必须与应用骨架同时出现，否则 main 上会有一个未加固的 Electron 应用。Electron 版本按 T003 的复核：44.x 的最新补丁版本（2026-10-19 时是 44.9.0），开工时再复核一次。
- **T073**：前置由 T023 改为 T030，用例对 T030 的网关夹具跑通，由加载扩展的 Node 测试进程拉起夹具并自己出示 `dev_key`；真实宿主的端到端连接在 T090 起的 e2e 里覆盖。
- **T007**（v1.3.17 由 T075 拆出）：退化模式下"重启宿主"向 `host.lock` 里的 pid 发 SIGTERM，发之前先核对它是本构建的宿主（安全 #9）。
- **T076（L）**：生命周期、转发和流控作用于同一条连接，UNIT-bridge-flow 要三者一起。预测量结果附进 T078 的报告。
- **T077、T134**：真实输入规则和特权操作共用输入证据的记录与消耗，`requestPrivileged` 本身也要求真实输入。v1.3.26 起拆成两个任务：T077 做真实输入并提供"消耗一次真实输入"的接口，T134 在它之上做特权操作与原生确认框，所以串行。
- **T078**：判定以作者机器为准（5.9.6）；Electron 大版本升级时随 MAN-keyboard 一起复测（测试 #21）。
- **T079（L）**：触发时 5.8.1 的修订至少写清：票据一次性、几秒内过期、只能兑换 window 角色并绑定到某一个窗口；兑换方必须是本 App 的 helper（按签名要求校验），父进程是持票的 UI 主进程；票据不经 argv 或环境变量；control 连接一断开全部作废；出方向白名单和 `input` 证据仍由主进程写入，utilityProcess 不能自己填（`interaction/respond` 这类方法仍经主进程转发，或由主进程按 `command_id` 下发一次性证据，二选一写进修订）。修订稿交安全评审（安全 #7、桌面 #7）。
- **T080、T084**：原 T080 拆成两个（桌面 #3）：T080 状态层与安全规则；T084 外框与截图基础，只依赖 T071，与 T080 并行。
- **T084（L）**：token、外框、页面骨架是全部界面任务的共同前提。v1.3.22 起截图设施拆给 T118（截图基线需要一个渲染出来的外框，所以排在 T084 之后；附带的开源字体（例如 Inter、Noto Sans SC）连同许可证文本一起入库），行类型注册表和基础组件拆给 T128；两者都只依赖 T084，可以并行。
- **T082、T083（L）**：各自围绕一个组件和它的滚动或键盘规则：T082 是消息列表；T083 是请求面板，它的待命期、焦点、按键和回答映射是一条安全路径（设计 5.7.8 的 RP-1 至 RP-9），拆开后中间状态会让按键落到错误的地方。输入框和排队消息在 v1.1 拆到 T086。
- **T083、T086**：两者都依赖 T084 的输入框位置插槽，可以并行；请求面板替换输入框时保留草稿和附件，接口由 T084 的插槽约定。
- **T085**：新建会话页复用 T086 的输入框，所以排在 T086 之后（桌面 #2）。
- **T090**：辅助函数一次给齐，T091–T093 只新增用例文件（桌面 #13）。workers 固定为 2：每个用例启动一个 App 实例，作者机器上更多并行会让焦点和冷却类用例不稳定；以后有远端时按 runner 的核数重新定，并在 CI 上重跑一轮 20 次。
- **T099**：规模按 M 估（测试 #9）。记录是结构化摘要（1.8），另列缺口，交用户确认。

### 2.2 M1b：桌面 MVP

| 编号 | 名称 | 类型 | 设计依据 | 前置 | 做什么 / 不做什么 | 验收（用例编号） | 规模 | 用户参与 | 区域 |
|---|---|---|---|---|---|---|---|---|---|
| T101 | SP-10 通知身份（Q2） | spike | 5.13 Q2、5.2.9 | —（可提前） | 做：在 `Contents/Helpers` 里的 helper bundle 申请通知授权、弹通知、点击回调并按 bundle id 激活主 App，确认系统设置里的名称和图标。不做：TCC 归属与 disclaim（M2） | MAN-notification-spike；判定报告 | S | 是：会弹系统授权框，需要用户在场 | SP |
| T102 | 技术验证：Q8（Codex）、SP-4b #7（Codex）与 Q31 | spike | 5.13 Q8、Q31、5.9.5 | —（可提前） | 做：用 SP-1 的 TS 客户端跑 Codex 并发剧本；观察 codex-acp 拉起命令时的进程树；核对 `agentMessage.phase` 是否经 `_meta` 透出；初查 Codex 权限模式的取值（Q25）。约束同 T003，权限模式用 `read-only` 或 `workspace-write`；只在临时仓库里运行，不读写 `auth.json`；运行前用户自己备份 `~/.codex/config.toml` 和 `hooks.json`（仓库外，0600）（P-14） | 报告：Q8 逐轮数据、SP-4b #7、Q31 结论；运行前后哈希覆盖 `~/.codex/config.toml`、`~/.codex/hooks.json`，列出差异，新增的 `[projects]` 信任项单独列出 | M | 是：真实 Codex CLI，消耗额度；运行前自己备份配置，运行后决定保留还是恢复 | SP |
| T103 | SP-6 渲染压力测试：场景 1–4、7、8 | spike | 5.9.7 | T107、T143 | 做：在 GitHub 的 `macos-15` runner 上按 5.9.7 跑场景 1–4、7、8（含遮挡），只记录（v1.3.86，SP-6 改在 runner 上），出带数据和 trace 的报告；场景 7 中"从通知跳过去"一项在 T254 合并后由 T155 补测。不做：场景 5、6（T108），场景 9（T104） | SP-6 报告（场景 1–4、7、8） | M | 否 | SP、T.ui |
| T104 | Q29 审查文档可行性（SP-6 场景 9） | spike | 5.7.5（审查文档）、5.9.7、Q29 | T074（可提前） | 做：在 `spikes/` 里用与 `apps/desktop` 相同的协议注册和 CSP 搭双源原型，验证 constructable stylesheet、跨源 iframe 里的 Worker 与模块脚本、桌面确认的 8 点、5,000 行 diff 的冷启动、内存、滚动和违规数（测量在 runner 上，只记录，v1.3.86） | Q29 判定报告 | M | 否 | SP |
| T105 | 技术验证：Q35 本机签名身份 | spike | 5.13 Q35、5.8.1、5.7.9 | T005、T073（可提前） | 做：按注里的六项验证两种本机签名身份：私钥隔离（通过条件）、负面矩阵、两种身份下的签名事实、证书到期与更换、Team ID 和证书摘要的去向、签名后运行与重连与 CLI 提权 | Q35 判定报告（两种来源分别给结论）；仓库里不出现证书摘要、Team ID 和证书名 | M | 是：在专用钥匙串里建证书或登录 Xcode，设置钥匙串密码，需要用户在场 | SP |
| T106 | 复刻核对：暗色与未核实项 | docs | 5.7.10、5.13 Q36–Q40；F2 | —（可提前） | 做：由子 agent 执行。按 F2 只读查看本机 App 包（不启动 App，不读用户数据目录，解包只放临时目录、结束时删除，不把任何代码或资源复制进仓库），并对照作者补截的截图（主仓库 `.private/references/`，只读，P-20）：逐项核对 5.7.10 的暗色取值（含输入框底色，Q37）、左栏 340 是否含导航栏（Q36）、会话行尾的时间与 diff 统计（Q38）、↑ 恢复（Q39）和 Q40 的各项，以及 Codex 的数字键是否"选中即提交"（Q41）；写成核对报告和"设计需要更正的取值"清单，由编排者更新设计 5.7.10 与 5.13。截图不复制进 worktree、不入库 | 核对报告（Q36–Q41 逐项结论，每项注明来源：本机包、截图或推测）经编排者审阅 | S | 是：补截暗色主界面等截图（第 6 节） | Doc |
| T107 | Electron 大版本跟进 | build | 5.10.6；桌面 #14 | T099 | 做：升级到官方支持的最新大版本（满两周），跑全量 `xtask ci pr`、`xtask ci nightly`、`xtask ci e2e`；排在 SP-6 之前，保证 SP-6 测的就是要交付的版本 | MAN-keyboard（新的 Electron 大版本）；全量作业通过 | S | 是：MAN-keyboard 需要作者用实体键盘确认 | D.main |
| T108 | SP-6 场景 5、6：浸泡与输入法 | spike | 5.9.7（场景 5、6） | T103 | 做：在 runner 上浸泡约 5 小时（托管 runner 单个作业最长 6 小时；每 5 分钟一个带工具调用的回合，对照内存增长上限，只记录；v1.3.86）；流式输出期间用拼音输入（场景 6，作者在自己的机器上手动做）。2026-11-23：场景 5 完成；场景 6（MAN-ime）取消，体验类人工验收不再作为闸门 | 浸泡报告；MAN-ime | S | 是：场景 6 需要作者用拼音输入（约 15 分钟） | SP、T.ui |
| T109 | 会话 actor II-b：信任门控 | feat | 5.2.6（项目信任） | T034、T044 | 做：Attach、每次发 prompt 之前（写 `turn.started` 之前，扫描期间消息留在队列）、每个回合结束三个时机重扫信任（git 根目录经仓库档、可写根目录取全部未删除项目的路径、扫描放阻塞线程池）；未信任时 `settingSources: ["user"]` 与 `project_config: ignored`；变为 `stale` 时经 `IndexNotes` 交给 IndexActor 改 `projects` 表、暂停本会话的队列并写 notice；"不加载项目配置继续"只做宿主内部入口（协议方法由 M1b 做确认界面的任务加）；复用 T044 的发送闸门 | 新增 IT-orch-trust-gating（进程内） | M | 否 | H.orch |
| T115 | 运行时安装器 II：按锁文件下载与本机打包 | feat | 5.2.12、ADR-08、ADR-11 | T056 | 做：HTTP 客户端（reqwest 加 rustls，加密实现用 `ring`，根证书用系统的，以 `cargo deny` 通过为准）、解析锁文件与注入的 registry、下载与 SRI、解包的路径检查、不运行包脚本、User-Agent 为 `cupper-runtime-installer/<版本>`、遵守登录 shell 的 `HTTPS_PROXY`、网络错误按 `Clock` 退避重试 3 次、用随包 Node 打包 claude-agent-acp（环境只有 `PATH`）并核对产物哈希 | 新增 IT-runtime-download（网络失败重试、SRI 不符、越界的 tarball、打包产物不符、经本地 registry 的完整安装，全部离线） | M | 否 | H.rt |
| T116 | 录制导出 | feat | 5.9.3、5.9.9 | T047 | 做：`diag/recording_export`（test-harness、dev-auth 构建）从 `raw.db` 导出录制格式 v1（`Header::to_line`、`Frame::to_line`，`ts` 换算成段内相对时间），导出未脱敏的录制，由调用方入库前跑 `tools/sanitize`；适配器的 `stderr` 逐行、实例启动与退出的 `note` 写进原始帧（结构化脱敏） | 新增 IT-recording-export（v1.3.21 由 T047 移来；真实宿主加假 agent，导出后格式库能读回，经 `tools/sanitize` 和扫描） | M | 否 | H.core |
| T117 | 宿主性能测量与趋势 | test | 5.9.6 | T047 | 做：迁移 SP-4a 的 `measure.rs`（原 T067）成三个 PERF 用例、`xtask ci perf` 作业（nightly）、历史数值序列 `testdata/perf/history.jsonl`（每行日期、版本、指标、p50/p95/max、样本数，不含机器名和路径），按历史中位数的 1.5 倍判定 | PERF-host-cold-start、PERF-index-snapshot、PERF-host-memory（v1.3.21 由 T047 移来） | M | 否 | H.core |
| T118 | ui-core II-b：截图回归设施 | test | 5.9.1（截图回归）、5.1.6（`ui` 作业）、5.7.8（主文档的 CSP） | T084 | 做：Playwright（Chromium）+ 浏览器版 ShellAPI + TS mock 宿主的截图页；渲染因素固定（随夹具附带开源字体及许可证文本，中文字体做子集；固定视口、缩放、语言、时区、虚拟时钟，关闭动画，隐藏光标）；基线由专用脚本生成，元数据记下 macOS 与 Chromium（Electron）版本：Chromium 严格比对，macOS 只比对大版本，小版本变化只提示（v1.3.69 起 macOS 不同一律只提示，T197），出现像素差异才重新生成；`pnpm test:ui`、`xtask ci ui`（机器级锁），按改动路径接进 `xtask ci pr`；发布 CSP 下的违规计数（CSP 取主进程的同一份定义） | `xtask ci ui` 通过；UI-shell、UI-shell-narrow（窗口窄于 768、侧边面板自动收起）、UI-csp-zero（v1.3.22 由 T084 移来）；新增 UNIT-ui-baseline-meta | M | 否 | T.ui |
| T128 | ui-core II-c：基础组件与行类型注册表 | feat | 5.7.5、5.7.10 | T084 | 做：行类型注册表（类型 → 组件，未知类型显示占位）；基础组件（工具栏按钮、菜单、tooltip、开关、警告框），样式按 ui-spec 第 4 节，只引用 token | 新增 UNIT-ui-components、UNIT-ui-row-registry | M | 否 | T.ui |
| T129 | 运行时安装器 III：接进宿主启动 | feat | 5.2.12、5.2.13、ADR-08 | T059、T115 | 做：`Host::start` 在宿主的自检（T059）之后构造 `Installer`（`runtime::plans(manifest::embedded())`、`BundleDir::of_this_host()`、`runtime_dir(data_dir)`、运行中适配器所用的版本、`test_config.runtime.registry_url` 或 `npm::REGISTRY`、登录 shell 的 `HTTPS_PROXY`、`durations`），在后台 `run`，状态写进索引流的 `agents`；`Failed(BundleChanged)` 时转入待升级；下载响应加大小上限（T115 评审） | 新增 IT-runtime-startup（进程级：宿主启动后经本地 registry 装好，`agents` 的运行时状态到 `ready`；包内文件被改时转入待升级） | S | 否 | H.core |
| T110 | Codex 提取层、选项对照表与 A 层金样例 | feat | 5.6.3–5.6.5、5.3.6、Q25、Q31 | T053、T102（可提前） | 做：Codex 提取层（`threadStatus`、`_meta.codex.error`、文本形式的错误、读取类命令、Q31）、选项对照表、配置项与档位（未知取值按 full_access） | GOLD-A-codex-s02、s04、s04b、s05、s06、s07、s10x（及其余 Codex 录制）、GOLD-A-tool-fields-codex、GOLD-A-option-map-codex、UNIT-option-map-codex | L | 否 | H.drv |
| T111 | Codex 接入：发现、运行时与回收 | feat | 5.6.6–5.6.8、5.2.6、5.2.12 | T099、T110 | 做：codex-acp 从包内复制、`CODEX_PATH` 解析（Q19 Codex 布局、K15）、`CODEX_HOME` 校验、未信任项目返回 `project_untrusted`、`RunState` 接入自发回合、回收策略、`agents/restart` | UNIT-cli-resolver-codex、IT-K20-reclaim；新增 IT-codex-untrusted | L | 否 | H.drv、H.rt |
| T112 | Codex 回合语义集成测试 | test | 5.6.9（K2–K4、K7、K12、K17） | T111、T226 | 做：codex 形态假 agent 的进程级用例；缺陷按 1.2 的上限就地修 | IT-K2-reject-ends-turn、IT-K3-late-output、IT-K4-cancel-pending-approval、IT-K7-restartable、IT-K12-plan-confirm-idle、IT-K17-text-error | M | 否 | H.orch、H.drv |
| T113 | Codex 兼容矩阵与 B 层补录 | test | 5.9.5、5.9.3 | T112、T274、T275 | 做：用真实 Codex 跑兼容套件（Q8 复核、Q25、Q34、未信任项目拒绝启动），用宿主重录取消场景补 K3 的 B 层金样例，已验证范围写进清单；录制和报告入库前过本机敏感词清单，由编排者逐份审阅（作者抽查改为可选，2026-11-23）。2026-11-23 开工前估算：兼容套件只支持 Claude，代码部分拆成 T274（套件支持 Codex）和 T275（sanitize 与 rec-shape-diff）；本任务只留真实运行、录制和金样例入库、MAN 证据和只记录的核对项。Codex 用作者配置里的默认模型、推理档位 low；`~/.codex` 不取摘要，作者备份后用 `cmp` 比对 | MAN-compat-codex、COMPAT-untrusted-project-codex、GOLD-B-codex-s07 | M | 是：真实 Codex CLI，消耗额度（作者 2026-11-23 同意由子 agent 跑）；运行前作者用一条命令备份配置（P-14） | H.fake |
| T274 | 兼容套件支持 Codex | test | 5.9.5 | T112 | 做：`cargo xtask compat` 加 `--agent`，`--out` 认相对路径；运行器让 agent 贯穿建会话、等运行时、杀 CLI、报告头和自我约束，真跑一次 T203 改过的拉起方式（用假 agent）；约 16 个剧本各加 Codex 版（Q8、Q25、Q34、未信任项目拒绝启动、Codex 版 close-running、点名工具的 prompt、能触发思考的题）；`gold_b.rs` 按录制头选 agent，加 Codex 的取消场景；单元测试。只用假 agent，不用额度。由 T113 拆出（2026-11-23） | 不新增编号（为 T113 的 COMPAT-untrusted-project-codex、GOLD-B-codex-s07 做准备） | M | 否 | H.fake |
| T275 | sanitize：Claude 的 MCP 名与绝对路径；rec-shape-diff 过滤 | fix | 5.9.3 | — | 做：`tools/sanitize` 对 Claude 的 MCP 服务器名改成先取名字再全局替换（与 T204 对 Codex 的做法一致，覆盖 "Some MCP servers are still connecting" 一类文本）；`words`、`scan` 不再把绝对路径拼到工作目录后面；`rec-shape-diff` 过滤 `toolResponse` 下随工具不同的键；测试。由 T113 拆出（2026-11-23）。绝对路径一项 T204 已经做完（2921fcbe），本任务未改 | 不新增编号 | S | 否 | H.fake |
| T114 | codex-drift 检查 | ci | 5.1.6（codex-drift）、ADR-08 | T004（可提前） | 做：由 SP-2 的脚本迁移 `tools/codex-drift`，作为 `xtask ci nightly` 的一步，在发现新 codex 版本时比对 app-server 方法 | 新增 UNIT-codex-drift | S | 否 | C |
| T119 | （条件）Q8 后备（Codex） | feat | 5.13 Q8、ADR-09 | T111 | 触发：K6 不通过。做：对 Codex 启用 T057 的串行闸门（T057 未做时在这里实现） | IT-q8-fallback-codex | M | 否 | H.drv |
| **T120** | Git 服务 III：diff 的四种范围 | feat | 5.2.10（diff 与 hunk）、5.3.4 | T099 | 做：快照档拆成打开与拍快照两步、四种范围的 `git/diff`（`diff_token`、`caveats`、`index_unmerged`、`stat`、`filter_unsupported`）、路由。不做：写操作；`DiffCache`、`git/file_diff` 与 hunk 切分（T221，缓存要等有读它的方法才进 main）；`git/status`、`git/branches`、`cupper diff`（T222）（v1.3.86 开工后越过硬停止线拆出） | IT-git-diff-scopes | L | 否 | H.git |
| **T221** | Git 服务 IIIb：DiffCache、file_diff 与 hunk 切分 | feat | 5.2.10（diff 与 hunk）、5.3.4 | T120 | 做：四种范围共用 `diff_token` 的 `DiffCache`（存 tree 对和文件列表，不存补丁）、`git/file_diff` 的三种操作单位（`hunk`、`mode`、`whole_file`；新增、删除、二进制、符号链接、子模块、LFS 指针）、按内容寻址的 `hunk_id`、大 hunk 转 blob；单个文件的补丁按 `DiffCache` 里的 tree 对重新生成 | 新增 IT-git-file-diff | M | 否 | H.git |
| T222 | Git 服务 IIIc：status、branches 与 cupper diff | feat | 5.2.10（git/status）、5.3.4、5.2.14 | T120 | 做：`git/status`（HEAD、进行中的操作、文件状态）、`git/branches`、`cupper diff` | 新增 IT-git-status | M | 否 | H.git、H.cli |
| **T121** | Git 服务 IV：暂存、取消暂存与还原 | feat | 5.2.10（hunk 操作、并发）、5.2.5 | T221 | 做：`git/stage`、`git/unstage`、`git/revert` 共用一条写路径：按 `diff_token` 重新生成补丁（从 `hunk_id` 找文件时对整对 tree 跑一次 `diff-tree -p` 再挑单位，缓存不加索引）、按选中的单位拼补丁（纯函数）、用户仓库里 `check-attr filter`、`RepoLock`、`pending_external`（`Ticket::mark_external`）、仓库档 `apply [--cached] [-R]`、`stale_diff`；操作与范围对应：stage 只认 `unstaged`，unstage 只认 `staged`，revert 认 `unstaged` 与回合范围；仓库档写操作后配置变化或被拒时经会话 actor 写 `notice`（Git 服务不是会话流的写者）。不做：SP-5 的 82 个用例（T228）；Q32、LFS 与故障点（T229）（v1.3.86 开工前估算后拆出） | 新增 IT-git-stage | L | 否 | H.git、H.orch |
| T228 | Git 服务 IV-b：SP-5 的 82 个 hunk 用例 | test | 5.2.10（hunk 操作）、5.9.8 | T121 | 做：把 SP-5 的 82 个 hunk 用例（原 T122）改写成 Rust 测试，经 service 执行操作；产品里不适用的几行（libgit2 两列、`-M` 补丁、不带 `--binary`、未跟踪文件）按产品的等价行为改写，对应关系写进 notes | IT-git-hunk | M | 否 | H.git |
| T229 | Git 服务 IV-c：Q32、LFS 与写操作的故障点 | test | 5.2.10（调用约定）、5.9.8、Q32 | T121 | 做：在 T098 的恶意夹具上跑 stage、unstage、revert，确认没有程序被执行（Q32 仓库档写操作逐键确认）；用锁定版本的 git-lfs 实测写操作（没有 git-lfs 时跳过）；在 T069 的夹具上登记 apply 前后的故障点 | IT-NFR9-failpoints-git | S | 否 | H.git |
| T234 | unstaged 视图漏掉同一秒内同大小的改动 | fix | 5.2.10（快照档、racy 检测）、5.9.8 | T229（发现） | 做：用户仓库刚提交或暂存后的同一秒内，把文件改成大小相同的新内容，`git/diff`（`unstaged`）返回空列表，`git/stage` 随之报 `stale_diff`；用户自己的 `git diff` 能看到。T229 在进程级宿主上可确定性复现，进程内的会话夹具复现不了，换 Homebrew 的 git 照样漏。先查清漏点（DiffCache 或 stamp 按 stat 判"没变"、临时 index 的 racy 判定、完整宿主里另外跑的命令如索引刷新），报给编排者再修；修好后去掉 T229 用例里的绕法 | 新增 IT-git-racy-unstaged | S | 否 | H.git |
| T235 | 暂存 LFS 指针时把对象放进用户仓库 | fix | 5.2.10（快照档、仓库档、LFS） | T229（发现） | 做：快照档用 cupper 私有 GIT_DIR 里的 git-lfs 存储，经仓库档暂存（`apply --cached`）LFS 指针后，对象只在 `<数据目录>/git/<仓库>/ws/<工作区>/lfs/objects/`；用户提交前又改了这个文件时，提交里的指针在用户仓库里没有对象（推送报找不到对象），清除快照对象（T127）后这份对象还会丢。暂存前把补丁引用的 LFS 对象放进用户仓库的 LFS 存储（按内容寻址，校验 oid），或给出更好的做法；写进 5.2.10 | 新增 IT-git-lfs-stage-objects | S | 否 | H.git |
| T237 | 仓库档里 git-lfs 执行的程序与联网 | fix | 5.2.10（调用约定第 4 条、LFS）、Q32 | T235（发现：T235 开工时） | 做：宿主的 git-lfs 在仓库档运行时，会执行仓库 git 配置里 `lfs.extension.<名>.clean/smudge` 指定的程序（T235 用锁定的 3.8.0 实测：写在 `.git/config` 里会执行，写在 `.lfsconfig` 里不会；`-c` 置空会让 git-lfs 直接失败）。逐项审查 git-lfs 会执行程序或联网的配置（`lfs.extension.*`、`lfs.customtransfer.*.path`、standalone transfer agent 等），以及 smudge 在本地找不到对象时的下载；定下拒绝（`unsafe_repo_config`）还是按非标准 LFS 处理，写进 5.2.10；快照档用白名单配置，一并确认不受影响；revert 时 smudge 失败现在被报成 `stale_diff`（T235 发现），改为报出真实的原因；补上 T235 的 `git/lfs.rs` 里存储位置（`lfs.storage` 的相对、绝对路径）和 `core.sharedRepository` 各取值的单元用例 | 新增 IT-git-lfs-repo-config、UNIT-git-lfs-store | S | 否 | H.git |
| T239 | 按文件在外部应用中打开 | feat | 5.2.11（`workspace/open`）、UI-0 | T232（发现） | 做：`workspace/open` 附加可选的 `path`（工作区内的相对路径，宿主核对不越出工作区、realpath 后仍在工作区内），按清单里的编辑器打开这个文件；审查面板文件树右键菜单的"在外部应用中打开"改为按文件打开；协议照 ADR-04 只做附加 | 新增 IT-workspace-open-path | S | 否 | H.files、T.ui |
| T123 | Git 服务 V：提交与推送（用户档）与 Q23 | feat | 5.2.10（用户档）、Q23 | T222 | 做：`commit -F -`、`push --set-upstream`、错误映射与脱敏的 stderr 尾部、指纹变化的确认参数；Q23（SSH agent、GPG、凭据助手）的验证与恢复指引 | IT-git-commit-push（本地裸仓库） | M | 可选：用作者的 SSH 和 GPG 配置手动验证 Q23 | H.git |
| T124 | worktree 创建（CP-5） | feat | 5.2.10（worktree）、5.5.2、5.2.13 | T099 | 做：`worktree add`（位置与权限、分支名校验与后缀、lock、1 秒后 refresh、进度、required 过滤器的提示）、`session/create` 的 worktree 分支（`workspace.preparing` 那一批 FULL 落盘作为在途标记；失败时写 `workspace.failed`，第一条消息转成暂停的排队消息）、GT-1 的 `mixed_changes` 只在本地模式下加。崩溃后复用与故障点在 T236（v1.3.87 拆出） | IT-worktree-create | L | 否 | H.git、H.orch |
| T236 | worktree 创建 II：崩溃恢复与故障点 | feat | 5.2.10（worktree）、5.2.13、5.9.8 | T124 | 做：宿主在 `worktree add` 之前或之后崩溃，重启后按"视图停在 Preparing、worktree 是否已登记"重做或复用（分支已在时不带 `-b` 再 add），不重复创建、不留孤儿；在 T069 的夹具上登记 `worktree.adding`、`worktree.added` 两个故障点，按 5.9.8 断言；IT-worktree-create 的崩溃复用一条 | IT-NFR9-failpoints-worktree | M | 否 | H.git、H.orch |
| T125 | worktree 检查 | feat | 5.2.10、ADR-10 | T222、T124、T236 | 做：`worktree/check` 的 7 条规则（修改与暂存、未跟踪、进行中的操作、外来锁、只在 HEAD 上的提交、未推送的提交、已初始化的子模块）和两种只提示的情形（被忽略文件的数量、只因大小写冲突显示为"脏"）；本地会话回 `unsupported`。归档、恢复、重命名与删除项目在 T240（v1.3.87 拆出） | IT-worktree-check-rules | M | 否 | H.git |
| T240 | 会话归档、重命名与删除项目 | feat | 5.2.6、5.2.10、5.5.9 | T125 | 做：`session/archive`（按参数保留或删除 worktree，`remove` 不加 `--force`，只有 `remove_case_only_dirty` 例外，默认保留分支；worktree 已不在的两种情形）、`session/rename`、`session/list_archived`、`project/remove`（会话一律保留 worktree）；已归档会话的写调用回 `unavailable{session_archived}`。恢复在 T241（v1.3.87 拆出） | IT-session-archive | L | 否 | H.git、H.orch、H.idx |
| T241 | 会话恢复 | feat | 5.2.6、5.2.10、PS-3 | T240 | 做：`session/restore`（分支还在就重建 worktree，回 `full`；否则只读，回 `read_only`；`workspace.failed{not_found}` 的会话在锁是 cupper 自己的或没有锁、分支没在别的 worktree 里检出时，先 `unlock` 再 `worktree add --force`，否则只读）；只读会话的写调用回 `unavailable{session_read_only}` | IT-session-restore | S | 否 | H.git、H.orch |
| T126 | 文件搜索、提示内容映射与在外部应用打开 | feat | 5.2.11（文件服务）、5.3.4 | T099 | 做：`files/search`（快照档 `ls-files`、非 git 目录遍历、缓存、模糊匹配、UTF-16 区间）；`image`、`file_ref`、`review_comment`、`text_blob` 映射为 ACP 内容块；`workspace/open` | 新增 IT-files-search、UNIT-prompt-mapping、IT-workspace-open | M | 否 | H.git、H.orch |
| T127 | 存储用量与清除快照对象 | feat | 5.4.5、5.7.4（设置页"存储"）；P-6 | T099 | 前提：写 brief 时编排者按 P-6 补进设计。做：查询各类数据大小（scope read）、清除快照对象（scope privileged，经原生确认），均为附加式方法；清除后旧回合的 diff 返回 `snapshot_missing` | 新增 IT-snapshot-purge | S | 否 | H.git、H.store、P |
| **T130** | 审查面板：主文档部分 | feat | 5.7.5（审查面板）、5.5.8、5.7.8（RP-11） | T121、T126 | 做：在 T084 的侧边面板里按 Codex 样式实现"变更"标签：头部（"查阅来源"范围下拉、增删统计、文件树开关、选项菜单的 M1 项：换行、diff 视图、展开收起全部、刷新）、`git/status` 的 `repo_config_changed` 醒目提示、底部整组操作的药丸（还原全部、暂存全部或取消暂存全部）、还原确认控件（真实输入、500 ms 待命期、不提供"不再询问"；由"还原全部"按钮触发时默认焦点在"确认"，由审查文档触发时不自动获得焦点、同一时间只显示一个，RP-11）、`caveats`、空状态；行内评论的草稿由主文档持有，进入输入框的附件条（GT-2）；为 diff 视图留接口。文件树和文件行的操作在 T232，"Git 操作"菜单与提交弹窗在 T233（v1.3.87 拆出） | 新增 UNIT-review-actions、UI-review-panel（整组操作在三种范围下的状态、空状态） | L | 否 | T.ui |
| T232 | 审查面板 II：文件树 | feat | 5.7.5（审查面板）、5.7.7（⌘⇧E） | T130 | 做：文件树（默认关闭、⌘⇧E、筛选、Git 状态图标、右键菜单）、hunk 与文件操作的图标按钮 | 新增 UI-review-tree（文件树开合） | M | 否 | T.ui |
| T233 | 审查面板 III：Git 操作与提交弹窗 | feat | 5.7.5（审查面板）、5.2.10（用户档）、Q23 | T130、T123 | 做："Git 操作"菜单与提交弹窗（"包含未暂存的更改"即先暂存再提交；提交、提交并推送、推送与 `set_upstream`）；按钮旁注明"将运行仓库的 hooks"，`repo_config_changed` 时确认文案带上指纹提示；`signing_failed` 时给出改用图形版 pinentry 的指引；附复刻度审阅截图 | 新增 UNIT-review-commit、UI-review-commit | M | 否 | T.ui |
| **T131** | 审查文档 I：入口、协议与只读视图 | feat | 5.7.5（审查文档）、5.7.8 | T104、T130 | 前提：K9 通过（已通过）。做：第二个渲染入口与 `app://cupper-review`、独立 CSP、iframe 的 sandbox 与导航限制、@pierre/diffs（`workerFactory`、`shiki-js`）、版本化 MessageChannel 协议（两侧 zod）、无状态的只读视图、`reviewDocumentUrl`、按键转发；主文档一侧替换 T130 的占位视图，接收 `hunk_action`、`draft_comment` 并按令牌校验 `hunk_ids`；浏览器 mock 下审查文档也从第二个源、按生产 CSP 加载；新入口接入许可证门禁第一层（门禁对许可证标识不区分大小写）。hunk 按钮与行内评论在 T238（v1.3.87 拆出） | E2E-SEC-review-iso；新增 UNIT-review-injection | L | 否 | D.main、T.ui |
| **T238** | 审查文档 II：hunk 按钮与行内评论 | feat | 5.7.5（审查文档）、5.7.8（RP-11） | T131 | 做：审查文档里按范围的 hunk 与文件按钮；还原只经主文档的确认控件（RP-11：不自动获得焦点，同一时间只显示一个，已有一个时忽略新的）；行内评论按 Codex 的交互（悬停行号出现"+"，评论框只写草稿，Esc 关闭、⌘Enter 保存，经 `draft_comment` 交给主文档的附件条，已有草稿显示在行上）；剪贴板写入用 e2e 核实（T104 的遗留） | E2E-review-comment（评论作为附件随下一条消息发出，用户消息显示"{n} 条评论"）、E2E-SEC-revert-confirm（审查文档触发的还原确认不自动获得焦点、同一时间只有一个；按钮触发的默认焦点在"确认"） | M | 否 | T.ui |
| T132 | 回合改动卡片与撤销 | feat | 5.7.4（回合改动卡片）、5.3.5（`snapshot.recorded`）、GT-3；F3 | T130、T146 | 做：回合结束且结束快照的 `stat` 有改动时，在最终回答之后显示改动卡片（标题行"{n} 个文件已更改 +a −b"、每个文件一行，文件列表来自 `git/diff` 的 `{turn: id}` 范围；点文件在侧边面板打开"变更"并滚动到该文件）；"撤销"经主文档的确认控件（真实输入、待命期）以该回合范围的 `diff_token` 调用 `git/revert`，补丁应用失败时给出提示和审查面板的入口；快照不完整时注明原因、不提供撤销；卡片显示在回合折叠之外 | 新增 UI-turn-changes、E2E-turn-changes-undo | M | 否 | T.ui |
| T245 | 消息流贴底跟随的修正 | fix | 5.7.4（长会话的两条滚动规则） | T132 | 做：只有用户的操作（wheel、触摸、键盘翻页与方向键、拖滚动条）才能取消贴底，其他来源的 scroll 事件（排版重测时浏览器的滚动锚定调整、内容变矮时 scrollTop 被夹回）只能把列表重新判为贴底；消息流容器 `overflow-anchor: none`，滚动位置由虚拟列表和 `ScrollKeeper` 自己管；贴底时容器尺寸一变，测量完后重新放到底部；去掉 T132 截图用例里为此固定位置的几处（v1.3.88，T132 在 runner 上两次截图停在顶部时发现） | 新增 UNIT-stream-follow；UI-turn-changes 去掉固定位置后在 runner 上连跑通过 | S | 否 | T.ui |
| T256 | 消息流的滚动条、底部间距与发送后回到底部 | fix | 5.7.4（会话区、长会话的两条滚动规则）、5.7.10 | T245 | 做：用户试用自用构建时发现（2026-11-10）：①往上翻之后发消息，列表停在原处；改为发送（含插话、排队）后回到底部并恢复贴底，与 Codex 一致；②滚动条落在内容栏的右边缘、压住行尾的文字，样式是系统默认；改为贴在会话区最右侧、细的悬浮式样，内容栏仍居中；③消息流底部没有留白，最后一行紧贴输入框、被输入框的阴影压住；底部留出与输入框之间的间距（按 Codex 量） | UNIT-stream-follow 补"发送后回到底部"；受影响的截图基线由 ui-baseline 重新生成 | S | 否 | T.ui |
| T139 | （条件）审查面板后备：DiffHunksRenderer | feat | 5.7.5（后备方案） | T104、T130 | 触发：K9 不通过。做：`DiffHunksRenderer` 生成 HAST，在主文档用 React 渲染，自写虚拟滚动和 hunk 交互；hunk 和文件的还原确认沿用 RP-11 对审查文档触发的规则 | E2E-review-comment、E2E-SEC-revert-confirm；新增 UNIT-hast-render | L | 否 | T.ui |
| T140 | Steer：宿主、驱动与 CLI | feat | 5.2.6、5.6.2、5.5.3、NFR-7 | T111 | 做：纯核心的 Steer 判定（能力、回合对得上、处于 `Prompting` 三项前提，5 s 超时，`fallback_reason` 的六个值）、驱动 `Steer`（按 Q9 结论）、能力里的 `steer`、`cupper send --steer`；插话在途时再来的 `steer` 以附加的 `steer_pending` 转为排队；Steer 的能力降级用例。不做：界面（T242，v1.3.88 开工前拆出）、计划与思考的能力降级（T243，同上）、`session/queue_edit`（T149） | PROP-steer-only-prompting、IT-K10-steer-explicit-only、IT-K11-steer-idle-queued、IT-degrade-steering | L | 否 | H.orch、H.drv、H.cli |
| T242 | 插话的界面 | feat | 5.7.4（跟进消息）、5.5.3、RP-12；CP-6 v1.3 | T140、T244 | 做：界面按 CP-6 v1.3：运行中 Enter 默认插话、⌘Enter 排队（"发送快捷键"为 ⌘Enter 时是 ⌘⇧Enter），回退时提示"已转为排队"，偏好"跟进消息默认排队"（默认关，设置项的界面在 T147），Claude 会话第一次插话时提示副作用；"拒绝并附一条消息"的跟进遵守偏好和插话能力（v1.3.88 由 T140 拆出） | E2E-composer-steer-default（默认插话、⌘Enter 排队、偏好对调、回退、"拒绝并附一条消息"走插话路径） | M | 否 | T.ui |
| T243 | 能力降级：计划与思考 | feat | 5.6.5、5.6.7、NFR-7、AG-4 | T141 | 做：假 agent 可以关掉计划和思考（去掉对应的选项和值，也不再发计划、思考块）；宿主按 agent 给出的选项降级：能力里没有对应的选项和值，`set_config` 设它回 `invalid_params`、agent 收不到，回合里没有计划或思考条目；`plan_confirm` 和思考的提取是否跟着选项走，开工前定（v1.3.88 由 T140 拆出） | IT-degrade-plan、IT-degrade-thinking | S | 否 | H.drv |
| T141 | 配置选择 I：宿主的 session/set_config | feat | 5.2.6（配置项）、5.6.5、5.8.2 | T099 | 做：宿主 `session/set_config`：按能力核对选项和取值，权限模式走 5.8.2 的档位规则（`mode_set_by`、`full_access_confirmed_at`、特权审计），经带回复的 `AgentPort::set_config` 请求 agent，先写最新选项再回复命令，未连接时记下、下次 attach 时应用并更新 `config_json`。不做：界面（T231）（v1.3.86 执行中推算会越过 1,000，按宿主与界面拆开） | 新增 IT-set-config-tier | L | 否 | H.orch |
| T231 | 配置选择 II：权限按钮与模型选择器 | feat | 5.7.4（输入框底栏）、5.7.8、5.8.2 | T141 | 做：输入框底栏插槽里的权限按钮（图标加短名，下拉）和"{模型} {强度} ⌄"合一的选择器（设计 5.7.4）；完全访问走 `requestPrivileged`，开启后输入框上方显示"完全访问权限已开启"；`elevated` 提示；T143 留下的 `change_model` 恢复指引入口；附复刻度审阅截图 | E2E-full-access-native（由 T141 移来） | M | 否 | T.ui |
| T142 | 输入框增强 I：@ 文件引用与拖入文件 | feat | 5.7.4（输入框）、5.7.3 | T126 | 做：`@` 模糊搜索的弹出层（Codex 样式，挂在 T086 的挂载点，UTF-16 区间高亮）、拖入文件生成引用（ShellAPI 新增 `pathForFile`，主进程用 `webUtils.getPathForFile`） | E2E-file-ref | M | 否 | T.ui、D.main |
| T143 | 消息流增强 I：代码高亮、计划与恢复指引 | feat | 5.7.4（消息流）、5.7.10、MS-1、MS-4、MS-5；F3 | T099 | 做：Shiki 懒加载与双主题（设计 5.7.10 的代码配色）、计划与待办条目（entries 带状态；Markdown 计划显示为"计划"摘要条）、输入框上方的计划药丸"第 n / m 步"（F3）、错误条目的恢复指引（警告框里的按钮；E2E-error-guidance 和宿主写 `error` 条目在 T226，v1.3.86） | UI-code-highlight；新增 UI-plan（含计划药丸）、UI-error | M | 否 | T.ui |
| T226 | 宿主写 `error` 条目与恢复指引（MS-5） | feat | 5.5.2（失败分支）、5.6.2、5.3（`ErrorItem`）、11（stderr 尾部）；MS-5 | T143 | 做：会话流里写统一的 `error` 条目 `{code, agent_code?, retryable, guidance, raw?}`：attach 返回 `unavailable` 时（CLI 缺失、没登录、运行时安装失败等，5.5.2 失败分支）、回合以 failed 结束时（在 `turn.completed` 之前）、适配器意外退出时（带 stderr 尾部，脱敏截断）；`FailureCode` 到 `Guidance` 的映射表（纯函数，有单元用例）；T112 的 K17 文字错误沿用这条写法。T143 执行中发现宿主从不写 `error` 条目（v1.3.86） | E2E-error-guidance（由 T143 移来）；新增 IT-error-item | M | 否 | H.orch |
| T227 | 网关同步用例的实时 range 又偶发失败 | fix | 5.9.1、1.8 | T199（复发） | 做：`it_gw_sync_reconnect_replays_without_gaps`（`tests/gateway_sync.rs:373`，"no range events live"）在 T222 的 PR 运行里又失败一次（run 41603412092）。T199 已经让窗口由用例推进时钟来结束，仍然失败；查清这次的原因（时钟推进与窗口登记的先后、发送端的批次，或者别的），给出证据，修用例或产品；在 runner 上用 test-repeat 修前、修后各连跑一次 | 不新增编号 | S | 否 | H.gw |
| T230 | upstream_retry 的 notice 在回合内 upsert（K18） | feat | 06 的 5.6.3 与 K18、5.3（`ItemPatch`） | T111 | 做：运行时已把 `UpstreamRetry {attempt, max}` 发给会话，但会话从不写 `notice: upstream_retry`（T112 发现）；按设计在同一回合内 upsert 一条带 attempt、max 的 notice：notice 在回合内保持打开、经 `item.updated` 更新、回合结束时关掉（`ItemPatch.params` 和两边的会话视图早已支持，开工时更正，不改协议） | IT-K18-upstream-retry（由 T112 移来） | S | 否 | H.orch |
| T144 | 新建会话页：两种 agent、工作区与分支 | feat | 5.7.4（新建会话页）、CP-5、AG-3、AG-4 | T111、T124、T141、T152 | 做：新建会话页的动作条（设计 5.7.4）：agent 选择（最左边的下拉，两种 agent 及其可用状态，所选 agent 不可用时禁止发送并在动作条上写明原因）、本地或新建 worktree、起始分支；第一条消息前显示缓存的能力（模型、推理强度、权限、斜杠命令，会话建好后清掉页面上的选择）；工作区失败、LFS、`project_untrusted` 等提示。默认权限（Q44）、启动预选（Q45）和顶栏标题拆到 T266（2026-11-16，开工前估约 890 行） | E2E-new-session-agent-codex、E2E-new-session-before-first-message | M | 否 | T.ui |
| T266 | 默认权限、启动时预选项目与顶栏标题 | feat | 5.7.4（设置页、新建会话页、顶栏）、5.2.11、Q44、Q45 | T144 | 做：宿主设置 `sessions.default_permission.<agent>`；设置页"通用"的默认权限一行（按 agent，含"沿用 CLI 配置"，失效时提示），新建会话页按它预选，完全访问每次新建仍经原生确认（Q44）；App 启动后停在新建会话页，项目预选为上次所在会话的项目，那个项目已不存在时退回列表里的第一个（Q45）；顶栏的会话标题、agent 标识，worktree 会话加分支名。由 T144 拆出（2026-11-16） | 不新增编号（单元测试覆盖） | S | 否 | T.ui |
| T268 | 能力缓存变化时通知界面 | fix | 5.6.7、5.3（索引流） | T144 | 做：宿主每次会话接上 agent 时刷新 `agents/capabilities` 的缓存，但不发事件，界面的缓存查询要等 `agents.updated` 或重连才失效，agent 升级后的新命令、新模型看不到。改为缓存内容变化时发事件（复用 `agents.updated` 或加附加式事件，按 5.3 的协议规则定），界面据此失效；不变时不发 | 不新增编号（宿主集成测试与界面单元测试） | XS | 否 | H、T.ui |
| T145 | 输入框增强 II：图片 | feat | 5.7.4（输入框）、CP-2 | T142 | 做：粘贴、拖入或经"+"添加图片（拖放覆盖层；`HostPort.sendBlob` 与 `blob/put`；类型和大小限制；附件条缩略图；T142 的拖入改为跳过图片）。不做：斜杠命令、↑ 恢复、发送快捷键（T244，v1.3.88 开工前拆出） | E2E-image-paste | M | 否 | T.ui |
| T244 | 输入框增强 III：斜杠命令、↑ 与发送键 | feat | 5.7.4（输入框）、5.7.7、CP-1、CP-3 | T142 | 做：斜杠命令菜单（会话的命令来自能力，新会话页取 `agents/capabilities`；菜单样式按 Codex：标题、搜索、最高 320 或 10 行；与 `@` 列表共用弹出层）、输入框为空时 ↑ 恢复（Q39）、"发送快捷键"偏好（Enter 或 ⌘Enter，排队键随之变为 ⌘⇧Enter；整理 `keys.ts` 便于 T242 加插话）（v1.3.88 由 T145 拆出） | E2E-slash-commands、E2E-send-key-setting | M | 否 | T.ui |
| T146 | 消息流增强 II：回合折叠与晚到输出 | feat | 5.7.4（回合折叠、晚到的输出）、5.3.5 | T143 | 做：按回合折叠与耗时（设计 5.7.4 的文案和样式："用时 {时长}"、箭头动画、下方边线；`final_item_ids`、始终显示在折叠之外的条目，含请求记录行和改动卡片的位置）、`late_tool_output` 的显示与跳转、原条目旁的"最终退出码"、`may_still_run` 提示 | UI-stream-fold；新增 UI-late-output | M | 否 | T.ui |
| T147 | 设置页 II：通用、通知与存储 | feat | 5.7.4（设置页）、UI-2；P-6 | T127、T151、T248 | 做：通用（发送快捷键、跟进消息默认排队及 Claude 插话副作用的说明、防休眠 `host.prevent_idle_sleep`）、通知开关（已有的三个：`notifications.needs_action`、`.turn_completed`、`.error`；授权被拒时按 `host.updated.notification_auth` 提示去系统设置里打开，v1.3.90 由 T150 移来）、存储（大小、清除快照对象）。不做"安装命令行工具"（v1.3.92 开工后拆到 T253）、"默认权限"（宿主没有对应的设置，待定问题 Q44）和桌面特权操作 `settings`（T147 的各行都是 `write` 级设置或界面偏好，没有使用方；随第一个安全设置行一起做，v1.3.92）。不做外观：主题覆盖、半透明侧边栏、语言覆盖、图标颜色各由实现它的 T152、T154、T252 加进外观分页（v1.3.92） | UI-settings-general | M | 否 | T.ui、D.main |
| T253 | 设置页"安装命令行工具" | feat | 5.7.4（设置页）、5.10.1（CLI 的位置）、P-6 | T151、T248 | 做：`PrivilegedAction` 附加 `install_cli`（主进程执行：先检查 App 在"应用程序"文件夹里，不在就说明原因、不装；默认 `~/.local/bin`，按构建种类取链接名；建目录；建符号链接，不经 shell，不覆盖用户自己的文件，已经指向本 App 的 CLI 时算已安装；原生确认框）；设置页加"命令行工具"一页（一行和按钮，复用 `CommandButton`）；退化模式下 CLI 照常按 uid 只读接入，入口不隐藏（v1.3.92 由 T147 拆出） | 新增 UNIT-install-cli（位置检查、链接名、不覆盖、已安装的判定，在临时目录里）、UI-settings-cli（"命令行工具"一页，两种主题） | S | 否 | D.main、T.ui |
| **T148** | 复刻度修正 | feat | UI-6；桌面 #5 | T131、T238、T132、T245、T144、T266、T145、T244、T147、T149、T254、T153、T265、T267、T248 | 做：执行者对照作者给的参考截图（私有）、本机 Codex 的 App 包（F2，只读）、T106 的记录和交接事项，与 cupper 全量比对，先出偏差清单和估算，再按结果修正视觉；规模按结果定，必要时拆成多个任务。2026-11-23 起不再等作者的 MAN-ui6-full（`docs/meetings/2026-11-23-manual-acceptance/`） | 修正后的截图（MAN-ui6-full 改为 na） | M | 否 | T.ui |
| T272 | 复刻度修正 II：消息流与输入框 | feat | UI-6；5.7.4、5.7.10 | T148 的偏差清单 | 做：T148 偏差清单（`docs/tasks/T148-fidelity/notes.md`）里 C、D、I、J 四组建议做的条目：回合摘要行、列表间距、回答下方的复制和时间、两轮之间的时间分隔、单文件改动卡片、活动行字号和颜色、出错卡片默认收起 stderr；空输入框高度、空态发送按钮实色、模型名截断加最大宽；相对时间加空格。C 组写完已 +295，I、J 两组拆成 T276。由 T148 拆出（2026-11-23） | 修正后的截图 | M | 否 | T.ui |
| T276 | 复刻度修正 III：菜单与弹窗、全局 | feat | UI-6；5.7.10 | T148 的偏差清单 | 做：T148 偏差清单 I、J 两组：菜单圆角 20、弹窗圆角 15、提交弹窗换共用 Dialog、从菜单打开的弹窗关闭后焦点回到菜单按钮、分支名转义；统一细滚动条、单选框和复选框的强调色。亮色菜单底色 T272 核实为 #fff，不改。由 T272 拆出（2026-11-23） | 修正后的截图 | S | 否 | T.ui |
| T273 | MAN-S1 至 MAN-S4：真实 agent 走查（子 agent 执行） | test | 5.9.4、`docs/manual/` | T113 | 做：用作者本机已登录的 Claude Code 和 Codex，在临时仓库里按 `docs/manual/man-s1.md` 至 `man-s4.md` 走 S1–S4，证据按 `docs/manual/README.md` 的格式记录（版本、逐项结果），入库前过敏感词扫描、由编排者审阅；发现的问题先报告。作者 2026-11-23 决定改由子 agent 跑（`docs/meetings/2026-11-23-manual-acceptance/`） | MAN-S1、MAN-S2、MAN-S3、MAN-S4 的证据 | M | 是：真实 CLI，消耗额度（作者已同意）；Codex 运行前作者备份配置（P-14） | T.ui、H |
| T149 | 排队消息的编辑与插话 | feat | 5.2.6（排队）、5.3.4（`session/queue_edit`）、5.7.4（排队消息）；CP-6 v1.3、F3 | T140、T242 | 做：宿主 `session/queue_edit` 的 `replace` 和 `steer`（按 `expected_version` 检查；`steer` 回退时放回原位；`remove`、`move` 返回 `unsupported`）；排队消息行的"插话"按钮、菜单（编辑消息、切换"跟进消息默认排队"）、原行展开编辑；队列暂停时发新消息的"发送消息？"弹框（M1 只有"发送"和"取消"）；同步 UNIT-unsupported-set 的允许集合 | 新增 IT-queue-edit（crate 内：版本冲突、改写、插话与回退）、E2E-queue-edit | M | 否 | H.orch、T.ui |
| T150 | 系统通知 I：宿主主线程与通知身份 | feat | 5.2.3、5.2.9（六条规则的第 1、2、6 条）、5.7.2（`hostLauncher`）、5.10.1 | T099、T101 | 前提：K5 通过（T101 有条件通过；第一条验收已在本任务第 0 步补验通过，2026-11-10）。做：cupper-sys 的主线程改跑 NSApplication（accessory，取代裸 CFRunLoop）与 `LSRegisterURL` 及登记查询；`hostLauncher` 拉起前经 `cupper_native` 登记宿主，宿主启动时也检查；`cargo xtask host-bundle` 写宿主的显示名称（图标随定稿的 App 图标在 T250 一起加：通知中心在 helper 第一次连上通知服务时才读取名称和图标，T101 的 results.md；T150 不调用通知接口，v1.3.90）。v1.3.90 开工前估约 1,690，拆成 T150、T250、T251 | 新增 UNIT-host-bundle-identity（四种构建的宿主 Info.plist 名称；图标由 T250 补进这个用例） | M | 否 | H.sys、D.main、C |
| T250 | 系统通知 II：弹出通知 | feat | 5.2.9、5.3（`host.updated`）、5.7.8、AP-3 | T150 | 前提：App 图标已定稿（helper 第一次连上通知服务时系统记下名称和图标，之后不再更新；2026-11-10 定稿，默认配色拿铁，母版 `docs/meetings/2026-11-10-app-icon/icon/cupper-latte.png`，v1.3.91）。做：App 的 icns 由母版生成后入库，在 macOS 15 上看一眼图标的形状和大小，四份 electron-builder 配置和 `cargo xtask host-bundle` 都取它（宿主的 `CFBundleIconFile`，UNIT-host-bundle-identity 补上图标）；cupper-sys 的 UserNotifications（申请与查询授权、弹通知且不注册任何 category 和 action、清掉已送达的通知）；宿主 `notifier`（接 `IndexActor` 的通知意图，内置中英文案，标题用会话标题、正文只用按原因选的内置文案；按已有的三个开关 `notifications.needs_action`、`.turn_completed`、`.error`；`test_config.notifier: record`；授权状态写进 `host.updated.notification_auth`，被拒后不重复申请；有序退出时清掉已送达的通知）；通知上不放"批准"按钮（有意与 Codex 不同，5.7.8）（v1.3.90 由 T150 拆出） | IT-notifier-record、UNIT-notifier-no-actions（系统通知没有任何操作按钮） | M | 否 | H.idx、H.sys |
| T251 | 系统通知 III：点击（宿主） | feat | 5.2.9（点击、第 3 条）、5.2.13、5.3（`ui/navigate`）、AP-3 | T250 | 做：cupper-sys 给通知中心设代理，`userInfo` 带会话 ID 和请求 ID；点击后经 control 连接发 `ui/navigate`，等系统把宿主放到前台之后按路径激活外层 App（宿主路径往上三级、核对 bundle id，签名要求随 T180）；UI 不在时用构建种类的 URL scheme 经 `NSWorkspace.open([URL], withApplicationAt:)` 交一个 URL；系统单独拉起的宿主一律交 URL 后退出（排在读 stdin 载荷之前）；测试构建模拟点击的入口 `test/notification_click`（record 模式下交 URL 和激活只记录）（v1.3.90 由 T150 拆出；v1.3.92 开工后估约 935，桌面导航、`deeplink` 与 E2E 拆到 T254） | 新增 IT-notifier-click | M | 否 | H.sys、H.idx |
| T254 | 系统通知 IV：导航与深链接（桌面） | feat | 5.7.2（`deeplink`）、5.7.8、5.7.9、AP-3 | T251 | 做：桌面主进程把 control 上的 `ui/navigate` 转给渲染进程，`ShellAPI.onNavigate` 只导航、不聚焦请求面板；`deeplink` 模块按构建种类注册 URL scheme，`open-url` 只认 `<scheme>://session/<session_id>[?request=<request_id>]` 并校验 ID，App 还没启动完就收到的 URL 也要处理；用户在自用构建上复核真实的授权框、通知、名称和图标、点击跳转、没有 Finder 对话框、注销时的有序退出（v1.3.92 由 T251 拆出） | E2E-notification-navigate；MAN-notification-product；`deeplink` 的单元测试 | S | 是：MAN-notification-product 复核 | D.main、T.ui |
| T257 | 界面上报在场（client/presence） | fix | 5.2.9（在场、通知意图）、5.7.6 | T254 | 做：ui-core 在窗口焦点变化和当前会话变化时经 `client/presence` 上报是否在前台、正在看哪个会话；宿主只采信 desktop_ui 的在场，前台正在看的会话不弹通知（5.2.9）。T254 的真实复核发现界面从不上报，用户正看着会话时审批和回合完成照样弹通知（v1.3.92 新增） | 新增 E2E-presence-suppresses-notification（record 模式：窗口在前台看着会话时不记通知，切走或看别的会话时记） | S | 否 | T.ui |
| T258 | 通知授权状态的重新查询 | fix | 5.2.9（第 5 条）、5.3（`host.updated`） | T250 | 做：宿主只在启动时查询授权状态，用户在系统设置里打开通知后 `host.updated.notification_auth` 一直停在 denied、设置页"去系统设置打开"的提示一直显示，直到宿主重启；改为在合适的时机重新查询（例如 App 回到前台、设置页打开时），变化时写 `host.updated`；时机和触发方式开工前定。T254 的真实复核发现（v1.3.92 新增） | 新增 IT-notifier-auth-recheck | S | 否 | H.sys、H.idx |
| T262 | 冷启动的尾部：渲染进程分段标记与定位 | perf | 5.9.6（冷启动到可用）、5.9.7（判定与后续）、5.7.1 | T103 | 做：T103 在 runner 上测到冷启动 p95 30–36 s（p50 2–3 s，预算 p95 ≤ 2 s）；慢的几次控制连接 2.4 s 内就绪，多出的几十秒都在窗口这一侧（页面加载、窗口数据连接、索引快照、输入框可用之一）。按 5.9.6 在渲染进程加 `performance.mark`：窗口数据连接就绪、索引快照已应用、`cupper:ready`（输入框可用；"当前会话已渲染"待 Q45）；用 T103 的场景 1 在 runner 上找出卡住的那一步，原因在应用代码就修，要动架构先报编排者；runner 上场景 1 修前修后各一次 | 不新增编号（`cupper:ready` 供 T155 的 PERF 用例使用；runner 上场景 1 的 p95 前后对照） | S | 否 | T.ui、D.main |
| T263 | 向前翻页时锚点位移 | fix | 5.7.4（长会话的两条滚动规则）、5.9.6（向前翻页时的视口稳定） | T103 | 做：T103 的场景 4 在 5,000 条的会话里翻了 60 页，22 页锚点位移 26 px（预算 ≤ 1 px）。推测是 `StreamList.tsx` 只按估算高度复原一次锚点，新行实测后不再校正；查清后修，新行实测完后锚点仍在原位；UNIT-stream-anchor 补"估算高度与实测不同"的用例；runner 上用 T103 的场景 4 复测 | 不新增编号（UNIT-stream-anchor 补用例；runner 上场景 4 没有超过 1 px 的页） | S | 否 | T.ui |
| T252 | App 图标颜色 | feat | 5.7.2（`appIcon`）、5.7.4（设置页"外观"） | T147、T250 | 做：六套配色的图标母版（`docs/meetings/2026-11-10-app-icon/icon/`，默认拿铁）随 App 打包；prefs 加"图标颜色"一项（默认拿铁，取值不在清单里按默认）；主进程 `appIcon` 模块在建窗口之前按 prefs 调 `app.dock.setIcon`，prefs 变化时立即更新，选回默认时恢复包里的图标；设置 → 外观加"图标颜色"一行（六个小图标单选，cupper 特有；外观分区还没有就建，v1.3.92），说明里写明只改变 App 运行时 Dock 里的图标，访达、启动台和系统通知里仍是默认图标；文案走 `@cupper/i18n`。不做：App 没运行时的 Dock 图标（要另写 Dock 插件）、改写 App 包上的图标、通知图标跟随、iOS 的图标切换（M3）。不在 M1b 的退出条件里，有空档时派发（v1.3.91 新增，用户 2026-11-10，`docs/meetings/2026-11-10-app-icon/`） | 新增 UNIT-app-icon-pref（取值校验与回退；启动和变更时各设一次 Dock 图标）、UI-icon-colour（外观页的"图标颜色"一行，两种主题） | S | 否 | D.main、T.ui |
| T151 | 设置页 I：agent 状态 | feat | 5.7.4（设置页）、AG-2、AG-5 | T111、T125、T240、T241、T193 | 做：索引流加 `settings.updated {settings}`、索引视图加可选的 `settings`（附加式，后写覆盖先写，与 `host.updated` 同规则）；`AgentsUpdated.git` 接上 T094 的 git 与 git-lfs 版本检测（v1.3.56 由 T036 移来）；设置页框架（设计 5.7.4 的 Codex 样式：占满主区、左侧导航与"返回应用"、内容区最大 768、设置行与开关的规格；分页做成一张表，T147、T248 往里加）；agent 状态（CLI 路径与版本、已验证范围、登录状态、配置目录校验、运行时、资源占用、重启），错误条目的 `upgrade_cli`、`install_cli`、`restart_agent` 跳到对应的 agent。不做：连接与设备、已归档会话（T248，v1.3.89 开工前拆出） | UI-settings-agents | M | 否 | T.ui |
| T248 | 设置页 I-b：连接与已归档会话 | feat | 5.7.4（设置页）、PS-3 | T151 | 做：连接与设备（本机客户端列表，M3 的设备显示空状态）；已归档会话（`session/list_archived` 键集分页与"加载更多"，`session/restore` 的进行中状态，结果为 `read_only` 时注明）（v1.3.89 由 T151 拆出） | 新增 UI-settings-archived | S | 否 | T.ui |
| T152 | 视觉调整：暗色核对结果、半透明侧边栏与窗口外观 | feat | 5.7.4、5.7.7（主题）、5.7.10、PS-1、UI-3、UI-6 | T103、T106 | 做：按 T106 的核对结果修正暗色取值（编排者先更新设计 5.7.10），完成暗色主题（两个文档共用）、跟随系统与覆盖、Shiki 双主题；设置页外观分区里"主题"（跟随系统、浅色、深色）和"半透明侧边栏"两行（外观分区还没有就建，v1.3.92 由 T147 移来）；半透明侧边栏（`vibrancy: 'menu'`，关闭后和系统"降低透明度"时用不透明的回退色）；窗口外观的细节（顶栏、交通灯与侧边栏头部的对齐）；不改动内部组件；一并更新它影响到的已有截图基线（单独提交）。排在 SP-6 的场景 1–4、7、8 之后；同波里先合并它 | UI-layout、UI-theme；MAN-ui6-shell | M | 是：MAN-ui6-shell 需要作者与本机 Codex 并排比对 | T.ui、D.main |
| T153 | 快捷键与菜单 | feat | 5.7.7（快捷键）、UI-4 | T125、T240、T241、T126、T152 | 做：5.7.7 按 Codex 默认值的快捷键子集与 cupper 的别名（⌘.、⌘⌥T），菜单加速键经 `onCommand`（含 ⌘⌥A 跳到下一个需要处理的会话）；应用菜单按 Codex 分组、文案走 i18n 的 `menu` 命名空间；PERF-ui-switch 补"下一个需要处理的会话"。会话管理界面拆到 T265（2026-11-16，开工前估约 1,010 行） | E2E-next-needs-action、E2E-shortcuts | M | 否 | T.ui、D.main |
| T265 | 会话管理界面：菜单与弹窗 | feat | 5.7.4（侧边栏、顶栏）、5.5.9、PS-4、UI-0 | T125、T240、T241、T126、T152 | 做：`useSessionActions`（重命名、归档、打开）与共用 Dialog；重命名弹窗；归档与 worktree 清理流程；会话行的悬停菜单和右键菜单、项目行菜单（移除项目）；顶栏"⋯"会话菜单和"打开"（只在会话页）；菜单命令 `archive`、`rename`、`open_in_terminal` 的处理。由 T153 拆出；M2 实测超出后再拆出 T267（2026-11-16） | 不新增编号（单元测试；端到端用例在 T267） | M | 否 | T.ui |
| T267 | 会话悬停卡片、"打开"的替身与会话管理的端到端用例 | feat | 5.7.4（侧边栏）、5.9.9 | T265 | 做：会话行的悬停卡片（照 Codex，T106：标题与相对时间、项目与 agent、出错和需要处理的状态行；行尾只出菜单按钮，按 5.7.4 不加单独的固定、归档按钮）；e2e 构建里 `workspace/open` 执行数据目录下的 `opener` 替身；E2E-archive-cleanup、E2E-workspace-open。由 T265 拆出（2026-11-16） | E2E-archive-cleanup、E2E-workspace-open | S | 否 | T.ui、D.main |
| **T154** | 中英文与截图基线 | feat | 5.7.7（本地化）、UI-5 | T148 | 做：补齐中英文文案（含主进程原生确认框）、跟随系统语言与覆盖（设置页外观分区的"语言"一行，外观分区还没有就建，v1.3.92 由 T147 移来）、截图回归加一个英文项目，亮暗两种主题各截 11 个代表页面（2026-12-07 定为方案 B，其余用例保持中文，缺键由"两种语言的键一致"测试兜住）；基线锁定的是 T148、T272、T276 修正后的视觉 | UI-locale | M | 否 | T.ui、D.main |
| T155 | SP-6 场景改写为性能回归 | test | 5.9.7（产出） | T103、T146、T254、T262 | 做：把场景 2、3、4、7、8 改写成 `xtask ci nightly` 的性能测量（只记录，D1），覆盖代码高亮、回合折叠和"从通知跳过去" | 新增 PERF-ui-stream、PERF-ui-long-session、PERF-ui-switch、PERF-ui-occluded | M | 否 | T.ui、C |
| T156 | 防休眠（NFR-13） | feat | 5.2.13（防休眠） | T099 | 做：cupper-sys 的 IOPMAssertion、Supervisor 的引用计数、`host.updated.power_assertion` | 新增 IT-power-assertion | S | 否 | H.sys、H.core |
| T157 | 安全边界说明（用户文档，完整版） | docs | 5.8.7、Q21、Q28、Q34 | T113 | 做：在 T160 的"自用前须知"基础上，按 5.8.7 写完整的用户文档，补上 Codex 部分和 Q28、Q34 的结论，以及自用构建的剩余风险（包内的库被替换后仍会被加载；每次手动替换 App 都要重新确认 TCC 授权；两者的根本解决都是 Q35） | MAN-security-doc | S | 否（建议用户审阅） | Doc |
| T158 | （条件）主进程通知后备 | feat | 5.7.2（notifications）、Q2 | T099、T101 | 触发：K5 不通过。做：主进程在 control 连接上订阅索引流，取 `notification.intent` 弹通知（不放批准按钮），点击只导航；替代 T250、T251 的宿主通知部分；T254 的导航照常 | E2E-notification-navigate；新增 UNIT-main-notifications（含"通知没有任何操作按钮"） | M | 否 | D.main |
| T159 | （条件）SP-6 不达标项的优化 | perf | 5.9.7（判定与后续） | T103 | **已触发**（T103，2026-11-13）：冷启动尾部拆成 T262，翻页锚点拆成 T263；本行剩下流式渲染（runner 上帧时间 p95 280–410 ms、输入延迟 p95 326 ms、输出到屏幕 p95 1.25 s）和切换到不在 LRU 的会话（p95 407 ms）。做：先在 runner 上录 trace 剖析（T220 推测几 MB 不换行的消息被整块反复渲染），按结果优化，必要时再拆 | 对应的 PERF 用例达标 | 待定 | 否 | T.ui |
| T160 | 自用构建 | build | 5.7.9（自用构建）、5.12.3、5.10.1；P-5、P-15 | T099、T225 | 做：`electron-builder.release.yml` 与自用构建配置（5.7.9 自用构建一列：独立身份与数据目录、`dev-auth` 开 `test-harness` 关、fuses 同发布但关闭 `enableCookieEncryption`、ad-hoc 签名并开启 hardened runtime、`disable-library-validation` 同时写进 `entitlements` 和 `entitlementsInherit`）；本机安装与手动更新说明；一页"自用前须知"（含剩余风险，见注） | 新增 IT-selfuse-build（逐个 Mach-O 比对 entitlements 白名单，helper 也在内；`@electron/fuses read` 逐项；无测试钩子；`--build-info`；CLI 内嵌的宿主 cdhash 相符）、E2E-selfuse-coexist（在 T160 产出的那份 App 上运行：与开发构建同时运行互不干扰，全部 helper 都能起来，原生扩展能加载）、E2E-selfuse-replace（手动替换 App 时旧宿主进入待升级） | L | 知情：在作者机器上同时运行两种构建 | D.main、H.xt、Doc |
| T223 | 迁移样例库与已发布脚本的锁定（P-4） | test | 5.4.6；P-4 | T160 | 做：对已发布的迁移脚本固定哈希（从 T160 合并时的 `0001` 起，以后改表结构只能加新脚本）；按版本存放的样例数据库；通用用例：把每个样例库迁到最新，检查 `schema_version`、`integrity_check`、`foreign_key_check`、数据保留，再让宿主在上面启动；改 `migrate.rs` 里"T160 之前原地改"的注释（T160 发现）。用户安装 Cupper Local 之前合并 | 新增 IT-migrations-samples | S | 否 | H.store |
| T161 | release-config 检查 | ci | 5.1.6（release-config）、5.10.7；P-11 | T160 | 做：`xtask ci nightly` 里的发布配置构建（不签名）：fuses 逐项、`ElectronAsarIntegrity`、asar 清单、未知开关即退出、测试钩子标记扫描、`--build-info`、`runtime-pack --verify`；同样扫描自用构建的产物（其 fuses 按 5.7.9 自用构建一列断言，`enableCookieEncryption` 关闭） | E2E-SEC-switches；新增 UNIT-release-config-scan | M | 否 | C、D.main |
| T162 | （条件）本机签名构建 | feat | 5.13 Q35、5.8.1、5.7.9、ADR-05 | T105、T160 | 触发：K7 通过。前提：编排者补设计和 ADR-05（私钥放在哪里、签名要求串、负面矩阵），交用户确认。做：本机构建配置（不进仓库）注入签名要求，宿主、原生扩展、CLI 按它校验，自用构建改走 `codesign` 认证，身份和数据目录沿用 T160 | 新增 MAN-local-signed（UI 被杀后新 UI 接上旧宿主、CLI 只读接入、`weak_auth` 为 false、负面矩阵） | L | 是：需要作者本机的签名身份与钥匙串密码 | H.sys、D.nat、D.main、H.xt |
| T170 | M1b 端到端：S1 与 S2 | test | 5.9.4（M1b 的端到端） | T144、T254 | 做：用假 agent 跑 S1（claude 与 codex 两种 persona 各一个会话，各在一个 worktree，侧边栏状态）、S2（请求面板上的审批和提问、通知意图的记录）。S1 发现界面从不调用 `session/mark_read`，按编排者的决定在本任务里补上（接在在场判断上，1 秒限流，设计 5.2.9） | E2E-S1、E2E-S2 | M | 否 | D.main、T.ui |
| T171 | M1b 端到端：S3 与 S4 | test | 5.9.4（M1b 的端到端） | T131、T238、T149 | 做：用假 agent 跑 S3（审查、行内评论作为附件发出、按 hunk 暂存、提交）、S4（默认插话、⌘Enter 排队、编辑排队消息、两次 Esc 中断）；K9 不通过时 S3 走 T139 的视图 | E2E-S3、E2E-S4 | M | 否 | D.main、T.ui |
| T172 | M1b 端到端：NFR-2、NFR-9 与容量 | test | 5.9.4（NFR-2、NFR-9）、NFR-11 | T111、T121、T124、T236 | 做：断线后同一 `command_id` 重发不重复执行、适配器和 CLI 崩溃后恢复、6 个会话同时运行；核对故障点的子编号全部通过 | E2E-NFR2-retry、E2E-NFR9-adapter-crash、E2E-NFR9-cli-crash、E2E-six-sessions、IT-NFR9-failpoints | M | 否 | D.main |
| T173 | S1–S4 逐步检查表与人工证据格式 | docs | 5.12.3（退出标准 ①）、5.9.10 | T099 | 做：写 MAN-S1 至 MAN-S4 的检查表（步骤、通过条件、CLI 与适配器版本、日期）；定下全部 MAN 项证据的统一格式，与 trace-ids 的核对对齐 | 检查表与证据格式经编排者审阅 | S | 否 | Doc |
| T174 | Q16 保留参数复核 | chore | 5.13 Q16 | T160 | 做：只读、只统计宿主日志里的订阅模式和游标落后量，据此调整窗口和保留参数，补边界性质测试；日志原文不进仓库也不进汇报 | 新增 PROP-retention-boundary | S | 是：作者 2026-11-23 授权读取自用构建的宿主日志，只做统计 | H.store |
| **T179** | M1b 退出验收 | chore | 5.12.3（退出标准） | T105、T108、T114、T154、T155、T156、T157、T161、T170、T171、T172、T173、T174、T228、T229、T232、T233、T234、T235、T237、T243、T246、T256、T257、T258、T259、T260、T263、T264 | 做：作者用自用构建、两种 agent 按检查表走完 S1–S4 并存档；在同一提交上 `xtask ci pr`、`xtask ci nightly` 各通过一次；核对 NFR-2、NFR-9 的用例、UNIT-unsupported-set、M1b 的待完成登记为空（按入库的逐编号结果清单复核）；写记录（含本机替代不了的缺口） | MAN-S1、MAN-S2、MAN-S3、MAN-S4；运行记录存档；缺口经用户确认；M1b 同步会纪要 | S | 是：作者亲自走 S1–S4（真实 CLI，消耗额度），确认缺口 | C |

**注**

- **可以提前的任务**（T101、T102、T104、T105、T110、T114）见 1.7。
- **T101**：只验证 helper 的通知身份；TCC 归属与 disclaim（MAN-tcc）留在 M2 的 SP-10。
- **T102**：作者机器上的 Codex 走自定义网关，常因过载重连（SP-1），结果"不确定"时重跑。隔离的 `CODEX_HOME` 要等 Q30 确认刷新令牌不会轮换之后才考虑（P-14）。
- **T103、T108**：SP-6 拆成两个（桌面 #8）：T103 测场景 1–4、7、8，排在 T107（Electron 跟进）和 T143（代码高亮）之后，结论交给 T152；T108 是浸泡和输入法，不挡 T152。K8 只有部分指标不达标时 T152 照常进行，只有触发 ADR-03 的改变条件时才停下。v1.3.86 起 SP-6 的测量（T103、T104、T108 的浸泡）在 GitHub runner 上跑，只记录，浸泡缩短到约 5 小时；runner 比作者机器慢得多，K8 只看有没有数量级的问题（`docs/meetings/2026-11-03-sp6-runner/`）。
- **T105**：验证项（安全"对两个问题的回答"第 1 题）：
  1. 私钥隔离（通过条件）：签名身份放在只装它的专用钥匙串里，有独立密码、不在默认搜索列表、签完即锁、访问控制每次确认；实测同用户的另一个进程在没有用户输入时用它签名必须失败；
  2. 负面矩阵：同名自签名证书签的程序、ad-hoc 副本、四个 Electron helper、node、开发构建和 e2e 构建、同一身份签但带 `get-task-allow` 或未开 runtime 的程序，都被拒绝；
  3. 两种身份下各自需不需要 `disable-library-validation`，导出完整的 entitlements 和动态状态字；
  4. 证书到期、撤销、更换时宿主的行为与重新编译步骤；
  5. Team ID 和证书摘要在 `--build-info`、审计日志、诊断包、录制里都经过脱敏，本机构建配置在仓库之外；
  6. 签名后能否运行、UI 被杀后新 UI 能否接上旧宿主、CLI 能否只读接入并走完提权。
- **T106**：v1.1 改为复刻核对：R06 的一手规格已经写进设计 v1.4（5.7.4、5.7.10），界面任务不再等它。仍由子 agent 执行（P-20）：brief 写明主仓库里参考图的路径 `.private/references/` 和 F2 的约束，只读不改；产出只有核对报告和需要更正的取值清单。不依赖任何代码，可以提前；只有 T152 依赖它。
- **T107**：保证 SP-6 测的就是要交付的 Electron 版本（桌面 #14）。
- **T110（L）**：同 T053。
- **T111（L）**：发现、运行时复制和回收都作用于 Codex 的 AgentRuntime，IT-K20-reclaim 需要完整路径。
- **T120（L）**：四种范围共用 `diff_token` 与 `DiffCache`。v1.3.86 开工后实现部分就越过硬停止线（估约 935 行，做完约 1,650 行），拆出 T221（`DiffCache`、`git/file_diff` 与 hunk 切分，T121 改为依赖它）和 T222（`git/status`、`git/branches`、`cupper diff`，T123、T125 改为依赖它）。
- **T121（L）**：并入原 T122（测试 #17）：82 个用例本来就是暂存操作的验收，分开后 T121 合并时只剩 IT-git-stage。v1.3.86 开工前估算约 1,060–1,100 行，按 T120、T222 的偏差会到 1,250 以上，拆成 T121（写操作本身，关键路径）、T228（82 个用例）、T229（Q32、LFS、故障点）。
- **T124（L）**：worktree 添加、`session/create` 的 worktree 分支和崩溃恢复是同一个准备流程。v1.3.87 开工前估算约 830 行，拆成 T124（约 630 行）和 T236（崩溃恢复与故障点，约 200 行）；T125、T172 改为依赖 T236。
- **T125（L）**：7 条规则的结论直接决定归档和恢复的行为。
- **T127、T147**：方法名、ShellAPI 成员在写 brief 时由编排者按 P-6 的裁定补进设计。
- **T130（L）**：面板各部分共用同一个 `diff_token` 和选择状态；右侧标签容器在 M1a 的 T084 就有，不再等 T152（桌面 #3）。v1.1：文件树替代文件列表，整组操作的药丸替代暂存栏，评论草稿改进输入框的附件条，规模不变。v1.3.87 开工前估算约 1,710 行，拆成 T130（主体，关键路径，约 1,080 行）、T232（文件树，约 350 行）、T233（Git 操作与提交弹窗，约 450 行，依赖 T123），T130 不再依赖 T123。
- **T132**：F3 定为进 M1 的元素。"撤销"映射到 GT-3 的还原（`git/revert` 加回合范围的 `diff_token`），确认控件与审查面板共用（T130）。
- **T131、T139（L）**：审查文档是一个完整的独立文档加消息协议，后备方案是整体替代，两者只做其一。v1.3.87 K9 通过，T131 开工前估算约 1,320 行，拆成 T131（入口、协议与只读视图）和 T238（hunk 按钮与行内评论）。
- **T140（L）**：原来宿主、驱动、CLI 和界面一起做，理由是宿主侧不能没人用。v1.3.88 开工前把界面拆到 T242：宿主侧由 `cupper send --steer` 用上，不是没人用的代码。IT-K11 用 codex 形态，所以排在 T111 之后。
- **T141（L）**：`session/set_config` 的宿主侧与选择器同时出现才有使用方。
- **T143、T146**：同在消息流里，T146 排在 T143 之后。
- **T149**：F3 把排队消息的编辑和插话提前到 M1（PRD v1.3 的 CP-6、CP-8）。`session/queue_edit` 在 v1 的类型里本来就有，设计 v1.4 定义了 `ops` 的形状，在 T016 冻结之前进入契约，属于附加；`remove`、`move` 仍属于 CP-8（P1）。
- **T148**：规模按执行者的比对结果定，偏差多时拆成多个任务。
- **T150、T250、T251**：原为一个 L，理由是通知身份、点击回调和激活是 SP-10 验证过的同一条路径。v1.3.90 开工前估约 1,690，按"每一块合并时都有人用"拆成三块：主线程与身份（主线程改跑 NSApplication 本身就被用上）、弹出通知、点击与导航；端到端的验证落在最后的 T251（E2E-notification-navigate、MAN-notification-product）。K5 不通过时由 T158 替代 T250、T251 的宿主通知部分。
- **T152**：v1.1 起 token 的取值已在设计 5.7.10，T152 只按 T106 的核对结果修正暗色、加半透明侧边栏、对齐窗口外观，不改内部组件（M）。截图基线的合并顺序见 1.5。T106 不再挡住其他界面任务后，T152 落在 B3，与 T130、T145、T149、T151 同波；在它之前合并的 T140–T143、T146、T150 的基线由 T152 一并更新。
- **T154**：放在 T148 之后，两种语言的截图基线锁定修正后的视觉。
- **T157**：安全说明分两步：T160 附"自用前须知"，T157 在 M1b 末尾写完整版（P-15）。
- **T160（L）**：自用构建的配置、签名和它的校验要一起合并，否则 main 上会有一个没经校验、却每天在真实项目上使用的构建。"自用前须知"的内容：退化认证意味着什么（沙箱外的同用户进程只要能杀掉宿主、再以注入的方式重新启动 App，就能接管）；不要因为 agent 的操作给 Cupper 授予辅助功能或自动化权限；开启 agent 自带的沙箱；Codex 的工作区模式不开网络访问；在 cupper 里提交会运行仓库的 hooks（安全 #3）；剩余风险：开了 `disable-library-validation`，同用户进程替换包内的库并 ad-hoc 重签后仍会被加载，每次手动替换 App 都要重新确认 TCC 授权（文件夹访问、通知），两者的根本解决都是 Q35（桌面确认）。关闭 `enableCookieEncryption` 是编排者裁定：界面不使用 cookie（`connect-src 'none'`），而 ad-hoc 签名下每次替换 App 都会触发钥匙串提示；已写进 5.7.9 自用构建一列的 Fuses 格。T160 之后每次改表结构都要附样例数据库和迁移用例（P-4）。
- **T162（L）**：签名要求要同时改宿主、原生扩展、CLI 和构建脚本，缺任何一端都连不上。派发前补的设计必须写清私钥放在哪里、签名要求串怎么写、负面矩阵包括哪些（安全 #6）。
- **T170、T171**：K5 不通过时 T170 改依赖 T158；K9 不通过时 T171 改依赖 T139。
- **T173**：只依赖 T099，在 M1b 开头写好，不在关键链上（测试 #14）。
- **T174**：只读、只统计；Q35 通过后，日志里的个人 Team ID 按 5.11.2 脱敏（安全 #12）。
- **T179**：作者用 T160 的自用构建走 S1–S4；Q35 通过时建议先完成 T162。

### 2.3 发布（推迟）

**前提：用户开通 Apple Developer Program 账号**（2026-10-16 用户决定暂不开通，先自用，见 [用户决定的补充](meetings/2026-10-16-gate-design-decisions/minutes.md#补充apple-developer-账号2026-10-16)）。派发时间标"账号到位后"；不计入 M1b 的退出标准，不在 M1b 关键路径上。

| 编号 | 名称 | 类型 | 设计依据 | 前置 | 做什么 / 不做什么 | 验收（用例编号） | 规模 | 用户参与 | 区域 |
|---|---|---|---|---|---|---|---|---|---|
| T180 | Developer ID 签名与公证 | build | 5.10.2、U-R3 | T161；账号到位 | 前提：账号到位。做：宿主、CLI、Node、App 与 helper 的 Developer ID 签名、entitlements 白名单、公证与 staple（App、DMG）、Team ID 写进签名要求 | MAN-node-notarize；新增 UNIT-signing-check（codesign、spctl、entitlements 白名单、Info.plist 不含用途说明） | L | 是：Developer ID 证书、App Store Connect API key | H.xt、D.main、C |
| T181 | 发布流水线、签名后冒烟与 RC | ci | 5.10.7 | T180 | 做：发布流水线（版本一致、`security-peer` 最近一次通过、逐个二进制构建、`--self-test`、产物检查、签名后冒烟、草稿上传）与 RC 演练；那时是否已有远端，按当时情况定 | SMOKE-SIGNED-codesign-auth、SMOKE-SIGNED-no-weak-auth、SMOKE-SIGNED-cli-readonly、SMOKE-SIGNED-reattach、SMOKE-SIGNED-handshake-matrix、SMOKE-SIGNED-reject-fake-host、SMOKE-SIGNED-reject-weak-host | L | 是：签名凭据与发布环境 | C |
| T182 | 许可证门禁第二层与第三方声明 | ci | 5.10.7（第二层）、ADR-11 | T161 | 做：最终产物的内容指纹扫描（锁文件按哈希放行）与负面样例、THIRD_PARTY_NOTICES 生成 | 新增 UNIT-license-gate-l2、UNIT-third-party-notices | M | 否 | C |
| T183 | 自动更新与升级流程 | feat | 5.10.5、5.5.7、Q20 | T181 | 做：electron-updater 与 `updater`、`host/prepare_upgrade`、安装空窗、安装位置检查、`before-quit-for-update`；升级演练 | MAN-upgrade；新增 IT-prepare-upgrade | L | 是：升级演练需要两个签名版本 | D.main、H.core |
| T184 | 首次正式发布 | chore | 5.10.7、ADR-11、PRD 第 8 节 | T157、T182、T183 | 做：确认 bundle id 前缀（Q5 的最后机会）、大范围公开前确认政策边界、发布草稿 | 发布记录 | S | 是：用户决定发布与公开范围 | C |

**注**

- **T180（L）**：签名和公证必须一次覆盖全部 Mach-O，否则公证不通过。
- **T181（L）**：流水线的每一步以前一步的产物为输入，签名后冒烟要完整的签名产物。
- **T182**：技术上不需要账号，按 v1.1 归入本组；如果想在作者日常使用前就核对第三方声明，可以提前（R11）。
- **T183（L）**：更新器、`host/prepare_upgrade` 与安装空窗是一条升级路径，MAN-upgrade 要整条演练。

### 2.4 v0.1 → v0.2 的任务变化

| 变化 | 任务 | 依据 |
|---|---|---|
| 新增 | T068、T069（集成测试按主题拆开）；T084（token、外框与截图基础）；T085（新建会话页 M1a）；T106（视觉规格）；T107（Electron 跟进）；T108（SP-6 浸泡与输入法）；T148（复刻度修正） | 测试 #10；桌面 #2、#3、#5、#8、#14 |
| 合并 | T067 并入 T047；T122 并入 T121（编号空出，不复用） | 测试 #17、#18 |
| 拆分或改范围 | T070 拆出协议部分到 T071；T080 拆出外框到 T084；T062、T063 重新划分为 T062、T063、T068、T069；T103 拆出 T108；T152 收窄 | 桌面 #1、#3、#8；测试 #10 |
| 验收改挂 | T033 只验收网关层，进程级用例移到 T062；T034 的通知意图进程级用例移到 T062；T037 改用写库夹具 | 测试 #2、#3 |
| 依赖调整 | T046 补 T037、T043、T044；T047 补 T055；T068 补 T034；T090 补 T037；T016 补 T081–T083、T085；T078 补 T080；T103 补 T107、T143；T130 去掉 T152；T144、T153 补 T152；T155 补 T143、T146、T150；T173 只依赖 T099；T099、T179 依赖本里程碑的全部非条件任务 | 测试 #3、#14；桌面 #3、#4、#8、#10、#15；核对时发现的遗漏 |
| 规模 | T002 S→M；T047 M→L；T080 L→M；T099 S→M；T121 M→L；T152 L→M；T160 M→L | 测试 #9；桌面 #3 |
| 本机 CI | 全部"作业通过"改为 `xtask ci <作业>`；T001 建入口；T021、T061、T084、T099 的验收改为本机可判定 | U-P1；测试 #1 |

### 2.5 v0.2 → v0.3 的任务变化

| 变化 | 任务 | 依据 |
|---|---|---|
| 依赖调整 | T034、T063、T068 补 T037；T073 的前置由 T023 改为 T030（用 T030 的网关夹具跑用例）；T130、T140、T141、T142、T143、T150、T151 补 T106（其余 M1b 界面任务经它们间接依赖） | 测试确认 #3；桌面确认 #5；第 2 轮核对 |
| "做"与验收补充 | T001（机器级锁、干净检查、逐编号结果、产物哈希）；T002（读入库结果、缺口状态）；T005（先签宿主再编译 CLI）；T021（`PROC_PIDUNIQIDENTIFIERINFO`）；T030（只接受拉起宿主的进程、ppid 为 1 退出、网关夹具）；T033、T073（`dev_key` 由拉起方出示）；T037（孤立状态）；T038、T077（提权确认框标出非自带 CLI）；T045（按构建种类校验宿主）；T047（性能历史入库）；T062（孤立状态的进程级用例）；T084（截图元数据比对规则）；T090（workers 为 2、产物由当前提交构建）；T092（证明错误时断开、CLI 识破假宿主）；T099、T179（按入库结果复核、缺口清单）；T102（P-14 细节）；T106（P-20）；T147（`install_cli` 不隐藏）；T152（基线合并顺序）；T157、T160（剩余风险、cookie 加密、helper 的 entitlements、用自己的产物验收）；T161（自用构建的 fuses 断言） | 第 2 轮任务书的 17 条 |
| 新增编号 | UNIT-ci-lock、UNIT-sys-uniqueid、IT-sys-peer-current（原 IT-sys-peer 拆成三个子编号）、IT-devkey-launcher-only、IT-devkey-orphan-start、UNIT-orphan-policy、IT-host-orphaned、UNIT-cli-host-verify、E2E-SEC-cli-fake-host | 同上 |
| 更正 | 7.3 中 K7 的两行、T147、8.1 的 P-6：退化模式下 CLI 照常只读接入 | 安全确认 |

### 2.6 v1.0 → v1.1 的任务变化

| 变化 | 任务 | 依据 |
|---|---|---|
| 新增 | T086（输入框与排队消息，从 T083 拆出）；T132（回合改动卡片与撤销）；T149（排队消息的编辑与插话） | 用户决定 F3；设计 v1.4 |
| 改定位 | T106：视觉规格 → 复刻核对（暗色与未核实项），可以提前，只有 T152 依赖它 | R06 已给出一手规格 |
| 依赖调整 | T130、T140、T141、T142、T143、T150、T151 去掉 T106；T085 改依赖 T086；T091、T092 补 T086；T148 补 T132、T149；T171 补 T149 | 同上 |
| 改名 | T081（侧边栏、横幅与 toast）、T083（请求面板与请求记录行）、T106、T152 | 同上 |
| "做"与验收改写 | T011、T012（v1.4 的协议附加：`pending_kind`、排队条目的 `content`、`QueueOp`、`input.key: digit`）；T031（数字键证据）；T034（`pending_kind`）；T043（排队条目带 `content`）；T074（窗口参数）；T077（数字键与导航键）；T081–T086（Codex 规格）；T090、T092、T093（请求面板）；T130、T131（文件树、整组操作、评论进附件条）；T140、T141、T143–T148、T150–T153（Codex 规格）；T170、T171 | 设计 v1.4 |
| 新增编号 | UNIT-request-panel、UI-request-panel（原 UI-cards）、UNIT-composer-esc、UI-composer、UI-shell-narrow、E2E-SEC-panel-arming、E2E-question-panel（原 E2E-question-card）、UI-turn-changes、E2E-turn-changes-undo、IT-queue-edit、E2E-queue-edit | 同上 |

### 2.7 v1.1 → v1.2 的任务变化

依据：安全确认的"必须补的"6 条（[`meetings/2026-10-19-ui-fidelity/security-engineer.md`](meetings/2026-10-19-ui-fidelity/security-engineer.md)）。依赖不变，波次不变。

| # | 条件 | 任务 | 新增或补充的用例 |
|---|---|---|---|
| 1 | 面板焦点：有草稿不自动获得焦点；打字键撤销键盘可操作状态；"请再按一次"只用于冷却期；第一下 ⌘Enter 不提交 | T083 | UNIT-request-panel；E2E-SEC-panel-arming 补场景（T092） |
| 2 | 导航键不触发第 3 条，但清掉尚未用掉的输入 | T077 | UNIT-input-guard |
| 3 | 编号等于 `options` 的序号，特权和效果未知的选项也占编号，不重新排序 | T083（渲染）、T031（宿主核对） | UNIT-policy-matrix；新增 E2E-SEC-panel-numbering（T092） |
| 4 | 还原确认按触发来源分开：审查文档触发的不自动获得焦点、同一时间只显示一个 | T130、T131（K9 不通过时 T139） | 新增 E2E-SEC-revert-confirm（T131）。任务书写的是放在 T093，但 T093 在 M1a，审查面板在 M1b，所以放在 T131 |
| 5 | "拒绝并附一条消息"：拒绝成功后才发送，别处已处理时文字留下，遵守默认排队和插话能力，标明附属的拒绝 | T083；插话路径 T242（v1.3.88 前为 T140）；`reply_to` 在 T017、T012、T043 | 新增 E2E-reject-with-message（T093）；E2E-composer-steer-default 补插话路径（T242）；IT-orch-lifecycle 补 `reply_to` 的核对（T043） |
| 6 | 通知没有任何操作按钮的单元测试；Codex 数字键的行为交 T106 核对；MAN-keyboard 保留数字键 | T250、T158、T106、T077 | 新增 UNIT-notifier-no-actions（T250）；UNIT-main-notifications 补断言（T158） |

### 2.8 v1.2 → v1.3 的任务变化

依据：技术验证 T003 的汇报与评审（[`report.md`](tasks/T003-tech-validation/report.md)、[`review.md`](tasks/T003-tech-validation/review.md)）。依赖不变，波次不变。

| 结论 | 任务 | 新增或补充的用例 |
|---|---|---|
| K1 通过（Q8 的 Claude 部分） | T057 不触发，它的用例标"不适用（K1 已通过）"；6 个会话的真实场景放进 T066 | COMPAT-claude-six-sessions（T066） |
| Q9：扩展消息全部走 SDK；分接层只做编号与原始帧、脱敏、K19；SDK 的两个坑 | T050 | UNIT-acp-unhandled、UNIT-acp-detach（T050） |
| `steering.supported` 的位置；`CommandsChanged` 去重 | T009；T078 的负载说明 | UNIT-commands-dedup（T009） |
| SP-4b #7：Claude 的工具命令有自己的会话和进程组 | T038（血缘信号的期望）；T055（关闭顺序、记下后代的进程组）；T066 | IT-elevate、IT-K21-reap-group 补场景；COMPAT-claude-close-running（T066） |
| 版本：Electron 44.x 的最新补丁；claude-agent-acp 在 M1a 保持 0.91.0；SDK 保持 `=3.3.0` | T074、T066、T050 | — |
| 上游 #1011：多次 resume 后的孤儿 `claude` 进程（Q43） | T055（采样）、T063、T066 | IT-K6-crash-resume 补进程数（T063）；COMPAT-claude-resume-procs（T066） |
| `/remote-control`（Q42） | T066 只把 0.93 当候选版本跑；升级前的安全评审和拦截另开任务 | — |

## 3. 依赖图

实线是依赖，虚线连着条件任务；红色粗边框是关键链上的任务；灰色圆角框是其他里程碑里的前置任务。只画直接依赖。

### 3.1 M1a

```mermaid
flowchart LR
  subgraph G0["工程、工具与技术验证"]
    T001["T001<br/>工程骨架与 xtask ci"]
    T002["T002<br/>编号登记与 trace-ids"]
    T003["T003<br/>技术验证 Q8/Q9"]
    T004["T004<br/>runtime-pack"]
    T005["T005<br/>host-bundle"]
    T006["T006<br/>许可证门禁 L1"]
  end
  subgraph G1["协议"]
    T010["T010<br/>协议基础"]
    T011["T011<br/>事件目录 I"]
    T017["T017<br/>事件目录 II"]
    T012["T012<br/>方法 I"]
    T013["T013<br/>方法 II"]
    T014["T014<br/>视图与同步"]
    T015["T015<br/>schema 与 TS 生成"]
    T016["T016<br/>契约冻结"]
  end
  subgraph G2["系统接口、核心与存储"]
    T020["T020<br/>sys 进程"]
    T021["T021<br/>sys 对端校验"]
    T022["T022<br/>时钟、纯核心与屏障登记"]
    T023["T023<br/>启动契约与注入"]
    T024["T024<br/>写线程"]
    T025["T025<br/>表结构与迁移"]
    T026["T026<br/>流与回合快照"]
    T027["T027<br/>blob 与原始帧"]
    T028["T028<br/>日志与脱敏"]
  end
  subgraph G3["网关与宿主服务"]
    T030["T030<br/>网关 I 握手认证"]
    T031["T031<br/>策略"]
    T032["T032<br/>命令账本"]
    T033["T033<br/>网关 II 分发订阅"]
    T034["T034<br/>索引 actor"]
    T035["T035<br/>信任扫描"]
    T096["T096<br/>信任 findings"]
    T036["T036<br/>设置"]
    T037["T037<br/>进程监护"]
    T038["T038<br/>CLI 提权 I"]
    T133["T133<br/>CLI 提权 II"]
  end
  subgraph G4["会话编排与 CLI"]
    T040["T040<br/>回合状态机与队列"]
    T041["T041<br/>自发回合与合并"]
    T042["T042<br/>交互代理"]
    T043["T043<br/>会话 actor I"]
    T044["T044<br/>会话 actor II"]
    T100["T100<br/>索引 II：状态与通知意图"]
    T116["T116<br/>录制导出"]
    T117["T117<br/>宿主性能与趋势"]
    T109["T109<br/>信任门控"]
    T045["T045<br/>CLI 库"]
    T046["T046<br/>CLI 命令"]
    T047["T047<br/>测试接口、录制导出与性能"]
  end
  subgraph G5["驱动与 agent"]
    T050["T050<br/>传输与分接"]
    T051["T051<br/>假 agent"]
    T052["T052<br/>录制格式与敏感词"]
    T053["T053<br/>Claude 提取层与 A 层"]
    T095["T095<br/>选项对照表与档位"]
    T067["T067<br/>回放与 persona 比对"]
    T054["T054<br/>CLI 发现"]
    T094["T094<br/>登录 shell 与版本"]
    T055["T055<br/>AgentRuntime"]
    T008["T008<br/>适配器生命周期"]
    T009["T009<br/>能力与状态"]
    T056["T056<br/>运行时安装器"]
    T115["T115<br/>下载与本机打包"]
    T057["T057<br/>Q8 后备（条件，不触发）"]
  end
  subgraph G6["Git、集成测试与兼容"]
    T060["T060<br/>GitCmd 与三档类型"]
    T097["T097<br/>仓库档规则与指纹"]
    T098["T098<br/>仓库档执行"]
    T061["T061<br/>快照档"]
    T062["T062<br/>集成测试 I 网关同步"]
    T063["T063<br/>集成测试 II K 清单"]
    T064["T064<br/>兼容套件框架"]
    T065["T065<br/>B 层运行器"]
    T066["T066<br/>首批真实录制"]
    T068["T068<br/>集成测试 III 交互与信任"]
    T069["T069<br/>集成测试 IV 并发与故障点"]
  end
  subgraph G7["桌面"]
    T070["T070<br/>shell-api 与 i18n"]
    T071["T071<br/>host-client I 与 HostPort"]
    T072["T072<br/>host-client II 视图"]
    T073["T073<br/>原生扩展"]
    T074["T074<br/>主进程 I 骨架"]
    T075["T075<br/>主进程 II 拉起与连接"]
    T007["T007<br/>退出确认与重启宿主"]
    T076["T076<br/>windowBridge"]
    T077["T077<br/>真实输入"]
    T134["T134<br/>特权操作与确认框"]
    T135["T135<br/>确认框补路径"]
    T078["T078<br/>测量闸门"]
    T079["T079<br/>utilityProcess 后备（条件）"]
  end
  subgraph G8["界面"]
    T080["T080<br/>ui-core 状态层"]
    T136["T136<br/>安全规则"]
    T137["T137<br/>会话页警告框"]
    T081["T081<br/>侧边栏与全局状态"]
    T082["T082<br/>消息流"]
    T083["T083<br/>请求面板"]
    T084["T084<br/>token 与外框"]
    T118["T118<br/>截图回归设施"]
    T128["T128<br/>基础组件与行注册表"]
    T129["T129<br/>安装器接进启动"]
    T085["T085<br/>新建会话页 M1a"]
    T086["T086<br/>输入框与排队"]
  end
  subgraph G9["e2e 与退出"]
    T090["T090<br/>e2e 基础设施"]
    T091["T091<br/>NFR-1 套件"]
    T092["T092<br/>安全 e2e"]
    T093["T093<br/>交互 e2e"]
    T099["T099<br/>M1a 退出"]
  end
  T001 --> T002
  T001 --> T004
  T004 --> T005
  T023 --> T005
  T045 --> T005
  T004 --> T006
  T074 --> T006
  T001 --> T010
  T010 --> T011
  T011 --> T017
  T017 --> T012
  T011 --> T013
  T017 --> T014
  T012 --> T015
  T013 --> T015
  T014 --> T015
  T077 --> T016
  T077 --> T134
  T134 --> T016
  T133 --> T135
  T134 --> T135
  T135 --> T016
  T078 --> T016
  T082 --> T016
  T083 --> T016
  T085 --> T016
  T001 --> T020
  T001 --> T021
  T001 --> T022
  T022 --> T023
  T010 --> T024
  T022 --> T024
  T023 --> T025
  T024 --> T025
  T014 --> T026
  T025 --> T026
  T025 --> T027
  T022 --> T028
  T012 --> T030
  T021 --> T030
  T025 --> T030
  T012 --> T031
  T013 --> T031
  T022 --> T031
  T025 --> T032
  T026 --> T033
  T027 --> T033
  T030 --> T033
  T031 --> T033
  T032 --> T033
  T045 --> T033
  T033 --> T034
  T035 --> T034
  T037 --> T034
  T098 --> T034
  T011 --> T035
  T022 --> T035
  T033 --> T036
  T020 --> T037
  T026 --> T037
  T027 --> T037
  T030 --> T037
  T034 --> T038
  T055 --> T038
  T017 --> T040
  T022 --> T040
  T040 --> T041
  T031 --> T042
  T033 --> T043
  T041 --> T043
  T042 --> T043
  T035 --> T044
  T035 --> T096
  T096 --> T068
  T043 --> T044
  T098 --> T044
  T012 --> T045
  T014 --> T045
  T020 --> T045
  T038 --> T133
  T133 --> T046
  T044 --> T046
  T034 --> T047
  T047 --> T116
  T116 --> T064
  T047 --> T117
  T117 --> T099
  T059 --> T129
  T138 --> T099
  T059 --> T163
  T138 --> T163
  T163 --> T099
  T029 --> T164
  T086 --> T164
  T164 --> T099
  T164 --> T168
  T165 --> T168
  T168 --> T099
  T083 --> T165
  T165 --> T091
  T165 --> T093
  T082 --> T166
  T166 --> T091
  T166 --> T016
  T090 --> T167
  T167 --> T091
  T167 --> T092
  T167 --> T093
  T115 --> T129
  T129 --> T099
  T034 --> T100
  T100 --> T046
  T100 --> T062
  T034 --> T109
  T044 --> T109
  T109 --> T068
  T043 --> T047
  T055 --> T047
  T003 --> T050
  T022 --> T050
  T001 --> T051
  T002 --> T052
  T051 --> T052
  T040 --> T053
  T050 --> T053
  T052 --> T053
  T052 --> T067
  T020 --> T054
  T022 --> T054
  T027 --> T055
  T028 --> T055
  T053 --> T055
  T053 --> T095
  T095 --> T044
  T054 --> T055
  T020 --> T094
  T022 --> T094
  T094 --> T055
  T004 --> T056
  T020 --> T056
  T025 --> T056
  T055 -.-> T057
  T054 --> T060
  T043 --> T061
  T060 --> T061
  T060 --> T098
  T022 --> T097
  T097 --> T098
  T044 --> T062
  T047 --> T062
  T037 --> T063
  T044 --> T063
  T055 --> T063
  T055 --> T008
  T055 --> T009
  T008 --> T063
  T009 --> T063
  T009 --> T068
  T044 --> T064
  T047 --> T064
  T056 --> T064
  T056 --> T115
  T115 --> T066
  T044 --> T065
  T047 --> T065
  T064 --> T066
  T065 --> T066
  T034 --> T068
  T044 --> T068
  T055 --> T068
  T044 --> T069
  T047 --> T069
  T001 --> T070
  T015 --> T071
  T070 --> T071
  T071 --> T072
  T020 --> T073
  T030 --> T073
  T070 --> T074
  T005 --> T075
  T071 --> T075
  T073 --> T075
  T074 --> T075
  T075 --> T076
  T075 --> T007
  T007 --> T090
  T076 --> T077
  T047 --> T078
  T076 --> T078
  T080 --> T078
  T078 -.-> T079
  T072 --> T080
  T080 --> T081
  T084 --> T081
  T080 --> T082
  T084 --> T082
  T080 --> T083
  T084 --> T083
  T071 --> T084
  T084 --> T118
  T084 --> T128
  T118 --> T081
  T118 --> T082
  T118 --> T083
  T118 --> T086
  T128 --> T081
  T128 --> T082
  T128 --> T083
  T128 --> T086
  T081 --> T085
  T086 --> T085
  T080 --> T086
  T084 --> T136
  T136 --> T099
  T080 --> T137
  T081 --> T137
  T137 --> T093
  T084 --> T086
  T046 --> T090
  T077 --> T090
  T134 --> T090
  T081 --> T090
  T082 --> T091
  T083 --> T091
  T086 --> T091
  T090 --> T091
  T083 --> T092
  T086 --> T092
  T090 --> T092
  T083 --> T093
  T085 --> T093
  T090 --> T093
  T006 --> T099
  T016 --> T099
  T036 --> T099
  T061 --> T099
  T062 --> T099
  T063 --> T099
  T066 --> T099
  T067 --> T099
  T068 --> T099
  T069 --> T099
  T091 --> T099
  T092 --> T099
  T093 --> T099
  classDef crit stroke:#d62728,stroke-width:3px
  classDef cond stroke-dasharray:5 5
  classDef prior fill:#eeeeee,stroke:#999999
  class T001,T010,T011,T017,T012,T014,T026,T030,T033,T043,T044,T046,T090,T091,T092,T093,T099 crit
  class T057,T079 cond
```

### 3.2 M1b

M1b 的任务（可以提前的除外）都隐含依赖 T099，图中只在没有其他前置时画出这条边。

```mermaid
flowchart LR
  subgraph H0["检查点、技术验证与准备"]
    T101["T101<br/>SP-10 通知"]
    T102["T102<br/>技术验证 Q8 Codex"]
    T103["T103<br/>SP-6 场景 1–4、7、8"]
    T104["T104<br/>Q29 审查文档"]
    T105["T105<br/>Q35 本机签名"]
    T106["T106<br/>复刻核对"]
    T107["T107<br/>Electron 跟进"]
    T108["T108<br/>SP-6 浸泡与输入法"]
  end
  subgraph H1["Codex"]
    T110["T110<br/>Codex 提取层"]
    T111["T111<br/>Codex 接入"]
    T112["T112<br/>Codex 集成测试"]
    T113["T113<br/>Codex 兼容与补录"]
    T114["T114<br/>codex-drift"]
    T246["T246<br/>codex 0.167 漂移"]
    T119["T119<br/>Q8 后备 Codex（条件）"]
  end
  subgraph H2["Git、worktree 与文件"]
    T120["T120<br/>diff 的四种范围"]
    T221["T221<br/>file_diff 与 hunk"]
    T222["T222<br/>status 与 branches"]
    T121["T121<br/>暂存与还原"]
    T228["T228<br/>82 个 hunk 用例"]
    T229["T229<br/>Q32、LFS 与故障点"]
    T123["T123<br/>提交与推送"]
    T124["T124<br/>worktree 创建"]
    T236["T236<br/>worktree 崩溃恢复"]
    T125["T125<br/>归档与恢复"]
    T240["T240<br/>归档"]
    T241["T241<br/>恢复"]
    T126["T126<br/>文件搜索与打开"]
    T127["T127<br/>存储与清除快照"]
  end
  subgraph H3["审查面板"]
    T130["T130<br/>审查面板"]
    T131["T131<br/>审查文档 iframe"]
    T238["T238<br/>hunk 按钮与行内评论"]
    T132["T132<br/>回合改动卡片"]
    T245["T245<br/>消息流贴底"]
    T232["T232<br/>文件树"]
    T233["T233<br/>Git 操作与提交弹窗"]
    T139["T139<br/>DiffHunksRenderer（条件）"]
  end
  subgraph H4["输入框、消息流、设置页与复刻度"]
    T140["T140<br/>Steer"]
    T242["T242<br/>插话界面"]
    T243["T243<br/>计划与思考降级"]
    T141["T141<br/>配置选择"]
    T142["T142<br/>@ 与拖入"]
    T143["T143<br/>高亮、计划与指引"]
    T144["T144<br/>新建会话页"]
    T145["T145<br/>图片"]
    T244["T244<br/>斜杠命令与发送键"]
    T146["T146<br/>折叠与晚到输出"]
    T147["T147<br/>设置页 II"]
    T253["T253<br/>安装 CLI"]
    T148["T148<br/>复刻度修正"]
    T149["T149<br/>排队编辑与插话"]
  end
  subgraph H5["通知、打磨与其他"]
    T150["T150<br/>通知身份"]
    T250["T250<br/>弹出通知"]
    T251["T251<br/>通知点击"]
    T254["T254<br/>通知导航"]
    T252["T252<br/>图标颜色"]
    T151["T151<br/>设置页 I"]
    T248["T248<br/>连接与已归档"]
    T152["T152<br/>暗色与半透明"]
    T153["T153<br/>会话管理与快捷键"]
    T154["T154<br/>中英文"]
    T155["T155<br/>性能回归"]
    T156["T156<br/>防休眠"]
    T157["T157<br/>安全边界说明"]
    T158["T158<br/>主进程通知（条件）"]
    T159["T159<br/>SP-6 优化（条件）"]
  end
  subgraph H6["自用构建"]
    T160["T160<br/>自用构建"]
    T161["T161<br/>release-config 检查"]
    T162["T162<br/>本机签名构建（条件）"]
  end
  subgraph H7["验收"]
    T170["T170<br/>S1–S2 e2e"]
    T171["T171<br/>S3–S4 e2e"]
    T172["T172<br/>NFR-2/9 e2e"]
    T173["T173<br/>S1–S4 检查表"]
    T174["T174<br/>Q16 复核"]
    T179["T179<br/>M1b 退出"]
  end
  T004(["T004 runtime-pack"])
  T005(["T005 host-bundle"])
  T053(["T053 Claude 提取层与 A 层"])
  T073(["T073 原生扩展"])
  T074(["T074 主进程 I 骨架"])
  T099(["T099 M1a 退出"])
  T107 --> T103
  T143 --> T103
  T074 --> T104
  T005 --> T105
  T073 --> T105
  T099 --> T107
  T103 --> T108
  T053 --> T110
  T102 --> T110
  T099 --> T111
  T110 --> T111
  T111 --> T112
  T112 --> T113
  T004 --> T114
  T111 -.-> T119
  T099 --> T120
  T120 --> T221
  T120 --> T222
  T221 --> T121
  T121 --> T228
  T121 --> T229
  T222 --> T123
  T099 --> T124
  T222 --> T125
  T124 --> T236
  T236 --> T125
  T236 --> T172
  T099 --> T126
  T099 --> T127
  T121 --> T130
  T126 --> T130
  T130 --> T232
  T130 --> T233
  T123 --> T233
  T104 --> T131
  T130 --> T131
  T131 --> T238
  T130 --> T132
  T146 --> T132
  T104 -.-> T139
  T130 -.-> T139
  T111 --> T140
  T099 --> T141
  T126 --> T142
  T099 --> T143
  T111 --> T144
  T124 --> T144
  T141 --> T144
  T152 --> T144
  T142 --> T145
  T143 --> T146
  T127 --> T147
  T151 --> T147
  T248 --> T147
  T248 --> T253
  T131 --> T148
  T238 --> T148
  T132 --> T148
  T132 --> T245
  T245 --> T148
  T144 --> T148
  T145 --> T148
  T244 --> T148
  T142 --> T244
  T244 --> T242
  T147 --> T148
  T149 --> T148
  T254 --> T148
  T153 --> T148
  T265 --> T148
  T267 --> T148
  T266 --> T148
  T151 --> T248
  T248 --> T148
  T140 --> T149
  T140 --> T242
  T141 --> T243
  T242 --> T149
  T099 --> T150
  T101 --> T150
  T150 --> T250
  T250 --> T251
  T251 --> T254
  T250 --> T252
  T147 --> T252
  T111 --> T151
  T125 --> T240
  T240 --> T241
  T241 --> T151
  T103 --> T152
  T106 --> T152
  T241 --> T153
  T126 --> T153
  T152 --> T153
  T148 --> T154
  T103 --> T155
  T146 --> T155
  T254 --> T155
  T099 --> T156
  T113 --> T157
  T099 -.-> T158
  T101 -.-> T158
  T103 -.-> T159
  T099 --> T160
  T160 --> T161
  T105 -.-> T162
  T160 -.-> T162
  T144 --> T170
  T254 --> T170
  T131 --> T171
  T238 --> T171
  T149 --> T171
  T111 --> T172
  T121 --> T172
  T124 --> T172
  T099 --> T173
  T160 --> T174
  T105 --> T179
  T108 --> T179
  T114 --> T179
  T154 --> T179
  T155 --> T179
  T156 --> T179
  T157 --> T179
  T161 --> T179
  T170 --> T179
  T171 --> T179
  T172 --> T179
  T173 --> T179
  T174 --> T179
  T243 --> T179
  T246 --> T179
  T256 --> T179
  T257 --> T179
  T258 --> T179
  T259 --> T179
  T262 --> T155
  T263 --> T179
  T264 --> T179
  T260 --> T179
  classDef crit stroke:#d62728,stroke-width:3px
  classDef cond stroke-dasharray:5 5
  classDef prior fill:#eeeeee,stroke:#999999
  class T120,T221,T121,T130,T131,T238,T148,T154,T179 crit
  class T119,T139,T158,T159,T162 cond
  class T004,T005,T053,T073,T074,T099 prior
```

### 3.3 发布（推迟）

```mermaid
flowchart LR
  subgraph R0["发布（推迟，前提：用户开通账号）"]
    T180["T180<br/>Developer ID"]
    T181["T181<br/>发布流水线"]
    T182["T182<br/>许可证门禁 L2"]
    T183["T183<br/>自动更新"]
    T184["T184<br/>首次发布"]
  end
  T157(["T157 安全边界说明"])
  T161(["T161 release-config 检查"])
  T161 --> T180
  T180 --> T181
  T161 --> T182
  T181 --> T183
  T157 --> T184
  T182 --> T184
  T183 --> T184
  classDef crit stroke:#d62728,stroke-width:3px
  classDef cond stroke-dasharray:5 5
  classDef prior fill:#eeeeee,stroke:#999999
  class T180,T181,T183,T184 crit
  class T157,T161 prior
```

### 3.4 关键路径

| 范围 | 路径 | 加权长度 |
|---|---|---|
| M1a（v1.3.11） | T001 → T010 → T011 → T017 → T012 → T013 → T031 → T033 → T043 → T088 → T044 → T046 → T090 → T091 → T099 | 35 |
| M1b（T099 之后） | T099 → T120 → T221 → T121 → T130 → T131 → T238 → T148 → T154 → T179 | 21 |
| 发布（推迟，T161 之后） | T161 → T180 → T181 → T183 → T184 | 10 |

M1a 里，v1.3.5 之后，桌面链（T018、T015、T071、T075、T076、T077）和网关链（T030、T039、T073）也是零松弛；松弛为 1 的有存储链（T014、T026）、T045、兼容链（T047、T064、T066）、网关链的 T034、T038，以及 T042。

## 4. 派发波次与检查点

波次按依赖算出：同一波的任务前置都已在更早的波次完成，彼此可以并行（同区域的仍按 1.5 处理）。加粗的在关键链上。每一波合并完、开始下一波之前，编排者跑一次 `xtask ci nightly`（1.8）。

### 4.1 M1a

| 波次 | 任务（可并行） | 说明 |
|---|---|---|
| W0 | **T001**、T003 | T001 与 T003 同时开始；T003 已完成，K1 通过 |
| W1 | T002、T004、**T010**、T020、T021、T022、T051、T070 | 协议、系统接口、宿主核心、假 agent、TS 库同时起步 |
| W2 | **T011**、**T017**、T023、T024、T028、T050、T052、T054、T074 | T050 按 K1 的结论：扩展消息全部走 SDK；T017 在 T011 合并后派发，W3 的 T012、T014、T040 等它 |
| W3 | T006、**T012**、**T013**、T014、**T018**、T025、T035、**T040**、T060 | 纯核心（T040）与信任扫描（T035）不依赖存储，先做 |
| W4 | T015、T026、T027、T030、**T031**、T032、**T041**、T045、**T048**、T053、T056 | T053 起 A 层金样例进入 `xtask ci rust` |
| W5 | T005、**T033**、T039、T019、T029、**T058**、T037、T059、T042、T049、T055、T071、T073 | T055 合并后假 agent 可以经驱动跑通；K1 已通过，T057 不派发 |
| W6 | T034、T036、**T043**、**T088**、T089、T072、T087、T075、T084、T067、T094、T095、T096、T097、T098、T007、T008、T009、T100、T109、T115、T116、T117、T118、T128、T129、T133 | T043 用进程内驱动替身；T084 只依赖 T071，与 T080 并行 |
| W7 | T038、**T044**、T047、T061、T076、T080、T136、T137、T138、T163、T164、T165、T166、T167、T168、T169、T175、T177 | T044 合并后 T063、T068 立即可派 |
| W8 | **T046**、T062、T063、T064、T065、T068、T069、T077、T134、T135、T078、T081、T082、T083、T086 | T078 测量闸门（K2）；T077 含 MAN-keyboard |
| W9 | T066、T085、**T090** | T066 用真实 Claude（K12）；T078 不达标时 T079 先于 T016 |
| W10 | T016、**T091**、**T092**、T176、**T093** | T016 契约冻结（K3） |
| W11 | **T099** | M1a 退出（K4） |
| 条件 | T057（K1 已通过，不触发）、T079（K2 不通过，W9） | 只在触发时派发 |

### 4.2 M1b

| 波次 | 任务（可并行） | 说明 |
|---|---|---|
| 提前（M1a 期间） | T101（W0 起）、T102（W0 起）、T104（W3 起）、T105（W6 起）、T106（W0 起）、T110（W5 起）、T114（W2 起） | SP-10（K5）、Q8 Codex（K6）、Q35（K7）、Q29（K9）的结论都要在用到它们的任务之前出来；T106 的复刻核对要在 T152 之前出来 |
| B1 | T107、T111、**T120**、**T221**、T222、T124、T126、T127、T141、T143、T150、T250、T251、T254、T156、T160、T173 | 界面任务按设计 5.7.10 直接开工，不等 T106；T107 先于 SP-6；T160 交付自用构建与"自用前须知" |
| B2 | T103、T112、**T121**、T123、T125、T140、T142、T146、T161、T174 | T103 SP-6（K8）测场景 1–4、7、8，T152 等它 |
| B3 | T108、T113、**T130**、T145、T244、T149、T242、T243、T151、T152、T155、T172 | T152 先合并，T130、T145、T149、T151 再按新的取值重新生成各自新增的基线（1.5） |
| B4 | **T131**、**T238**、T132、T144、T147、T153、T157、T232、T233 | T131 与 T139 只做其一（K9） |
| B5 | **T148**、T170、T171、T252 | T148 由执行者自行比对（2026-11-23 起不等作者）；T252 不在退出条件里，有空档时派发 |
| B6 | **T154** |  |
| B7 | **T179** | M1b 退出（K10） |
| 条件 | T119（K6 不通过）、T139（K9 不通过，代替 T131）、T158（K5 不通过，代替 T250、T251 的宿主部分）、T159（K8 有不达标项）、T162（K7 通过） | 只在触发时派发 |

### 4.3 发布（推迟）

账号到位（K11）之后按下表派发。前置是 M1b 的 T161（T184 另需 T157）；这一组不影响 M1b 的退出。

| 波次 | 任务（可并行） | 说明 |
|---|---|---|
| R1 | **T180**、T182 | 前提：账号到位（K11） |
| R2 | **T181** |  |
| R3 | **T183** |  |
| R4 | **T184** |  |

### 4.4 检查点

| # | 检查点 | 位置 | 判定 | 通过 | 不通过时启用 | 受影响的任务 |
|---|---|---|---|---|---|---|
| K1 | 驱动层前的技术验证（**已通过**，2026-10-19） | T003（W0） | Q8：两个会话各 3 个 prompt、5 分钟内全部返回、不串话、3 轮（5.9.5）；Q9：扩展消息能否经 SDK 收发 | 按原设计写 T050、T055；Q9 三项都走 SDK（T003） | Q8：T057（全局串行或每会话一个适配器进程）；Q9：分接层在 stdin 侧发送并关联响应（写进 T050，不另开任务） | T050、T055、T069（IT-six-sessions-shared-adapter 的期望）、NFR-11 的含义 |
| K2 | 测量闸门 | T078（W8） | 参考机器上主进程事件循环延迟 p99 < 5 ms，并且没有流重置 | 维持 control + 每窗口数据连接 | T079（utilityProcess 宿主桥 + 委托票据），编排者按 T079 注里的安全要求修订 5.7.1、5.8.1 和 ADR-03，交安全评审和用户确认 | T075、T076 的连接持有方；T077 的输入证据怎样到达 utilityProcess；T030 加票据认证；协议附加两项；T090 的断连钩子；T016 推迟；ui-core 不受影响 |
| K3 | 契约冻结 | T016（W10） | `schema-compat` 与 ShellAPI 快照接入 `xtask ci protocol` | 之后只能附加 | — | M1b 新增的方法与成员（T127、T142、T147）只能附加 |
| K12 | 首批真实录制 | T066（W9） | 第一批 GOLD-B-claude 覆盖普通回合、审批、取消；其余剧本允许"不确定"；重试不超过上限（T066 的注） | 进入 T099 | 由用户决定 M1a 是否先退出、真实 B 层挪到 M1b 开头 | T099 的依赖 |
| K4 | M1a 退出 | T099 | 1.8 的 M1a 退出标准；契约已冻结；M1a 的待完成登记为空；UNIT-unsupported-set 通过；缺口经用户确认 | 进入 M1b | 查明根因，修复另开 fix 任务，计数清零 | — |
| K5 | SP-10 通知身份 | T101（可提前） | helper 能申请授权、弹通知、点击后激活主 App | T150 | T158（主进程通知后备） | T150、T250、T251、T254、T170 |
| K6 | Q8（Codex） | T102（可提前） | 同 K1 | 按原设计写 T111 | T119 | T111、T172（E2E-six-sessions） |
| K7 | Q35 本机签名 | T105（可提前） | **私钥隔离**（同用户进程无用户输入时签名失败）；负面矩阵全部被拒；hardened runtime 与库校验下各组件可运行；CLI 能接入 | T162，并补设计和 ADR-05 | 维持退化模式，T162 不派发 | 见 7.3 |
| K8 | SP-6 | T103（M1b B2）；T108 | 5.9.6 与 5.9.7 的预算 | T152、T155 | T159（规模待定）；只有部分指标不达标时 T152 照常进行，触发 ADR-03 的改变条件时停下讨论 | T152、T155，最坏情况影响整个桌面端 |
| K9 | Q29 审查文档 | T104（可提前） | 5.9.7 场景 9 与 5.7.5 的 8 点 | T131 | T139（DiffHunksRenderer）；**已通过**（T104，2026-11-04），T139 不触发 | T131 或 T139、T171、E2E-SEC-review-iso |
| K10 | M1b 退出 | T179 | 5.12.3 的退出标准 ①②③；同一提交上 `xtask ci pr` 与 `xtask ci nightly` 各通过一次；M1b 的待完成登记为空；缺口经用户确认 | 进入 M2 | — | — |
| K11 | 账号到位 | 用户 | 用户开通 Apple Developer Program | 派发 T180–T184 | 发布组继续悬空 | 发布组 |

## 5. 覆盖核对

### 5.1 5.12.2 M1a 的每一项

对照 [5.12.2](design/12-milestones.md#5122-m1a宿主骨架)。

| 部分 | 要点 | 任务 |
|---|---|---|
| 工程 | 仓库结构、两套工作区、工具链锁定 | T001 |
| | CI（本机执行，1.8）：`rust`（含金样例） | T001（入口）、T053（A 层）、T065（B 层） |
| | CI：`protocol` | T015、T072（视图交叉验证）、T016（兼容比对） |
| | CI：`ts` | T001、T015 |
| | CI：`ui` | T118 |
| | CI：`license`（第一层） | T001（`cargo deny`）、T006 |
| | CI：`testdata-scan` | T002、T052、T064 |
| | CI：`e2e` | T090 |
| | CI：`security-peer` | T021；每晚在 macOS 15、26 的 runner 上跑（T197、T211） |
| | CI：`compat-framework` | T064 |
| 核心骨架与测试基础设施 | `Clock`、`IdGen`、`disallowed-methods`、纯核心框架 | T022（clippy 配置在 T001） |
| | `AcpTransport`（stdio 和内存） | T050 |
| | 故障点、`--test-config` 与 stdin 载荷、`--build-info` | T023 |
| | 写线程的组提交 | T024 |
| 技术验证 | Q8（Claude）、Q9、SP-4b 遗留第 7 条 | T003 |
| | Q26 | T077 |
| | Q27 | T092 |
| `cupper-protocol` | v1 的全部类型（含 M1b 的方法） | T010–T014 |
| | schema 导出、注解、视图的序列化格式 | T010（注解机制）、T014（视图格式）、T015（导出） |
| | TS 生成链及后处理 | T015 |
| | 合并时冻结 | T016（时机见 P-1） |
| `cupper-sys` | `spawn`、进程组、libproc、`kern.bootsessionuuid`、`DARWIN_USER_TEMP_DIR` | T020 |
| | `LOCAL_PEERTOKEN`、`LOCAL_PEERPID`、SecCode、csops、`PROC_PIDUNIQIDENTIFIERINFO`（设计 v1.3） | T021 |
| 宿主 | 网关（握手、只接受一次的 `initialize`、三种认证与双向证明、角色；`dev_key` 只接受拉起宿主的进程，设计 v1.3） | T030、T033 |
| | 策略与账本（档位、真实输入证据、信任门控） | T031、T032 |
| | 事件存储（组提交、迁移与备份、检查点、回合快照、blob、原始帧、持久性、`data_epoch`） | T024、T025、T026、T027 |
| | 会话编排（纯核心、排队、中断兜底、自发回合与出队保护、崩溃后 resume、第一条消息落盘、准备阶段恢复、晚到输出、`config_unconfirmed`） | T040、T041、T043、T044 |
| | 项目信任（扫描、摘要、`settingSources`、stale） | T035、T096（findings）、T034（添加与信任）、T044（门控与 stale） |
| | 交互代理（权限、提问、计划确认、未知 kind） | T042、T043、T088、T053、T095（对照表） |
| | 关注度（状态、未读、在场、通知意图） | T034 |
| | 驱动层（只有 Claude） | T050、T053、T054、T055、T094、T095、T008、T009 |
| | git 的快照档（`GitCmd` 从第一次调用起分三档） | T060、T061 |
| | git 的仓库档防护（读配置、覆盖、指纹） | T097、T098 |
| | 运行时安装器 | T056（清单由 T004 产出） |
| | 进程监护（清理、自检、空闲退出、有序退出；"孤立"状态，设计 v1.3） | T037 |
| | 日志与脱敏 | T028 |
| `cupper-cli` | NFR-1 需要的全部命令、`elevate`、`repl`、`--json`、`--build-info`、`--harness-key-fd` | T045、T046（宿主侧提权 T038） |
| | 按构建种类校验宿主（设计 v1.3 的 5.8.1） | T045、T005（cdhash 编进 CLI） |
| 假 agent | 启动配置、剧本命令、原始行通道、全局不变式 | T051 |
| | 录制格式、SP-1 录制转换 | T052 |
| | 回放模式与 persona 比对 | T067 |
| | A 层金样例 | T053 |
| | 第一批 B 层金样例 | T065、T066 |
| 桌面端（最简） | 主进程：经原生扩展拉起宿主、两类连接、校验宿主与双向证明 | T073、T075、T007（退出确认与重启宿主） |
| | 数据连接生命周期、出方向解析与白名单 | T076 |
| | 真实输入、原生确认框 | T077（真实输入）、T134（原生确认框） |
| | 基本加固（sandbox、CSP 与 Trusted Types、`app://cupper`、开关白名单、导航限制） | T074、T136（Trusted Types 策略） |
| | windowBridge 的测量闸门 | T078（不达标：T079） |
| | ShellAPI（M1a 的完整接口，冻结） | T070、T071、T076、T077、T134、T016 |
| | 界面：token（设计 5.7.10）、三栏外框、窄窗口行为 | T084 |
| | 界面：侧边栏（状态的转圈、蓝点、文字标签）、添加项目与信任确认、各类横幅、弱认证标记、重连状态、Toaster（顶部居中） | T081（`pending_kind` 在 T011、T034） |
| | 界面：新建会话（Claude、本地模式） | T085 |
| | 界面：消息流（按行虚拟化、streamdown、工具摘要、思考、错误、提示、带状态的回合标题） | T082 |
| | 界面：请求面板与请求记录行（待命期、数字键与焦点规则） | T083（主进程的规则在 T077，宿主核对 `digit` 在 T031） |
| | 界面：输入框（发送按钮三态、两次 Esc）与排队消息的预览 | T086 |
| | 文案走 i18n 的键 | T070、T136（ESLint 规则） |
| | 只有开发构建和 e2e 构建 | T074、T005 |
| 测试 | 宿主集成测试（故障点、`data_epoch`、6 个会话共用假适配器） | T062、T063、T068、T069（网关层在 T033） |
| | 性质测试 | T014、T026、T040、T041、T042 |
| | NFR-1 的端到端验收套件 | T091 |
| | 安全 e2e（e2e 构建能跑的部分） | T092、T093 |
| | 发布 CSP 下 `securitypolicyviolation` 为 0 | T118（UI-csp-zero）、T092（E2E-SEC-csp） |
| 退出标准 | 20 次全绿（本机，1.8）；契约已冻结 | T099、T016 |

### 5.2 5.12.3 M1b 的每一项

对照 [5.12.3](design/12-milestones.md#5123-m1b桌面-mvp)。

| 部分 | 要点 | 任务 |
|---|---|---|
| SP-6 | 只测渲染；Q29 | T103、T108、T104（后续 T155，必要时 T159）；Electron 先跟进到要交付的版本（T107） |
| SP-10 的通知部分 | AP-3 依赖它 | T101 |
| Codex | Q8 的 Codex 部分 | T102 |
| | `AgentRuntime`、提取层与对照表、`threadStatus`、晚到输出、未信任项目拒绝启动、资源回收 | T110、T111、T112（晚到输出的宿主逻辑在 T044） |
| | 兼容矩阵跑 Codex，重录取消场景补 K3 的 B 层 | T113 |
| Git 与 worktree | git 服务全部方法（三档、Q32、LFS） | T120、T221、T222、T121、T228、T229、T123（快照档在 T061） |
| | 新建 worktree（CP-5） | T124 |
| | 归档、恢复与清理（PS-3、GT-5） | T125、T153 |
| | 审查面板（GT-1 至 GT-4；文件树与整组操作；行内评论进输入框的附件条） | T130、T232、T233、T131 或 T139、T126（评论排成文本） |
| | "清除快照对象" | T127、T147 |
| 输入框 | `@` 文件搜索、拖入文件 | T142、T126 |
| | 图片粘贴、斜杠命令菜单、↑ 恢复、Enter/⌘Enter | T145（图片）、T244、T126 |
| | 模型、推理强度、权限模式（档位规则、完全访问的原生确认） | T141、T144 |
| | Steer（默认插话、⌘Enter 排队、"跟进消息默认排队"） | T140（宿主）、T242、T147（设置项） |
| | 排队消息的编辑与插话（`session/queue_edit`） | T149 |
| 消息流 | 代码高亮、计划与待办、计划药丸、错误的恢复指引 | T143 |
| | 按回合折叠与耗时、晚到输出的显示 | T146 |
| | 回合改动卡片与撤销 | T132 |
| 关注度与通知 | 系统通知、`ui/navigate` | T150、T250、T251、T254（不通过：T158） |
| | 跳到下一个需要处理的会话 | T153 |
| agent 状态 | 设置页的 agent 状态与重启 | T151（`agents/restart` 在 T111） |
| 界面打磨 | 100% 复刻 Codex 的布局与 token | T084（token 与外框）、T081–T086（M1a 的组件）、T152 |
| | 亮暗主题 | T084（token）、T152（暗色） |
| | 视觉（UI-6） | T106（核对）、T148、T152 |
| | 半透明侧边栏 | T152、T147（设置项） |
| | 设置页各项（含存储、安装命令行工具） | T147、T151 |
| | 快捷键、UI-0 的"打开" | T153（`workspace/open` 在 T126） |
| | 中英文 | T154 |
| 自用构建 | 作者日常使用的本机构建（5.7.9 自用构建一列） | T160（含"自用前须知"） |
| | `release-config` 构建（fuses、调试开关、asar 清单、产物扫描，不签名） | T161（含自用构建的产物） |
| | 许可证门禁第一层（每个 PR） | T006（M1a 起一直运行） |
| | Q35 的技术验证 | T105（通过：T162） |
| 发布（推迟） | 发布构建、Developer ID 签名、公证 | T180 |
| | 签名后冒烟、RC 标签 | T181 |
| | electron-updater（安装空窗、安装位置检查）、升级演练 | T183 |
| | 许可证门禁第二层、第三方声明 | T182 |
| 其他 | 防休眠（NFR-13） | T156 |
| | 安全边界说明（MAN-security-doc） | T160（自用前须知）、T157（完整版） |
| 退出标准 | ① MAN-S1、MAN-S2、MAN-S3、MAN-S4 | T173、T179 |
| | ② E2E-NFR2-retry、IT-NFR2-epoch | T172、T062 |
| | ③ E2E-NFR9-adapter-crash、E2E-NFR9-cli-crash、IT-NFR9-failpoints、IT-NFR9-crash-under-load | T172、T069、T121、T124 |

### 5.3 5.12.4 追溯矩阵：每条 P0 需求的验证用例由谁产出

对照 [5.12.4](design/12-milestones.md#5124-追溯矩阵m1-的全部-p0-需求)（设计 v1.2 的完整编号）。原先依赖"发布"的用例改指"发布（推迟）"组或 Q35 的结果（标 †）。拆成子编号的见 1.6。

| 需求 | 验证用例 → 产出任务 |
|---|---|
| AG-1 | MAN-compat → T066（`-claude`）、T113（`-codex`）；`license` 第一层 → T006；许可证门禁第二层 → T182 † |
| AG-2 | IT-auth-none、IT-K14-old-cli-auth → T063；UNIT-cli-resolver → T054（`-claude`）、T111（`-codex`） |
| AG-3 | E2E-new-session-agent → T093（`-claude`）、T144（`-codex`） |
| AG-4 | UNIT-capabilities → T053；E2E-new-session-before-first-message → T144 |
| AG-5 | UNIT-version-classify → T094；`testdata-scan` 的范围比对 → T064 |
| PS-1 | UI-layout → T152（外框 UI-shell 在 T118） |
| PS-2 | E2E-project-add-trust → T093；IT-trust-stale、IT-trust-rescan-before-prompt、IT-trust-settingsources → T068；COMPAT-untrusted-project → T066（`-claude`）、T113（`-codex`） |
| PS-3 | IT-session-archive → T240；IT-session-restore → T241；E2E-archive-cleanup → T153 |
| PS-4 | UNIT-index-status → T100；UI-sidebar → T081；E2E-next-needs-action → T153 |
| PS-8 | E2E-NFR1-5 → T091；IT-history-from-host → T062 |
| CP-1 | UNIT-composer-ime → T086；E2E-send-key-setting → T244；MAN-ime → T108 |
| CP-2 | E2E-image-paste → T145；E2E-file-ref → T142 |
| CP-3 | E2E-slash-commands → T244 |
| CP-4 | UNIT-tier-rules → T031；IT-config-unconfirmed → T068；E2E-full-access-native → T141 |
| CP-5 | IT-worktree-create → T124；E2E-S1 → T170 |
| CP-6 | PROP-queue-fifo → T048；IT-K10-steer-explicit-only、IT-K11-steer-idle-queued → T140；E2E-composer-steer-default → T242；IT-queue-edit、E2E-queue-edit → T149；E2E-NFR1-2 → T091 |
| CP-7 | PROP-interrupt-10s → T048；IT-K1-close-resume → T063；E2E-NFR1-2 → T091 |
| MS-1 | UI-stream-markdown、UNIT-md-injection → T082；UI-code-highlight → T143 |
| MS-2 | IT-thought-claude → T063；GOLD-A-codex-s02 → T110；COMPAT-claude-thinking → T066 |
| MS-3 | GOLD-A-tool-fields → T053（`-claude`）、T110（`-codex`）；UNIT-final-items、UNIT-grouping → T041；UI-stream-tools → T082；UI-stream-fold → T146 |
| MS-4 | GOLD-A-claude-s05 → T053；GOLD-A-codex-s05 → T110；IT-plan-entries → T063；UI-plan（含计划药丸）→ T143 |
| MS-5 | IT-K6-crash-resume、IT-K6-output-then-crash → T063；IT-K7-restartable、IT-K17-text-error → T112；E2E-error-guidance、IT-error-item → T226 |
| AP-1 | E2E-SEC-real-input、E2E-SEC-panel-arming、E2E-SEC-panel-numbering → T092；E2E-approve-enter-esc、E2E-reject-with-message → T093；MAN-keyboard → T077、T107（每个 Electron 大版本一次） |
| AP-2 | GOLD-A-option-map、UNIT-option-map → T095（`-claude`）、T110（`-codex`）；E2E-persistent-option-native → T093 |
| AP-3 | IT-notification-intent → T062；UNIT-notifier-no-actions → T250；MAN-notification → T101（`-spike`）、T254（`-product`） |
| AP-4 | E2E-NFR1-3 → T091 |
| AP-5 | IT-form、IT-plan-confirm → T068；E2E-question-panel → T093 |
| GT-1 | IT-git-diff-scopes → T120；IT-git-file-diff → T221；IT-git-status → T222；IT-git-snapshot-parity → T061；E2E-S3 → T171 |
| GT-2 | E2E-review-comment → T238（K9 已通过） |
| GT-3 | IT-git-stage → T121；IT-git-hunk → T228；E2E-turn-changes-undo → T132；E2E-SEC-revert-confirm → T238（K9 已通过） |
| GT-4 | IT-git-commit-push → T123；UI-review-commit → T233 |
| GT-5 | IT-worktree-check-rules → T125 |
| UI-0 | E2E-workspace-open → T153 |
| UI-2 | UI-settings → T151（`-agents`）、T147（`-general`） |
| UI-3 | UI-theme → T152 |
| UI-4 | E2E-shortcuts → T153；UNIT-composer-esc → T086 |
| UI-5 | UI-locale → T154 |
| UI-6 | MAN-ui6 → T152（`-shell`）、T148（`-full`）；UI-shell、UI-shell-narrow → T118；复刻核对 T106 |
| SEC-6 | E2E-SEC-egress → T092；宿主的 Seatbelt 外发检查 → T069（IT-host-egress-seatbelt） |
| SEC-8 | UNIT-policy-matrix → T031；UNIT-release-features → T023；IT-process-hygiene → T055；E2E-SEC-csp、E2E-SEC-real-input、E2E-SEC-privileged、E2E-SEC-fake-host、E2E-SEC-egress → T092；E2E-SEC-review-iso → T131；E2E-SEC-switches → T161；SMOKE-SIGNED-codesign-auth、SMOKE-SIGNED-no-weak-auth、SMOKE-SIGNED-cli-readonly、SMOKE-SIGNED-reattach、SMOKE-SIGNED-handshake-matrix、SMOKE-SIGNED-reject-fake-host、SMOKE-SIGNED-reject-weak-host → T181 †（Q35 通过时，T162 的 MAN-local-signed 在作者机器上覆盖其中的握手、重连和 `weak_auth`）；另有新增的 E2E-SEC-no-key-client、E2E-SEC-double-initialize、E2E-SEC-cli-fake-host → T092；IT-sys-peer-current、UNIT-sys-uniqueid → T021；IT-sys-peer-macos15、-macos26 → 每晚的 `security-peer`（T197、T211）；IT-devkey-launcher-only、IT-devkey-orphan-start → T030；UNIT-orphan-policy → T037；IT-host-orphaned → T062；UNIT-cli-host-verify → T045 |
| SEC-10 | IT-interaction-expire → T068；UNIT-digest-jcs → T010 |
| NFR-1 | E2E-NFR1-1、E2E-NFR1-2、E2E-NFR1-3、E2E-NFR1-4、E2E-NFR1-5 → T091；连续 20 次全绿 → T099（本机，1.8） |
| NFR-2 | E2E-NFR2-retry → T172；IT-NFR2-epoch → T062（决策表在 T024） |
| NFR-4 | E2E-SEC-egress → T092；代码审查"宿主只访问 npm 仓库" → T056 的评审 |
| NFR-5 | MAN-compat → T066、T113；`testdata-scan` 的范围比对与取值检查 → T064、T095 |
| NFR-6 | PERF（5.9.6）→ T047、T061、T078、T155；SP-6 → T103、T108 |
| NFR-7 | IT-degrade-steering → T140；IT-degrade-plan、IT-degrade-thinking → T243 |
| NFR-8 | E2E-single-instance、E2E-quit-confirm → T090；SMOKE-SIGNED-reattach → T181 †，或 Q35 通过时 T162 的 MAN-local-signed †；MAN-upgrade → T183 †；自用构建手动替换时的待升级路径 → T160（E2E-selfuse-replace） |
| NFR-9 | E2E-NFR9-adapter-crash、E2E-NFR9-cli-crash → T172；IT-NFR9-failpoints → T069（`-core`）、T229（`-git`）、T124（`-worktree`），T172 核对全部子编号；IT-NFR9-crash-under-load → T069 |
| NFR-10 | IT-migrations → T025；IT-n-minus-1-cli → 第二个发布版起（不在本计划，登记为"发布（推迟）"之后） |
| NFR-11 | IT-six-sessions-shared-adapter → T069；E2E-six-sessions → T172 |
| NFR-12 | UNIT-redaction → T028 |
| 第 8 节合规 | MAN-compat 报告里的配置哈希对比 → T066、T113（T003、T102 也做） |

### 5.4 规避清单与其他编号

对照 [5.6.9](design/06-agent-driver.md#569-已知问题的规避清单) 与 [5.9.4](design/09-testing.md#594-端到端测试与-nfr-1-验收)、[5.9.10](design/09-testing.md#5910-测试编号与人工验证清单)。

| 来源 | 用例 → 任务 |
|---|---|
| K1 | PROP-turn-single-prompt → T048；IT-K1-close-resume → T063；假 agent 的全局不变式 → T051；GOLD-A-claude-s06 → T053；GOLD-A-codex-s06 → T110 |
| K2 | GOLD-A-codex-s04、GOLD-A-codex-s04b → T110；IT-K2-reject-ends-turn → T112 |
| K3 | GOLD-A-codex-s07 → T110；IT-K3-late-output → T112；PROP-turn-snapshot-immutable → T041；GOLD-B-codex-s07 → T113 |
| K4 | IT-K4-cancel-pending-approval → T112 |
| K5 | GOLD-A-claude-s07 → T053；IT-K5-withdraw → T063 |
| K6 | GOLD-A-claude-s07b → T053；IT-K6-crash-resume、IT-K6-output-then-crash → T063 |
| K7 | IT-K7-restartable → T112 |
| K8 | GOLD-A-claude-s09 → T053；IT-history-from-host → T062 |
| K9 | IT-K9-autonomous → T063；PROP-autonomous-dequeue-guard → T041 |
| K10、K11 | IT-K10-steer-explicit-only、PROP-steer-only-prompting、IT-K11-steer-idle-queued → T140；E2E-composer-steer-default → T242 |
| K12 | GOLD-A-codex-s05 → T110；IT-K12-plan-confirm-idle → T112；PROP-prompt-inflight-no-end → T048 |
| K13 | UNIT-realpath → T054；IT-K13-echo-cwd → T055 |
| K14、K15 | UNIT-version-classify → T094；UNIT-cli-resolver → T054（Codex 样例 T111）；IT-K14-old-cli-auth → T063 |
| K16 | GOLD-A-claude-s01 → T053；UNIT-redact-auth-status → T028 |
| K17、K18 | GOLD-A-codex-s10x → T110；IT-K17-text-error、IT-K18-upstream-retry → T112 |
| K19 | GOLD-A-unknown-enums → T053；IT-K19-unknown-kind-privileged → T063 |
| K20、K21 | IT-K20-reclaim → T111；IT-K21-reap-group → T008；COMPAT-claude-close-running → T066 |
| K22、K24、K25 | GOLD-A-claude-s03、GOLD-A-claude-s02c、UNIT-capabilities-plan → T053；GOLD-A-codex-s05 → T110 |
| K23 | 不测（5.6.9） |
| K26 | IT-K26-client-info → T055 |
| K27、K28 | UNIT-acp-unhandled、UNIT-acp-detach → T050 |
| 端到端 | E2E-S1、E2E-S2 → T170；E2E-S3、E2E-S4 → T171 |
| 人工清单 | MAN-S1、MAN-S2、MAN-S3、MAN-S4 → T179（检查表 T173）；MAN-keyboard → T077、T107；MAN-ime → T108；MAN-notification → T101、T254；MAN-tcc → M2 的 SP-10（不在本计划）；MAN-ui6 → T152、T148；MAN-upgrade → T183 †；MAN-node-notarize → T180 †；MAN-compat → T066、T113；MAN-security-doc → T157 |
| 其他 | 差分测试 → T072；GOLD-B → T065、T066、T113；兼容报告校验 → T064 |

### 5.5 5.13 待定问题由谁负责

对照 [5.13.1](design/13-open-issues.md#5131-待定问题)。只列"仍待定"的项。

| # | 何时定（5.13） | 负责任务 |
|---|---|---|
| Q2 | M1b 开始前 | T101（不通过：T158） |
| Q7 | 实现时；上游 | T095；向上游反馈由用户决定（第 6 节） |
| Q8 | Claude 部分已关闭（T003）；Codex 部分在 M1b Codex 之前 | T102；复核 T066（6 个会话）、T113；后备 T119（T057 不触发） |
| Q10 | M1a | T041；验证 T063（IT-K9-autonomous）、T066（真实录制） |
| Q16 | M1b | T026、T027（参数可覆盖）、T033（记录订阅模式）、T174（复核） |
| Q17 | M2 | 不在本计划；M1b 的清除入口在 T127、T147 |
| Q18 | M1a | T094 |
| Q19 | M1a（Claude）、M1b（Codex） | T054、T111 |
| Q20 | M1b 发布任务 | T183 † |
| Q21 | SP-10（M2 前） | 自用前须知里的警示 T160、完整说明 T157；disclaim 评估在 M2 |
| Q23 | M1b | T123 |
| Q24 | M1a 起 | T021（作者机器上记作 IT-sys-peer-current，2026-11-02 起不适用，D2）；每晚在 macOS 15、26 的 runner 上跑（T197、T211）；发布前的检查 T181 † |
| Q25 | M1b | T102（初查）、T110（未知取值按 full_access）、T113（实测） |
| Q26 | M1a | T077；Electron 升级后随 MAN-keyboard 复测（T107） |
| Q27 | M1a | T092 |
| Q28 | M1a 兼容套件 | T064（剧本）、T066（结论）、T157（写进说明） |
| Q29 | M1b 开头 | T104（不通过：T139） |
| Q30 | 改用隔离模式之前 | 不在本计划；兼容套件按 U-R4 用真实配置，报告记录运行模式（T064）；隔离的 `CODEX_HOME` 在 Q30 之后才考虑（P-14） |
| Q31 | M1b Codex 提取层 | T102（初查）、T110 |
| Q32 | M1a（快照档）、M1b（仓库档写操作、LFS） | T061、T229 |
| Q33 | 闸门不达标时 | T079 |
| Q34 | M1a 兼容套件（Claude）、M1b（Codex） | T064、T066、T113；结论写进 T157；需要调整扫描范围时另开缺陷修复任务改 T035 |
| Q35 | M1b 技术验证 | T105（通过条件含私钥隔离；通过：T162）。设计 v1.3 已更正：退化模式下 CLI 照常只读接入，Q35 的收益是 NFR-8 成立、UI 和 CLI 都按签名身份校验宿主 |
| Q36 | T106 | T106；结论影响 T084 的侧边栏宽度 |
| Q37 | T106；T152 之前 | T106、T152 |
| Q38 | T106 | T106；需要显示时另开任务 |
| Q39 | T106；T244 之前 | T106、T244 |
| Q40 | T106 | T106；结论落到 T082、T086、T131、T145 |
| Q41 | 安全工程师已附条件确认（v1.2 落实）；剩下 Codex 的数字键是否"选中即提交" | T106；安全确认的 6 条落在 T031、T077、T083、T092、T093、T130、T131、T140、T250（2.7） |
| SP-4b #7 | Claude 已有结论（T003，设计 5.8.4、5.6.8）；Codex 在 M1b 之前 | T038（血缘信号的期望）、T055（回收）、T066（COMPAT-claude-close-running）；T102（Codex） |
| Q42 | 升级 claude-agent-acp 到 0.93 及以上之前 | 安全评审与宿主拦截另开任务；T066 只把 0.93 当候选版本跑 |
| Q43 | M1a | T008（采样）、T063、T066（COMPAT-claude-resume-procs） |
| SP-4b #6 | 已实测（T021） | 普通读取会装入 `SCM_RIGHTS` 的 fd；改用 `recv_closing_fds`（T021），宿主、原生扩展、CLI 的读路径分别在 T030、T073、T045 接入 |

### 5.6 契约冻结清单

对照 [5.12.5](design/12-milestones.md#5125-契约冻结清单)。

| 组 | 内容 | 任务 |
|---|---|---|
| 第 1 组 | ① `initialize` 与绑定信道的证明（v1.3：`dev_key` 只接受拉起宿主的进程） | T012、T021、T030、T073 |
| | ② `stream/subscribe` 的 `epoch` 与重置 | T012、T014、T033 |
| | ③ `history/page` 的游标 | T012、T026 |
| | ④ `item.delta` 的 `field` 与 `output_state` | T017、T041 |
| | ⑤ 完整摘要与 RFC 8785 | T010 |
| | ⑥ 要批准的内容不截断 | T017、T042 |
| | ⑦ 策略语义（档位、信任门控、输入证据（v1.4：数字键 `digit`）、未知 kind） | T031、T044 |
| | ⑧ ShellAPI | T070、T071、T076、T077、T134 |
| | ⑨ 宿主启动契约 | T023 |
| 第 2 组 | 时间字段、`final_item_ids`、活动组、`ToolCall` 字段与必填表、晚到输出、信任与 `project_config`、`confirm_config`、快照与 diff 的字段、`Option.effect` 的新字段、错误 reason 与 notice code、`ui/navigate`、`host/status.pid`、schema 注解与视图格式；v1.4 的 `SessionSummary.pending_kind`、`queue.updated` 条目的 `content`、`session/queue_edit` 的 `ops`；v1.5 的 `reply_to` | T010、T011、T012、T013、T014（实现分布在相应的宿主任务；`queue_edit` 在 T149） |
| 第 3 组 | 审查文档、仓库档写与用户档、Codex 提取层、安装空窗与签名后冒烟与许可证第二层、`pathForFile` | T131、T121、T123、T110–T112、T181–T183 †、T142 |
| 机制 | `released/v1-m1a.json`、`schema-compat`、ShellAPI 快照 | T016 |

### 5.7 CI 作业

对照 [5.1.6](design/01-repo-build-ci.md#516-ci-流水线)。全部经 `cargo xtask ci <作业>` 执行，T197 起在 GitHub Actions 上跑（1.8）。

| 作业 | 建立 | 扩充 |
|---|---|---|
| `pr`、`nightly`（组合作业） | T001 | 各作业建立时登记进去 |
| `rust` | T001 | T022、T023（无特性运行）、T053、T065（金样例） |
| `protocol` | T015 | T072、T016 |
| `ts` | T001 | T015、T070 |
| `ui` | T118 | 各界面任务 |
| `license` | T001 | T006；第二层 T182 † |
| `testdata-scan` | T002 | T052、T064 |
| `e2e` | T090 | 各端到端任务 |
| `release-config` | T161 | — |
| `security-peer`（原名 `security-macos14`） | T021、T211 | 每晚在 `macos-15`、`macos-26` 上跑；本机运行时只记作 IT-sys-peer-current（不适用，D2） |
| `compat-framework` | T064 | — |
| `codex-drift` | T114 | — |
| `release` | T181 † | — |
| 每晚的其他检查（差分测试、性能测量，只记录） | T072、T047 | T061、T078、T155、T219 |
| `perf` | T117 | T191；T219 起每晚在 runner 上只记录 |
| 本机执行的约束（1.8：干净检查、机器级锁、逐编号结果清单、e2e 产物哈希、性能历史入库） | T001（UNIT-ci-summary、UNIT-ci-lock） | T002（里程碑退出读入库的结果清单）、T090（产物由当前提交构建）、T047（性能历史） |

### 5.8 界面复刻：F3 定为进 M1 的元素

对照用户决定 F3（`docs/meetings/2026-10-19-ui-fidelity/minutes.md`）和设计 v1.4。

| 元素 | 设计 | 任务 |
|---|---|---|
| 运行中的转圈、未读蓝点、"等待批准"与"需要用户输入"的文字标签 | 5.7.4 侧边栏；`SessionSummary.pending_kind` | T081（界面）、T034（计算）、T011（类型） |
| 发送按钮的三种状态 | 5.7.4 输入框 | T086 |
| 排队消息的预览、编辑、插话 | 5.7.4 排队消息；5.3.4 `session/queue_edit` | T086（预览、暂停与继续）、T149（编辑与插话）、T140（插话的宿主路径） |
| 计划药丸"第 n / m 步" | 5.7.4 计划 | T143 |
| 回合末尾的改动卡片 | 5.7.4 回合改动卡片 | T132 |
| 审查面板的文件树和底部的整组操作 | 5.7.5 审查面板 | T232（文件树）、T130（整组操作） |
| 窄窗口时的行为 | 5.7.4 三栏与尺寸 | T084 |
| 半透明侧边栏 | 5.7.4 窗口与顶栏 | T152（`vibrancy` 与回退）、T147（设置项） |
| toast 的位置 | 5.7.4 其他 | T081 |

仍是 P1（M2）的，设计只预留位置，本计划不派任务：内置终端抽屉（UI-1）、摘要卡片、侧边栏搜索、Activity 视图、组织和排序菜单、置顶分组、不属于项目的"聊天"分组。ChatGPT 的全局导航栏不做。

## 6. 需要用户参与或提供的事项（按时间顺序）

| # | 时间点 | 事项 | 任务 | 用户要做什么 |
|---|---|---|---|---|
| 1 | `gate/plan` 时 | 确认任务顺序和粒度；是否、以谁的名义向 claude-agent-acp 反馈 Q7 和 K19（也可以在 T053 之后再定）；知悉 T099、T179 会列出本机替代不了的缺口，届时确认 | — | 回复决定 |
| 2 | M1a W0 | Q8（Claude）并发剧本，消耗少量额度（U-R5 已许可） | T003 | 知悉运行时段 |
| 3 | 一直有效 | T160 交付之前，不用开发构建在真实项目上运行真实 agent（1.10） | — | 遵守 |
| 4 | T066 之前（约 W8） | 在 `.private/` 里建本机敏感词清单：Codex 网关的域名、用户级 MCP 服务器和 hooks 的名称、组织名、本机项目路径等 | T052、T066 | 建清单并维护 |
| 5 | M1a W8 | MAN-keyboard：用实体键盘确认 Enter 批准、Esc 拒绝、输入法选词不触发（约 10 分钟） | T077 | 亲自操作 |
| 6 | M1a W8 | 测量闸门在作者机器上弹窗运行约 20 分钟；不达标时 ADR-03 的修订要用户确认 | T078、T079 | 运行期间不操作机器；必要时确认修订 |
| 7 | M1a W9 | 真实 Claude 的兼容套件（思考流剧本用 sonnet 或 opus，额度高于 T003；v1.3 加了 6 个会话、关闭时有命令运行、多次 resume 三个剧本）；入库前抽查录制和报告；运行受阻时决定 M1a 是否先退出（K12） | T066 | 知悉额度；抽查；必要时决定 |
| 8 | M1a 期间任意时间，T150 之前 | SP-10：helper 申请通知授权（会弹系统授权框），观察通知和点击跳转 | T101 | 在场点"允许"，确认现象 |
| 9 | M1a 期间任意时间，T111 之前 | Q8（Codex）并发剧本，消耗额度；运行前自己备份 `~/.codex/config.toml` 和 `hooks.json`（仓库外，0600），运行后看差异报告（新增的 `[projects]` 信任项单独列出），决定保留还是恢复 | T102 | 备份、知悉额度、决定 |
| 10 | T005、T073 合并后任意时间 | Q35：在专用钥匙串里建代码签名证书（或用免费 Apple ID 登录 Xcode 后把身份迁入专用钥匙串），设置钥匙串密码，验证时按提示输入；通过后设计与 ADR-05 的补充要用户确认 | T105、T162 | 在场操作；确认修订 |
| 11 | M1a 退出 | 在作者机器上连跑 20 次加 5 次降速变体，可能要几个小时；确认本机替代不了的缺口（对端校验和 CI 负载下的稳定性已由 runner 覆盖，见 1.8）；M1a 同步会 | T099 | 运行期间不操作机器；确认缺口；参会 |
| 12 | M1b 开始前（T106 之前） | 补截暗色主界面截图，以及 ui-spec 7.3 中需要截图核对的几项（会话行尾的时间与 diff 统计、回到底部按钮、运行中输入框有内容时的发送按钮），放在主仓库的 `.private/references/`（T106 的子 agent 只读） | T106 | 截图 |
| 13 | M1b B1 | 新的 Electron 大版本上做 MAN-keyboard | T107 | 亲自操作 |
| 14 | M1b B1 | 自用构建交付：读"自用前须知"；之后只用自用构建处理真实项目；共存测试会同时运行两种构建 | T160 | 阅读；遵守 |
| 15 | M1b B2 | 无：SP-6 场景 1–4、7、8 和 Q29 的测量改在 GitHub runner 上跑（v1.3.86） | T103、T104 | — |
| 16 | M1b B3 | 流式输出期间用拼音输入（约 15 分钟）；浸泡改在 runner 上（v1.3.86） | T108 | 亲自输入 |
| 17 | M1b | 真实 Codex 的兼容套件，消耗额度；运行前备份配置；入库前抽查录制和报告 | T113 | 备份、知悉额度、抽查 |
| 18 | M1b（可选） | Q23：用作者自己的 SSH agent、GPG 签名配置手动验证一次提交和推送 | T123 | 可选 |
| 19 | M1b | MAN-notification 在产品里复核一次 | T254 | 确认现象 |
| 20 | M1b | 第一次 MAN-ui6：外框、token、两种主题，与本机 Codex 并排比对 | T152 | 比对并给意见 |
| 21 | M1b 后段 | 第二次 MAN-ui6：全量并排比对，结果交 T148 修正 | T148 | 比对并给意见 |
| 22 | M1b（建议） | 审阅安全边界说明 | T157 | 审阅 |
| 23 | M1b 后段 | 作者自用一段时间后，授权子 agent 只读统计本机日志 `~/Library/Logs/cupper-local/` 里的订阅记录 | T174 | 授权 |
| 24 | M1b 退出 | 作者用自用构建、两种 agent 按检查表走完 S1–S4（真实额度，约半天）；确认缺口；M1b 同步会 | T179 | 亲自完成、确认、参会 |
| 25 | 用户开通 Apple Developer Program 之后 | Developer ID Application 证书、App Store Connect API key、Team ID；发布环境与密钥；确认 bundle id 前缀（Q5 的最后机会）；MAN-node-notarize、MAN-upgrade 的演练；大范围公开前确认政策边界（ADR-11 第 5 节、PRD 第 8 节） | T180–T184 | 提供证书与凭据、配置、决定发布 |

## 7. 风险与应对

### 7.1 关键路径与大任务

| 风险 | 应对 |
|---|---|
| R1 M1a 的关键链（宿主核心到 e2e）上 L 任务占多数，桌面链、兼容链只差 1；任何一个 L 超期都会推迟 M1a | 关键链上的任务优先派发、优先评审；brief 写清接口和验收；T043 用进程内驱动替身，T055 直接驱动 `AgentRuntime`，T084 与 T080 并行，减少互相等待；T076 用 TS mock 宿主做闸门的预测量 |
| R2 L 任务实际超出 1,500 行 | 子 agent 超出时先汇报，按表后注里的拆分点拆 |
| R3 冻结前契约的反复修改波及 TS 生成、host-client 和界面 | 1.3 的规则；生成物一致性检查一直开着；评审时编排者逐条看契约差异 |
| R4 共享热点的合并冲突 | 1.5 的约定；编排者按波次合并，同一波内先合关键链上的任务 |
| R5 不稳定用例到退出时才集中暴露 | 每个任务的新用例连跑 10 次（1.2）；集成测试按主题拆开、依赖一满足就派发；T099 按 M 估，不稳定用例的修复另开 fix 任务 |
| R6 人工项集中在 M1b 后段（MAN-S1–S4、两次 MAN-ui6、T174 的日志） | T173 的检查表在 M1b 开头写好；第 6 节的时间点提前约 |

### 7.2 外部条件

| 风险 | 应对 |
|---|---|
| R7 没有远端：最低支持版本上的对端校验覆盖不到，CI 负载下的稳定性也测不到 | 2026-10-26 起有了 GitHub 远端，由 runner 覆盖（1.8）；2026-11-02 GitHub 停用 macOS 14 的 runner，最低支持版本随之提到 15 |
| R8 本机 CI 占用作者机器：20 次加 5 次降速变体、8 小时浸泡、e2e 全集都需要机器空闲；几个子 agent 同时跑会互抢 CPU | 第 6 节提前约时段；e2e、`ui`、性能、nfr1 类作业由机器级锁串行（1.8） |
| R9 截图基线随系统或 Chromium 升级整体漂移 | 1.8 的固定渲染因素；Chromium 版本严格比对，macOS 不同只提示（v1.3.69，T197：runner 与作者机器上的基线逐字节相同），有像素差异才在 runner 上重新生成，经 PR 单独评审差异 |
| R10 真实 CLI 的额度和稳定性：Codex 走自定义网关、常过载（SP-1），结果可能"不确定" | 最便宜的模型、限定剧本；"不确定"允许有上限地重跑（T066 的注）；K12 给出 M1a 的退路 |
| R11 Apple 账号推迟，发布组整体悬空；Electron 大版本在开发期间更替 | 已按 v1.1 移出 M1b；T182 不需要账号，可以按需提前；T107 在 SP-6 前跟进 Electron，之后按 5.10.6 的节奏 |
| R12 以后建远端时，历史里可能有个人信息，公开仓库的 Actions 可能被外部贡献者利用 | 1.8"以后建远端时"一行的清单 |
| R13 安全工程师对请求面板的按键规则附了条件（设计 Q41） | 已附条件接受，条件在 v1.2 落到任务（2.7）；剩下的只是复刻度问题：Codex 的数字键是否"选中即提交"，由 T106 核对 |
| R14 Codex 客户端在开发期间改版，复刻的基准变化 | 以 R06 记录的版本（26.1013）为基准；T148 按当时本机的版本再比对一次，差异由编排者决定是否跟进 |

### 7.3 检查点不通过时的返工范围

| 检查点 | 结果 | 返工范围 |
|---|---|---|
| K2 测量闸门（T078） | 不达标 | T079（L）；T075、T076 的数据连接改由 utilityProcess 持有；T077 的输入证据改为经主进程转发或按 `command_id` 下发一次性证据；T030 加票据认证；协议附加 `auth/delegate` 和 `auth: ticket`；T090 的断连钩子改接；T016 推迟到 T079 之后；ADR-03 与 5.8.1 修订并经安全评审。ui-core（T080–T085）只依赖 ShellAPI 和 HostPort，不受影响 |
| K1 Q8（Claude，T003） | 不通过（K1 已通过，这一行不再适用） | T057（M）；T055 的路由加串行闸门或改每会话一个进程；T069 的 IT-six-sessions-shared-adapter 改为断言串行下不串话；NFR-11 变成"6 个会话同时存在、prompt 轮流"；S1（两种 agent 各一个会话）不受影响 |
| K6 Q8（Codex，T102） | 不通过 | T119（S 或 M）；T111 的路由；T172 的 E2E-six-sessions 的期望 |
| K12 首批真实录制（T066） | 受阻 | 用户决定 M1a 是否先退出；若先退出，T066 移到 M1b 第 1 波，B 层的真实录制和 MAN-compat-claude 的登记改为 M1b |
| K9 Q29（T104） | 不通过 | T139 替代 T131（同为 L）；E2E-SEC-review-iso 标为不适用，审查视图改为主文档里没有 HTML 写入点的 React 渲染；T171 的 S3 走 T139 |
| K5 SP-10（T101） | 不通过 | T158 替代 T250、T251 的宿主通知部分；宿主只写通知意图，通知只在 UI 运行时出现；T170 改依赖 T158 |
| K8 SP-6（T103、T108） | 有不达标项 | T159（规模待定，按报告拆）；只有部分指标不达标时 T152 照常进行；冷启动或内存经应用层优化仍不达标时，按 ADR-03 的改变条件讨论，最坏情况影响整个桌面端 |
| K7 Q35（T105） | 通过 | 派发 T162（L），之前由编排者补 5.7.9、5.8.1 和 ADR-05（用户确认），写清私钥位置、签名要求串和负面矩阵。收益（设计 v1.3 的 Q35）：NFR-8 成立，UI 和 CLI 都按签名身份校验宿主。受影响：T160（自用构建改走 `codesign` 认证，身份和数据目录不变）、T045（CLI 改按本机签名要求校验宿主，编进去的 cdhash 可以保留）、T073（签名要求来自本机配置）、T157（认证方式一节）、T174（日志里的 Team ID 要脱敏） |
| K7 Q35（T105） | 不通过 | 维持退化模式，实际影响只有两点：NFR-8 的"界面崩溃不影响会话"不成立（UI 崩溃后需要重启宿主）；每次手动替换 App 都要重新确认 TCC 授权。CLI 照常按 uid 只读接入，写操作经 UI 的原生确认提权；自用构建的 CLI 按编进去的 cdhash 校验宿主（5.8.1）；"安装命令行工具"照常提供。"本地鉴权较弱"标记常驻，自用前须知与 T157 写明退化认证的实际含义；不提供任何把密钥存进文件或钥匙串的"便利"做法；T162 不派发 |

## 8. 已定与待处理

### 8.1 已定

v0.1 第 8 节的 P-1 至 P-15，编排者已裁定（[P02 的任务书](tasks/P02-plan-revision/brief.md)）；v0.2 的 P-16 至 P-19 由设计 v1.3 处理，P-20 已裁定（[第 2 轮任务书](tasks/P02-plan-revision/brief-r2.md)）；v0.3 的 P-21 已由编排者处理；v1.1 的 P-22 由编排者修订 ADR，P-23 由安全工程师确认。

| # | 问题 | 裁定 | 落点 |
|---|---|---|---|
| P-1 | 契约冻结的时机 | T016 排在测量闸门 T078 之后，并依赖 T081–T083（含拆出的 T085）；冻结前生成物一致性检查一直开着；5.12.5 的措辞由编排者改为"冻结时机见 `03-plan.md`" | 1.3、T016 |
| P-2 | CI 的托管 | 用户定 U-P1"先不建远端"；本机执行，统一入口 `xtask ci`。v1.3.65 改为 GitHub 公开仓库、Actions 托管，统一入口不变（`docs/meetings/2026-10-26-github-remote/`） | 1.8、全部任务的验收、T099、T179、T197 |
| P-3 | 用例编号不规整 | 设计里的编号统一成完整写法（设计 v1.2 已改），trace-ids 只做精确匹配；截图回归用 `UI-` 前缀 | 1.6、T002；设计 5.6.9、5.9.4、5.9.10、5.10.7、5.12.2、5.12.3、5.12.4 |
| P-4 | 首次发布前表结构怎样变 | T160 之前只改 `0001`；迁移框架允许测试注入脚本；T160 之后每次改表结构都附样例数据库和迁移用例。v1.3.86：样例库、通用用例和已发布脚本的锁定由 T223 补，用户安装自用构建之前合并 | T025、T160 的注、T223 |
| P-5 | 自用构建的种类 | 单独一套身份与数据目录（`dev.cupper.app.local`、`cupper-local/`、`cupper-local://`），`dev-auth` 开、`test-harness` 关，打包与 fuses 同发布，ad-hoc 签名并开启 hardened runtime，只加 `disable-library-validation`；设计 5.7.9 已加一列，5.12.3 已同步 | T160、T161；设计 5.7.9 |
| P-6 | 设置页"存储"和"安装命令行工具"没有接口 | 附加式实现：`install_cli` 放进 `PrivilegedAction`，默认 `~/.local/bin`，先检查 App 在"应用程序"文件夹里；第 2 轮更正：退化模式下 CLI 照常按 uid 只读接入，入口不隐藏；存储用量 scope 为 read；清除快照对象 scope 为 privileged 并经原生确认。具体名字在写 T127、T147 的 brief 时补进设计（v1.3.88 写 T127 的 brief 时补上：`host/storage`、`host/purge_snapshots`、`policy/describe` 的 `purge_snapshots`、`PrivilegedAction` 的 `purge_snapshots`） | T127、T147 |
| P-7 | Q8 后备与"没人用的代码" | 做成条件任务；trace-ids 支持"不适用（Kx 已通过）" | 1.6、1.7、T057、T119 |
| P-8 | 几项工作没有落到里程碑 | 维持 v0.1 的归属：`xtask host-bundle` 在 T005，`codex-drift` 在 T114，`tools/rec-shape-diff` 在 T064 | T005、T064、T114 |
| P-9 | `--test-config` 的写法 | 只经 stdin 的启动载荷传入 | T023 |
| P-10 | 晚到输出在 M1a 没有进程级用例 | M1a 不造 claude 形态的合成用例；进程级用例在 T112 | T041、T044、T112 |
| P-11 | E2E-SEC-switches 的位置 | 放在 T161；T161 同时扫描自用构建的产物 | T161 |
| P-12 | "M1a 早期"产出 B 层录制 | B 层运行器先用假 agent 的录制（T065），真实录制在 T066；补上 T066 的通过条件和受阻时的用户决定 | T065、T066、K12 |
| P-13 | 许可证门禁第一层出现两次 | 维持原样：一个任务 T006，M1b 只是继续运行 | T006 |
| P-14 | 真实 Codex 运行改写 `~/.codex/config.toml` | 用户运行前自己备份（仓库外，0600），运行后报告差异，由用户决定保留还是恢复；子 agent 不改用户配置；Q30 确认刷新令牌不轮换之后才考虑隔离的 `CODEX_HOME` | 1.10、T102、T113、第 6 节 |
| P-15 | 安全边界说明的归属 | 分两步：T160 附"自用前须知"，T157 留在 M1b 末尾补 Codex 部分和 Q28、Q34 的结论；T160 之前不用开发构建在真实项目上跑真实 agent | 1.10、T157、T160 |
| P-16 | 5.9.10 仍写 `pending-ids.toml` | 设计 v1.3 已改为 `tests/ids.toml` 与自动推导 | 1.6、T002 |
| P-17 | 设计里关于 CI 的措辞按远端写 | 设计 v1.3 的 5.1.6、5.9.1、5.12.2 已改为没有远端时按本机执行 | 1.8 |
| P-18 | 5.8.1、Q22、5.4.1 没跟上自用构建 | 设计 v1.3 已补四种构建的目录清单，并更正 5.8.1、Q22 | T160、第 6 节 |
| P-19 | `dev_key` 绑定拉起宿主的父进程 | 采纳，设计 v1.3 的 5.8.1：用 `p_puniqueid` 比对，启动时 ppid 为 1 就退出，只限 `dev_key`，父进程退出后进入"孤立"状态 | T021、T030、T037、T062 |
| P-20 | T106 读参考图 | 由子 agent 执行；brief 写明主仓库里参考图的路径 `.private/references/`，只读不改；只产出文字规格，参考图不复制进 worktree、不入库，规格里不嵌入图像（v1.1：T106 改为复刻核对，仍按这条执行） | T106、1.11 |
| P-21 | 改了 5.7.9 的 Fuses 格，`02-design.md` 头部的版本说明没有改 | 编排者已处理（2026-10-19）：v1.3 的说明补了一句，5.7.8 的 Fuses 括注改为"e2e 构建和自用构建关闭" | 设计 v1.3 |
| P-22 | ADR-03、ADR-07 与设计 v1.4 不一致 | 编排者已修订（2026-10-19）：ADR-03 改写输入保护一条并追加"界面复刻修订"；ADR-07 第 4 条改写默认行为 | ADR-03、ADR-07 |
| P-23 | 请求面板的真实输入规则与两处有意保留的差异，待安全工程师确认 | 安全工程师"附条件可以"（2026-10-19）：数字键直接提交接受，两处差异理由成立；附加的 6 条写进设计 v1.5 和本计划 v1.2（2.7） | T031、T077、T083、T092、T093、T130、T131、T140、T250 |

### 8.2 仍待处理

| # | 问题 | 涉及 | 建议 | 何时需要定 |
|---|---|---|---|---|
| P-24 | PRD 界面页 `docs/01-prd-ui.html` 上标"待 D04"的各处，设计 v1.4 已定（agent 标识与选择器的位置、"撤销"、审批面板的自由输入、选项菜单、推荐徽标、⌘.、"不再询问"、通知按钮）；另有一处不同：页面的左栏按 340 画，设计取 288（Q36） | `docs/01-prd-ui.html` | 下次修订页面时同步 | T106 之后 |

## 9. 进度

任务合并后由编排者打勾（[`00-process.md`](00-process.md) 的任务生命周期第 4 步）。条件任务在不需要时标"不适用"。

**M1a**

- [x] T001 仓库与工程骨架、本机 CI 入口
- [x] T002 用例编号登记与 trace-ids
- [x] T003 技术验证：Q8（Claude）、Q9、SP-4b #7 与版本复核
- [x] T004 xtask runtime-pack 与运行时清单
- [x] T005 xtask host-bundle
- [x] T006 许可证门禁第一层
- [x] T007 桌面主进程 II-b：退出确认与重启宿主
- [x] T008 驱动层 II-b：适配器的生命周期
- [x] T009 驱动层 II-c：能力与状态
- [x] T010 协议基础：分帧、信封、ID、错误码、规范 JSON 与注解
- [x] T011 协议事件目录 I：事件基础、领域类型与索引流
- [x] T017 协议事件目录 II：会话流、条目、ToolCall 与交互请求
- [x] T012 协议方法 I：方法基础、握手与流
- [x] T018 协议方法 I-b：项目、agent、会话与交互
- [x] T013 协议方法 II：git、文件、设置、认证、诊断与测试
- [x] T014 协议视图与同步规则
- [x] T015 schema 导出与 TS 生成链
- [x] T016 契约冻结
- [x] T020 cupper-sys I：进程与系统信息
- [x] T021 cupper-sys II：对端校验与代码签名
- [x] T022 宿主核心骨架 I：时钟、纯核心框架与静止屏障登记
- [x] T023 宿主核心骨架 II：启动契约、注入点与故障点
- [x] T024 存储 I：写线程、读池与持久性
- [x] T025 存储 II：表结构、迁移与升级器
- [x] T026 存储 III：流、检查点、回合快照与历史
- [x] T027 存储 IV：blob、原始帧与保留清理
- [x] T028 日志与脱敏
- [x] T039 网关 I-b：密钥认证与双向证明
- [x] T030 网关 I：连接、握手与本地认证
- [x] T031 策略
- [x] T032 命令账本
- [x] T019 网关 III：订阅、历史与发送合并
- [x] T029 网关 IV：blob 上传与下载
- [x] T033 网关 II：分发、订阅、历史与 blob 传输
- [x] T034 索引 actor 与项目信任
- [x] T035 项目信任扫描：范围、摘要与状态
- [x] T036 设置
- [x] T059 宿主生命周期 II：监护、孤立、自检与清理
- [x] T037 进程监护与宿主生命周期
- [x] T038 CLI 提权 I（宿主侧）：状态与授权
- [x] T040 会话纯核心 I：驱动接口与队列
- [x] T048 会话纯核心 I-b：回合状态机
- [x] T058 会话纯核心 II-b：自发回合判定与组合
- [x] T041 会话纯核心 II：自发回合、合并器与最终回答
- [x] T042 交互代理纯核心
- [x] T088 会话 actor I-b：交互接线
- [x] T089 会话 actor I-c：载入与恢复
- [x] T043 会话 actor I：创建、发送、中断与持久化
- [x] T044 会话 actor II：档位、越权、崩溃与晚到输出
- [x] T049 cupper-cli I-b：Mirror 与客户端同步状态机
- [x] T045 cupper-cli I：客户端库与 Mirror
- [x] T046 cupper-cli II：命令行
- [x] T047 test-harness 测试接口与静止屏障
- [x] T050 驱动层 I：传输、线路分接与 ACP 连接
- [x] T051 假 agent：剧本模式与 persona
- [x] T052 录制格式、SP-1 录制转换与敏感信息扫描
- [x] T053 Claude 提取层、能力提取与 A 层金样例
- [x] T054 CLI 发现：可信 PATH、CLI 解析与环境变量规则
- [x] T055 驱动层 II：AgentRuntime 核心与宿主组装
- [x] T056 运行时安装器 I：复制、原子提交与自检
- [ ] T057 （条件）Q8 后备：同一种 agent 的 prompt 全局串行（K1 已通过，不触发）
- [x] T060 Git 服务 I：GitCmd 与三档类型
- [x] T061 Git 服务 II：快照档与回合快照
- [x] T186 Git 服务 II-b：LFS 实测、快照的性能与回合前后的配置指纹
- [x] T062 宿主集成测试 I：网关同步、历史与通知意图
- [x] T063 宿主集成测试 II：驱动与回合（K 清单）
- [x] T064 兼容套件框架
- [x] T187 兼容套件 II：真实模式与安全约束
- [x] T188 兼容套件 III：报告校验与已验证范围
- [x] T192 兼容套件 IV：剧本补全
- [x] T194 兼容套件 V：审阅工具
- [x] T065 B 层金样例运行器
- [x] T066 首批真实录制：Claude 兼容套件
- [x] T067 假 agent 回放模式与 persona 比对
- [x] T068 宿主集成测试 III：交互、信任与档位
- [x] T069 宿主集成测试 IV：并发、故障点、崩溃一致性与外发
- [x] T070 shell-api（与协议无关的部分）与 i18n
- [x] T087 host-client I-b：订阅与同步
- [x] T071 host-client I：连接与续传，ShellAPI 的协议部分
- [x] T072 host-client II：视图 reducer 与交叉验证
- [x] T073 cupper-desktop-native
- [x] T074 桌面主进程 I：应用骨架、构建与加固基线
- [x] T075 桌面主进程 II：拉起宿主与 control 连接
- [x] T076 桌面主进程 III：windowBridge 与 preload
- [x] T077 桌面主进程 IV：真实输入与 Q26
- [x] T078 测量闸门：主进程转发
- [ ] T079 （条件）utilityProcess 宿主桥加委托票据
- [x] T080 ui-core I：状态层
- [x] T081 ui-core III：侧边栏、横幅与 toast
- [x] T082 ui-core IV：消息流 I：行列表与锚点
- [x] T083 ui-core V：请求面板与请求记录行
- [x] T084 ui-core II：token、三栏外框与页面骨架
- [x] T085 ui-core VI：新建会话页（M1a）
- [x] T086 ui-core VII：输入框与排队消息（M1a）
- [x] T090 e2e 基础设施
- [x] T091 NFR-1 验收套件
- [x] T092 安全 e2e I：窗口内
- [x] T176 安全 e2e II：连接层与外发
- [x] T093 交互与项目 e2e
- [x] T094 登录 shell 环境与版本检测
- [x] T095 Claude 选项对照表与档位表
- [x] T096 项目信任 findings 解析
- [x] T097 Git 服务 I-b：仓库档的规则与指纹
- [x] T098 Git 服务 I-c：仓库档的执行
- [x] T178 e2e 不联网，启动时就装好对话框替身
- [x] T185 `cargo xtask size`：按任务书的停止线报告行数
- [x] T189 两处偶发失败
- [x] T190 可选字段不发 `null` 的守卫
- [x] T191 性能趋势补全
- [x] T193 守卫的样例补全
- [x] T195 不需要焦点的 e2e 用例不抢焦点
- [x] T196 高负载下的两处偶发失败
- [x] T197 启用 GitHub Actions
- [x] T198 TS 单测里的固定等待
- [x] T199 网关同步用例的时序依赖
- [x] T200 窗口重连时主进程卡住
- [x] T201 运行时装好之前启动适配器
- [x] T202 Claude 的思考流与计划拒绝
- [x] T203 宿主测试找到本机真实的 CLI
- [x] T204 已入库录制的补充脱敏
- [x] T205 两个偶发失败：安装失败原因与 GOLD-B 收尾
- [x] T206 NFR9 崩溃用例在 runner 负载下超时
- [x] T207 原生扩展的中继用例在 runner 上超时
- [x] T208 e2e 的两处偶发失败：退出后的 status 与重载后的历史
- [x] T209 审阅 codex 0.166.0 的漂移
- [x] T246 审阅 codex 0.167.0 的漂移
- [x] T247 test-repeat 认不出带颜色的 vitest 输出
- [x] T255 e2e-repeat 一条用例都没跑时判通过
- [x] T259 审阅 codex 新版本的漂移（11-11 起）
- [x] T260 nightly 在未改动的 main 上不稳定的三项
- [x] T261 codex-drift：与已审记录相同的漂移视为已审
- [x] T264 审阅 codex 0.169.0 的漂移
- [x] T269 审阅 codex 0.170.0、0.171.0 的漂移
- [x] T270 nightly 的 focus 用例：E2E-NFR1-3 与 presence
- [x] T271 升级 url 到 2.5.9（RUSTSEC-2026-0592）
- [x] T277 nightly：E2E-NFR9-cli-crash 与 E2E-S3
- [x] T278 审阅 codex 0.172.0 至 0.174.0 的漂移
- [x] T279 pin-project-lite 0.2.17 被撤回
- [x] T249 升级 rusqlite 到 0.41（RUSTSEC-2026-0459）
- [x] T210 脱敏与扫描：跨 chunk 的文本
- [x] T211 最低支持版本提到 macOS 15
- [x] T212 CI 上 e2e 失败时留下附件
- [x] T213 `host/exit` 之后读不到应答
- [x] T214 确认退出后桌面不再拉起宿主
- [x] T215 握手被拒时桌面能弹"重启宿主"，重启后窗口重新连接
- [x] T216 IT-lifecycle 的清理用例在 trap 生效之前就发了 SIGTERM
- [x] T217 点击请求面板后键盘能操作面板
- [x] T218 录制导出用例：adapter 重启后的回合在负载下 30 秒内没完成
- [x] T219 PERF 改为只记录、不卡闸门；真机对端校验改为不适用
- [x] T220 PERF-bridge-gate 的压力用例在 runner 上点不开会话
- [x] T224 重启用例里 `restart` 与 prompt 的先后
- [x] T225 重连途中或包被换掉后退出 App 会卡住
- [x] T099 M1a 退出验收
- [x] T100 索引 II：状态计算、已读、在场与通知意图
- [x] T109 会话 actor II-b：信任门控
- [x] T115 运行时安装器 II：按锁文件下载与本机打包
- [x] T116 录制导出
- [x] T117 宿主性能测量与趋势
- [x] T118 ui-core II-b：截图回归设施
- [x] T128 ui-core II-c：基础组件与行类型注册表
- [x] T129 运行时安装器 III：接进宿主启动
- [x] T133 CLI 提权 II：血缘、核实信息与 IT-elevate
- [x] T134 桌面主进程 V：特权操作与原生确认框
- [x] T135 原生确认框补项目路径与"自带 CLI"提示
- [x] T136 ui-core I-b：安全规则
- [x] T137 ui-core III-b：会话页警告框
- [x] T138 审计落盘与正式格式
- [x] T163 审计产生者补全
- [x] T164 输入框的长文本
- [x] T165 ui-core V-b：拒绝并附消息、请求记录行与多请求
- [x] T166 ui-core IV-b：消息流 II：消息行与 Markdown
- [x] T167 e2e 辅助函数
- [x] T168 请求面板与用户气泡的全文
- [x] T169 会话 actor I-d：崩溃后的重建与会话层的特权审计
- [x] T175 会话 actor I-e：空闲退出与订阅时载入
- [x] T177 会话 actor I-f：超长工具输出

**M1b**

- [x] T101 SP-10 通知身份（Q2）
- [x] T102 技术验证：Q8（Codex）、SP-4b #7（Codex）与 Q31
- [x] T103 SP-6 渲染压力测试：场景 1–4、7、8
- [x] T104 Q29 审查文档可行性（SP-6 场景 9）
- [ ] T105 技术验证：Q35 本机签名身份
- [x] T106 复刻核对：暗色与未核实项
- [x] T107 Electron 大版本跟进
- [x] T108 SP-6 场景 5、6：浸泡与输入法
- [x] T110 Codex 提取层、选项对照表与 A 层金样例
- [x] T111 Codex 接入：发现、运行时与回收
- [x] T112 Codex 回合语义集成测试
- [ ] T113 Codex 兼容矩阵与 B 层补录
- [x] T274 兼容套件支持 Codex
- [x] T275 sanitize：Claude 的 MCP 名与绝对路径；rec-shape-diff 过滤
- [x] T114 codex-drift 检查
- [ ] T119 （条件）Q8 后备（Codex）（K6 已通过，不触发）
- [x] T120 Git 服务 III：diff 的四种范围
- [x] T221 Git 服务 IIIb：DiffCache、file_diff 与 hunk 切分
- [x] T222 Git 服务 IIIc：status、branches 与 cupper diff
- [x] T121 Git 服务 IV：暂存、取消暂存与还原
- [x] T228 Git 服务 IV-b：SP-5 的 82 个 hunk 用例
- [x] T229 Git 服务 IV-c：Q32、LFS 与写操作的故障点
- [x] T234 unstaged 视图漏掉同一秒内同大小的改动
- [x] T235 暂存 LFS 指针时把对象放进用户仓库
- [x] T237 仓库档里 git-lfs 执行的程序与联网
- [x] T239 按文件在外部应用中打开
- [x] T123 Git 服务 V：提交与推送（用户档）与 Q23
- [x] T124 worktree 创建（CP-5）
- [x] T236 worktree 创建 II：崩溃恢复与故障点
- [x] T125 worktree 检查
- [x] T240 会话归档、重命名与删除项目
- [x] T241 会话恢复
- [x] T126 文件搜索、提示内容映射与在外部应用打开
- [x] T127 存储用量与清除快照对象
- [x] T130 审查面板：主文档部分
- [x] T232 审查面板 II：文件树
- [x] T233 审查面板 III：Git 操作与提交弹窗
- [x] T131 审查文档 I：入口、协议与只读视图
- [x] T238 审查文档 II：hunk 按钮与行内评论
- [x] T132 回合改动卡片与撤销
- [x] T245 消息流贴底跟随的修正
- [x] T256 消息流的滚动条、底部间距与发送后回到底部
- [ ] T139 （条件）审查面板后备：DiffHunksRenderer（K9 已通过，不触发）
- [x] T140 Steer：宿主、驱动与 CLI
- [x] T242 插话的界面
- [x] T243 能力降级：计划与思考
- [x] T141 配置选择 I：宿主的 session/set_config
- [x] T231 配置选择 II：权限按钮与模型选择器
- [x] T142 输入框增强 I：@ 文件引用与拖入文件
- [x] T143 消息流增强 I：代码高亮、计划与恢复指引
- [x] T226 宿主写 `error` 条目与恢复指引（MS-5）
- [x] T227 网关同步用例的实时 range 又偶发失败
- [x] T230 upstream_retry 的 notice 在回合内 upsert（K18）
- [x] T144 新建会话页：两种 agent、工作区与分支
- [x] T266 默认权限、启动时预选项目与顶栏标题
- [x] T268 能力缓存变化时通知界面
- [x] T145 输入框增强 II：图片
- [x] T244 输入框增强 III：斜杠命令、↑ 与发送键
- [x] T146 消息流增强 II：回合折叠与晚到输出
- [x] T147 设置页 II：通用、通知与存储
- [x] T253 设置页"安装命令行工具"
- [x] T148 复刻度修正
- [x] T272 复刻度修正 II：消息流与输入框
- [x] T276 复刻度修正 III：菜单与弹窗、全局
- [ ] T273 MAN-S1 至 MAN-S4：真实 agent 走查（子 agent 执行）
- [x] T149 排队消息的编辑与插话
- [x] T150 系统通知 I：宿主主线程与通知身份
- [x] T250 系统通知 II：弹出通知
- [x] T251 系统通知 III：点击（宿主）
- [x] T254 系统通知 IV：导航与深链接（桌面）
- [x] T257 界面上报在场（client/presence）
- [x] T258 通知授权状态的重新查询
- [x] T252 App 图标颜色
- [x] T151 设置页 I：agent 状态
- [x] T248 设置页 I-b：连接与已归档会话
- [x] T152 视觉调整：暗色核对结果、半透明侧边栏与窗口外观
- [x] T153 快捷键与菜单
- [x] T265 会话管理界面：菜单与弹窗
- [x] T267 会话悬停卡片、"打开"的替身与会话管理的端到端用例
- [x] T154 中英文与截图基线
- [x] T155 SP-6 场景改写为性能回归
- [x] T156 防休眠（NFR-13）
- [ ] T157 安全边界说明（用户文档，完整版）
- [ ] T158 （条件）主进程通知后备（K5 有条件通过，不触发）
- [x] T159 （条件）SP-6 不达标项的优化
- [x] T262 冷启动的尾部：渲染进程分段标记与定位
- [x] T263 向前翻页时锚点位移
- [x] T160 自用构建
- [x] T223 迁移样例库与已发布脚本的锁定（P-4）
- [x] T161 release-config 检查
- [ ] T162 （条件）本机签名构建
- [x] T170 M1b 端到端：S1 与 S2
- [x] T171 M1b 端到端：S3 与 S4
- [x] T172 M1b 端到端：NFR-2、NFR-9 与容量
- [x] T173 S1–S4 逐步检查表与人工证据格式
- [x] T174 Q16 保留参数复核
- [ ] T179 M1b 退出验收

**发布（推迟）**

- [ ] T180 Developer ID 签名与公证
- [ ] T181 发布流水线、签名后冒烟与 RC
- [x] T182 许可证门禁第二层与第三方声明
- [ ] T183 自动更新与升级流程
- [ ] T184 首次正式发布

## 附录：修订记录

| 版本 | 日期 | 变更 |
|---|---|---|
| v0.1 | 2026-10-16 | 初稿（P01）：按设计 v1.1 拆分 M1a、M1b 与"发布（推迟）"组 |
| v0.2 | 2026-10-19 | 按计划评审第一轮意见和编排者裁定修订（P02）：本机 CI（U-P1）；用例登记改为登记表加自动推导；验收改挂与依赖补全；集成测试与界面任务重新拆分；复刻度检查贯穿 M1b；自用构建的身份与加固；新增 T068、T069、T084、T085、T106、T107、T108、T148，T067、T122 并入其他任务；待处理改为"已定"和 P-16 至 P-20。逐条回应见 `tasks/P02-plan-revision/responses.md` |
| v0.3 | 2026-10-19 | 落实三位评审者第二轮确认附加的 17 条条件（P02 第 2 轮）：本机 CI 细则、5.8.1（设计 v1.3）的任务落点、M1b 界面任务依赖 T106、自用构建的 fuses 与 entitlements、更正退化模式下 CLI 的行为；P-16 至 P-20 移入已定，新增 P-21。明细见 2.5，落点见 `tasks/P02-plan-revision/responses.md` 的"第 2 轮" |
| v1.0 | 2026-10-19 | 用户确认任务的顺序和粒度，打 tag `gate/plan`；用户决定不向上游反馈 Q7、K19（见计划评审纪要"用户确认"一节） |
| v1.1 | 2026-10-19 | 按用户决定"界面 100% 复刻 Codex"修订（D04，设计 v1.4、PRD v1.3）：界面任务按 Codex 规格改写；请求面板（T083）与输入框（新增 T086）分开；新增 T132、T149；T106 改为复刻核对并可以提前，M1b 的界面任务不再依赖它；覆盖核对加 5.8（F3 的元素）；待处理改为 P-22 至 P-24。明细见 2.6 |
| v1.2 | 2026-10-19 | 落实安全工程师对请求面板的确认条件（D04 第 2 轮，设计 v1.5）：焦点、导航键、编号、还原确认、"拒绝并附一条消息"、通知按钮的单元测试写进相应任务；新增 E2E-SEC-panel-numbering、E2E-reject-with-message、E2E-SEC-revert-confirm、UNIT-notifier-no-actions；P-22、P-23 移入已定。明细见 2.7 |
| v1.3 | 2026-10-19 | 写进技术验证 T003 的结论（D05，设计 v1.6）：K1 通过，T057 不触发；T050、T055、T038、T063、T066、T074、T078 按新结论改写"做"和验收；新增 UNIT-acp-unhandled、UNIT-acp-detach、UNIT-commands-dedup、COMPAT-claude-six-sessions、COMPAT-claude-close-running、COMPAT-claude-resume-procs；覆盖核对加 K27、K28、Q42、Q43，去掉已关闭的 Q9。明细见 2.8 |
| v1.3.1 | 2026-10-19 | T011 按守则第 8 条在开工前拆分：T011 收窄为事件基础、领域类型与索引流，新增 T017（会话流、条目、ToolCall 与交互请求）；T012、T014、T040 改为依赖 T017；关键路径 29 → 32；UNIT-proto-events 拆成 -index 与 -session 两个子编号 |
| v1.3.2 | 2026-10-19 | T012 按守则第 8 条在开工前拆分（估计约 2,250 行）：T012 收窄为方法基础、握手与流，新增 T018（项目、agent、会话与交互）；T013 改为依赖 T012（要用它的声明方式），T015 改为依赖 T013、T014、T018，T031 改为依赖 T013、T018、T022；关键路径 32 → 33，改经 T012 → T013 → T031；桌面链变为零松弛，存储链（T014 → T026）松弛 1；UNIT-proto-methods-core 拆成 -stream 与 -session 两个子编号；1.1 补充测试行数的执行经验 |
| v1.3.3 | 2026-10-19 | T040 按守则第 8 条中途拆分（实现写完时累计 1,473 行，补完测试预计约 1,950 行）：T040 收窄为驱动接口与 `QueueCore`，新增 T048（`TurnMachine` 与四条 PROP）；T041 改为依赖 T048；新增编号 UNIT-queue-core |
| v1.3.4 | 2026-10-19 | `session/archive` 从 T018 移给 T013：它的 `blockers` 用 T013 定义的阻塞原因枚举，而 T013 的 `git/revert.input` 要复用 T018 的 `InputEvidence`，两个并行任务互相等待；T018 先合并，T013 合入 main 后补上 archive |
| v1.3.5 | 2026-10-19 | T030 开工前按守则第 8 条拆分（估计约 1,815 行）：T030 收窄为连接、准入、读写循环、握手与 peer/codesign 认证；新增 T039（证明的计算放进 `cupper-protocol`，宿主侧 `dev_key`、`harness`、`host_proof`，ppid 为 1 时退出，按 pid 等退出码，CLI 客户端库的 `harness` 认证，网关夹具），依赖 T030、T045；T045 的握手只做 peer；T073、T047 改为依赖 T039。T033 的集成测试用 peer 认证，或在 crate 内直接构造 principal |
| v1.3.6 | 2026-10-19 | T045 按守则第 8 条中途拆分（三个模块已写完 1,161 行，推算总数约 1,720）：T045 收窄为构建种类、宿主校验、连接与请求关联（新增编号 UNIT-cli-client）；新增 T049（Mirror 与客户端同步状态机，UNIT-mirror）；T046、T062 改为依赖 T049。T039 只依赖收窄后的 T045 |
| v1.3.7 | 2026-10-19 | T033 开工前按守则第 8 条拆分（估计约 2,800 行）：T033 收窄为分发、账本与路由（关键路径）；新增 T019（订阅、历史与发送合并，IT-gw-subscribe）与 T029（blob 传输，新增 IT-gw-blob），都依赖 T033，可与 T043 并行；T062、T090 改为也依赖 T019、T029；"账本重放"的用例挪进 T033 的网关层用例 |
| v1.3.8 | 2026-10-19 | T041 按守则第 8 条中途拆分（已写 751 行，推算约 1,600–1,670）：T041 收窄为与回合机的衔接、`Coalescer`、分组与最终回答（PROP-coalescer、UNIT-grouping、UNIT-final-items）；新增 T058（`AutonomousJudge` 与组合测试环境，PROP-autonomous-dequeue-guard、PROP-turn-snapshot-immutable）；T043 改为也依赖 T058 |
| v1.3.9 | 2026-10-19 | T071 第二次超限预警后拆分（已完成 4 个模块 1,052 行，推算约 2,170，越过放宽后的硬停止线 1,900）：T071 收窄为连接、切帧、握手、请求关联、ShellAPI 协议部分与 mock、合同测试（UNIT-hc-conn、UNIT-hostport-contract-mock）；新增 T087（订阅与同步，UNIT-hc-sync），与 T075 并行；T072 改为依赖 T087 |
| v1.3.10 | 2026-10-19 | T037 开工前按守则第 8 条拆分（估计约 2,085 行）：T037 收窄为启动串联与有序退出（IT-lifecycle）；新增 T059（监护、孤立、自检、清理残留、审计落盘；UNIT-orphan-policy、IT-self-check，新增 IT-idle-exit），依赖 T037；T062 改为也依赖 T059 |
| v1.3.11 | 2026-10-19 | T043 开工前按守则第 8 条拆分（估计约 3,530 行，骨架部分约 2,100 行无法再拆）：T043 收窄为骨架与创建、发送、中断（IT-orch-lifecycle，上限放宽到约 2,100、硬停止线 2,200）；新增 T088（交互接线，新增 IT-orch-interaction），T044 改为也依赖它；新增 T089（恢复、空闲退出、超长输出，新增 IT-orch-recovery），T062、T069 改为也依赖它 |
| v1.3.12 | 2026-10-20 | T052 开工前按守则第 8 条拆分（估计约 2,400 行）：T052 收窄为格式库、SP-1 转换、脱敏与扫描（约 1,520 行，规模改为 L，上限约 1,600、硬停止线 1,700），T053 只依赖这部分；新增 T067（假 agent 回放模式与 persona 比对，UNIT-replay 由 T052 移来），依赖 T052，挂在 T099 下 |
| v1.3.13 | 2026-10-20 | T054 开工前按守则第 8 条拆分（估计约 1,620 行）：T054 收窄为可信 PATH、清单内嵌、CLI 解析与环境变量规则（约 1,030 行，规模改为 L，上限约 1,100）；新增 T094（登录 shell 环境与版本检测，约 575 行，UNIT-version-classify 由 T054 移来，新增 UNIT-login-shell），与 T054 互不依赖、可以并行；T055 改为也依赖 T094。设计 5.6.6 按 T054 核实的 Claude npm 布局改写"解析成原生二进制"，5.2.10 补上 xcode-select 占位程序的处理 |
| v1.3.14 | 2026-10-20 | T053 开工前按守则第 8 条拆分（估计约 1,690 行，按 T052 的偏差可能到 1,800–1,900）：T053 收窄为提取层、交互请求（选项先按 kind 兜底）、能力提取、A 层运行器与"每份录制都有金样例"（约 1,310 行，上限约 1,400、硬停止线 1,500），T055 只依赖这部分；新增 T095（按工具区分的选项对照表、档位表、"取值都在表里"，重新生成受影响的金样例；GOLD-A-option-map-claude、UNIT-option-map-claude 由 T053 移来），依赖 T053；T044 改为也依赖 T095 |
| v1.3.15 | 2026-10-20 | T035 开工前按守则第 8 条拆分（估计约 1,445 行）：T035 收窄为范围、摘要与状态（约 1,050 行，规模改为 L，上限约 1,100、硬停止线 1,200），T044 只需要这部分；新增 T096（findings 解析，`FindingKind` 加 `unparsed`，新增 UNIT-trust-findings），依赖 T035，T068 改为也依赖它 |
| v1.3.16 | 2026-10-20 | T060 开工前按守则第 8 条拆分（估计约 1,335 行）：T060 收窄为 GitCmd 与三档类型（约 545 行，新增 UNIT-git-cmd），T061 只依赖它；新增 T097（仓库档的规则与指纹，纯函数，约 465 行，新增 UNIT-git-repo-rules，UNIT-git-fingerprint 由 T060 移来），与 T060 并行；新增 T098（仓库档的执行，约 330 行，IT-git-repo-tier-malicious 由 T060 移来），依赖 T060、T097；T034、T044 改为依赖 T098。5.2.10 按 T060 的实测补了三处：子段带 `=` 的键拒绝、覆盖后失败的判定、仓库档和用户档的环境带 `HOME`，置空清单补了 5 类键 |
| v1.3.17 | 2026-10-20 | T075 开工前按守则第 8 条拆分（估计约 1,460–1,760 行，另查出三处缺口：原生扩展缺按 pid 取路径和 cdhash 的接口、App 里还没打包扩展和宿主、主进程缺 `net.Socket` 的 `HostPort`）：T075 收窄为拉起宿主与 control 连接，并承担 dev、e2e 构建的打包配置（约 900 行，规模改为 L，上限约 1,000、硬停止线 1,100），挡在 T076 前面；新增 T007（退出确认与重启宿主，含 `cupper-sys` 和扩展的新函数，新增 UNIT-host-restart），依赖 T075，T090 改为也依赖它。5.9.9 定下 e2e 启动载荷的文件约定（`CUPPER_E2E_DIR/harness_key`、`test_config.json`） |
| v1.3.18 | 2026-10-20 | T055 开工前按守则第 8 条拆分（估计约 2,400 行）：T055 收窄为运行时核心与宿主组装（约 1,450 行，上限约 1,500、硬停止线 1,600；拉起前核对只做核对函数和注入、运行时目录两种分支，真正的运行时目录由 T056 接上）；新增 T008（适配器的生命周期：重启退避、关闭顺序、资源采样；IT-K21-reap-group、IT-adapter-restart 由 T055 移来）与 T009（能力与状态：能力缓存、去重、`agents/*`、`AgentStatus`；UNIT-commands-dedup 由 T055 移来），都只依赖 T055、可以并行；T063 改为也依赖 T008、T009，T068 改为也依赖 T009 |
| v1.3.19 | 2026-10-20 | T034、T044 开工前按守则第 8 条拆分。T034（估计约 1,820–2,675 行）收窄为骨架、项目与信任（含帧上限的处理）、`clients`、`host`、宿主组装与发现链（约 1,170–1,620 行），T047 仍只依赖它；新增 T100（状态计算、已读与在场、通知意图，UNIT-index-status、UNIT-index-intent 由 T034 移来），T046、T062 改为也依赖它。T044（估计约 1,700 行）收窄为档位、越权、发送闸门、`confirm_config`、崩溃与晚到输出（约 1,060 行）；新增 T109（信任门控，新增 IT-orch-trust-gating），依赖 T034、T044，T068 改为也依赖它。T0xx 的编号已用完，新任务借用 T1xx 段的空号，里程碑仍是 M1a |
| v1.3.20 | 2026-10-20 | T056 开工前按守则第 8 条拆分（估计约 1,360–1,630 行）：T056 收窄为复制、原子提交与 `--self-test`（约 830 行），T064 只依赖它（运行时目录里有 Node 和 esbuild-wasm 即可）；新增 T115（按锁文件下载与本机打包 claude-agent-acp，新增 IT-runtime-download），依赖 T056，T066 改为也依赖它 |
| v1.3.21 | 2026-10-20 | T047 开工前按守则第 8 条拆分（估计约 1,900–2,150 行）：T047 收窄为静止屏障、`test/clock_advance`、`test/run_maintenance`、`test/seed`、注入点（IT-clock-advance、IT-seed）；新增 T116（录制导出，IT-recording-export 由 T047 移来，宿主只导出未脱敏的录制，调用方入库前跑 `tools/sanitize`），T064 改为也依赖它；新增 T117（性能测量与趋势、`xtask ci perf`，三个 PERF 由 T047 移来），挂在 T099 下 |
| v1.3.22 | 2026-10-20 | T084 开工前按守则第 8 条拆分（估计约 2,070 行）：T084 收窄为包骨架、token、外框、Providers 与状态路由、页面骨架与插槽、渲染进程挂载（约 1,110 行，新增 UNIT-ui-shell-resize）；新增 T118（截图回归设施与 `xtask ci ui`，UI-shell、UI-shell-narrow、UI-csp-zero 由 T084 移来，新增 UNIT-ui-baseline-meta）与 T128（基础组件与行类型注册表，新增 UNIT-ui-components、UNIT-ui-row-registry），两者都只依赖 T084、可以并行；T081、T082、T083、T086 改为也依赖两者 |
| v1.3.23 | 2026-10-20 | T115 交回时，运行时安装器接进宿主启动还没有归属的任务：新增 T129（依赖 T059、T115，新增 IT-runtime-startup），T099 改为也依赖它；T115 评审发现的下载响应大小上限一并交给 T129 |
| v1.3.24 | 2026-10-20 | T038 开工前按守则第 8 条拆分（估计约 1,420 行）：T038 收窄为提权的状态与授权（纯核心、`IndexActor` 接线、网关共享的已授 scope；新增 UNIT-elevation-core、IT-elevation-grant，约 800 行）；新增 T133（`cupper-sys` 补充、血缘三信号、核实信息与"是否自带 CLI"、探针与假 agent 扩展；IT-elevate 由 T038 移来，新增 UNIT-lineage-signals），依赖 T038；T046 改为也依赖 T133 |
| v1.3.25 | 2026-10-20 | T038 做完纯核心（490 行，该模块估 380）后按守则第 8 条停下，推算总量约 1,000 行：不再拆分（IT-elevation-grant 是本任务的核心验收），规模改为 L，上限约 1,150、硬停止线 1,250 |
| v1.3.26 | 2026-10-20 | T077 开工前按守则第 8 条拆分（估计约 1,335–1,560 行）：T077 收窄为真实输入、证据写入、`command_id` 重发表与 Q26（约 690 行，规模改为 M，UNIT-input-guard、MAN-keyboard 留下）；新增 T134（特权操作、七种 action、原生确认框、`add_project` 流程；UNIT-privileged 由 T077 移来），依赖 T077；T016、T090 改为也依赖 T134 |
| v1.3.27 | 2026-10-20 | T134 评审：信任项目、新建会话的原生确认框里看不出是哪个项目（读方法不给路径），被攻破的渲染进程可以请求信任另一个项目；提权框的"自带 CLI"提示要等 T133。新增 T135（依赖 T133、T134，新增 UNIT-privileged-paths），T016 改为也依赖它 |
| v1.3.28 | 2026-10-20 | T080 开工前按守则第 8 条拆分（估计约 1,160 行）：T080 收窄为状态层与查询（流 store、订阅策略、zustand、TanStack Query、host-client 的 `notify` 与校验模式，约 870 行；UNIT-ui-store 留下，新增 UNIT-ui-query），仍在关键路径上；新增 T136（`policies.ts`、ESLint 安全、import、文案规则；UNIT-ui-lint-rules 由 T080 移来），只依赖 T084（规则文件不碰状态层），与 T080 并行，合并时已合并的界面代码要全部通过；不挡界面任务，T099 改为也依赖它 |
| v1.3.29 | 2026-10-20 | T081 开工前按守则第 8 条拆分（估计约 845 行，推算 850–970）：会话页上方的"未信任""配置待确认"警告框（数据在会话流、位置在会话页）拆给新增的 T137（依赖 T080、T081，新增 UI-session-banners、UNIT-ui-session-banners），T093 改为也依赖它；T081 新增 UNIT-ui-sidebar |
| v1.3.30 | 2026-10-20 | T046 开工前估计约 1,435 行：不拆分（拆成两份串行会让它从松弛 2 变成零松弛），规模改为 L，上限约 1,450、硬停止线 1,550 |
| v1.3.31 | 2026-10-20 | T059 开工前按守则第 8 条拆分（估计约 1,650 行）：T059 收窄为监护、孤立、自检与清理（约 1,210 行，`routes.streams` 也在这里）；新增 T138（审计落盘与正式格式，约 435 行，另补 `config.confirmed`、`project.trust.*` 的产生者；新增 UNIT-audit-format、IT-audit-retention），只依赖 T037、与 T059 并行，T099 改为也依赖它 |
| v1.3.32 | 2026-10-20 | T138 开工前估计 650–725 行（推算 560–755）：T138 保留落盘、正式格式、`conn.accepted` 补信息与 `config.confirmed`、`project.trust.*` 的产生者（上限约 700、硬停止线 780）；盘点出还没有产生者的 `host.*`、`git.unsafe_repo_config`、`privileged.executed` 交给新增的 T163（依赖 T059、T138，新增 UNIT-audit-producers），T099 改为也依赖它 |
| v1.3.33 | 2026-10-20 | T086 做完其余部分（791 行，另加了设计里 M1 的"队列暂停时发送的确认"），长文本要等 T029 且推算会贴线：拆给新增的 T164（依赖 T029、T086，UNIT-composer-long-text 由 T086 移来），T099 改为也依赖它 |
| v1.3.34 | 2026-10-20 | T083 开工前按守则第 8 条拆分（估计约 1,375 行，推算 1,375–1,600）：T083 收窄为面板外壳与接线、RP-1 至 RP-9、三类请求的内容与占位、回答的映射（约 1,150 行）；新增 T165（RP-12、共用的行注册表实例与请求记录行、多请求计数，约 250 行，新增 UNIT-request-followup、UI-request-records），依赖 T083；T091、T093 改为也依赖 T165 |
| v1.3.35 | 2026-10-20 | T082 开工前按守则第 8 条拆分（估计约 1,425–1,530 行）：T082 收窄为拍平成行、共用的行注册表实例、行列表与锚点、回合标题、用户气泡、未知占位（约 645 行，UNIT-stream-anchor 留下，新增 UNIT-stream-rows，规模改为 M）；新增 T166（助手正文与 Markdown 的安全配置、ANSI、工具行与活动组、思考、提示与错误；UNIT-md-injection、UI-stream-markdown、UI-stream-tools 由 T082 移来），依赖 T082，可先按约定的 `Row` 形状并行开发；T091、T016 改为也依赖 T166 |
| v1.3.36 | 2026-10-20 | T090 开工前按守则第 8 条拆分（估计约 1,545 行）：T090 收窄为套件骨架、夹具、CLI 包装、原生确认框、`xtask ci e2e`（E2E-single-instance、E2E-quit-confirm，约 895 行，上限约 1,000）；新增 T167（其余辅助函数及自检，约 650 行），依赖 T090，同一个执行者接着做；T091、T092、T093 改为也依赖 T167 |
| v1.3.37 | 2026-10-20 | T165 做完 RP-12、请求记录行和多请求（347 行），"展开看全文"放不下（加上约 490 行，超过约 450 的停止线）：新增 T168（host-client 的 `getBlob`、请求面板截断内容的全文与允许类选项的放开、用户气泡长文本块的全文，新增 UNIT-blob-fulltext），依赖 T164、T165；T099 改为也依赖它。在它合并之前，标了 `content_truncated` 的请求只能拒绝 |
| v1.3.38 | 2026-10-20 | T089 开工前按守则第 8 条拆分（估计约 1,320 行）：T089 收窄为载入与恢复（按需载入、各核心恢复、`ignore_for_good` 持久化、`Ended` 与读表、补写、两项零碎，约 800 行，上限约 900）；新增 T169（检查点作废时重发、准备阶段崩溃后重开，约 200 行，新增 IT-orch-rebuild）、T175（actor 空闲退出与超长输出，约 360 行，新增 IT-orch-actor-idle、IT-orch-long-output），都依赖 T089，彼此独立；T069 改为也依赖 T169，T099 改为也依赖 T175 |
| v1.3.39 | 2026-10-20 | T163 评审：网关看不到会话事实，会话层要 privileged 的操作（切到 `full_access`、选写入权限规则的特权选项）还没有 `privileged.executed`。并进 T169（同在会话 actor，约 60 行，新增 UNIT-audit-session-privileged），T169 改为也依赖 T163 |
| v1.3.40 | 2026-10-20 | T091 补依赖 T089：E2E-NFR1-5 要求宿主被 `kill -9` 后旧会话可以继续、回合标"已中断"、请求标"已失效"，靠的是 T089 的按需载入、恢复与补写；T091 先做 NFR1-1 至 NFR1-4，NFR1-5 按约定的行为先写，T089 合并后由编排者把 main 合进来再跑通。另记：T167 在真实 App 上查出两处阻塞性产品缺陷（T076 的 preload HostPort 过不了 `contextBridge`；T080 的 `Frames` 以错误的 `this` 调用 `requestAnimationFrame`），经编排者同意在 T167 分支上单独修复，`@smoke` 改为从渲染进程一侧断言看到数据 |
| v1.3.41 | 2026-10-20 | T089 评审：载入时补写了回合的 `interrupted` 与请求的 `expired`，但被中断回合里没结束的条目在视图里仍是进行中；补写 `item.completed` 并进 T169（同在会话 actor 的崩溃重建）。设计 5.2.13 补写载入时的补写顺序与"队列一律暂停"的规则 |
| v1.3.42 | 2026-10-20 | T169 写完四项后统计为新增 486 行，超过硬停止线 420（会话层审计约 134 行在最后一个提交里，用例比估计多约 70）。代码已完成、变异检查通过，拆出审计只会多一轮评审和 CI，编排者裁定不拆、规模改为 M，按现状收尾 |
| v1.3.43 | 2026-10-20 | T091 发现：宿主重启后，窗口重新订阅会话流不会触发载入，被杀的回合在界面上一直显示运行中、请求面板也还在，直到这个会话收到下一条命令。"订阅会话流时按需载入"并进 T175（同属 actor 的生命周期，约 40 行）；设计 5.2.13 补这条规则 |
| v1.3.44 | 2026-10-20 | T092 开工前按守则第 8 条拆分（估计约 920 行）：T092 收窄为窗口内的安全（CSP、真实输入、面板待命、面板编号、特权操作、二次 `initialize`、`exit_code()` 单元测试，约 520 行）；新增 T176（原始协议客户端与假宿主、fake-host、cli-fake-host、no-key-client、egress 与 Q27、上传缓冲的评估，约 400 行），依赖 T090、T167，与 T092 并行；T099 改为也依赖 T176 |
| v1.3.45 | 2026-10-20 | T175 写完空闲退出与订阅时载入（新增 242 行）后，推算加上超长输出约 452 行，超过约 430 的停止线；执行者逐模块统计，在动手写超长输出之前停下。超长输出拆给新增的 T177（约 210 行，IT-orch-long-output 由 T175 移来），依赖 T175，同一个执行者接着做；T099 改为也依赖 T177 |
| v1.3.46 | 2026-10-20 | T177 写完合并器与 actor（新增 238 行，估 140，合并器经 rustfmt 展开后多出一倍），推算加上用例约 363 行，超过停止线约 300 与硬停止线 340，执行者在写用例之前停下。用例（含 T062 发现的"500 kB 输出后会话仍能订阅"）是本任务的价值所在，拆出约 50 行不值得：编排者裁定不拆，上限提到约 380、硬停止线 400，仍为 S |
| v1.3.47 | 2026-10-20 | T065 开工前估计约 815 行（乘 1.1 约 900），超过约 850 的停止线：首批录制的生成器（约 100 行）不进 T065，首批录制用一次性程序产出，程序作为物料放在任务目录、不编译，步骤写进 notes；可重复的生成器并进 T064 的 `--fake`。T065 约 810，上限约 880、硬停止线 950 |
| v1.3.48 | 2026-10-20 | T065 写完 B 层运行器、规范化与首批金样例后统计为 `crates/` 净增 1,117 行，越过硬停止线 950（规范化做完后没有统计；裁定新增的两条用例约 140 行；规范化与运行器各多出约 90、170 行）。只差 `pnpm test:golden` 与 `xtask` 接入（约 15 行）和 CI，压缩或拆分都回不到线内：编排者裁定放宽上限做完，规模改为 L，上限约 1,150、硬停止线 1,200 |
| v1.3.49 | 2026-10-20 | 用户同意加派三件小事：新增 T178（T176 发现所有 e2e 用例都会连公网 npm 仓库、启动时的对话框接不住），依赖 T176；新增 T185（`cargo xtask size`，今天 T168、T169、T065 都是写完才统计、越线才发现）；T093 修复 1（机器锁用例的偶发失败，与 T037 修复 1 同类）。三者都不新增用例编号 |
| v1.3.50 | 2026-10-20 | T185 写完第一版后用它自己统计为新增 286 行，超过硬停止线 240（rustfmt 展开、历史试跑必需的 `--rev`/`--main` 约 20 行、统计到工作区），在补文档和跑 CI 之前停下。剩下的是模板、流程文档与历史试跑，代码只再动十几行：编排者裁定上限约 300、硬停止线 330 |
| v1.3.51 | 2026-10-26 | T061 开工前按模块估计约 1,140 行，按最近几个任务的实际偏差乘 1.2 约 1,370，越过停止线 1,300：真实 git-lfs 实测、`xtask git-lfs` 与 CI 步骤、PERF-snapshot 拆给新增的 T186（约 180 行，IT-git-lfs-snapshot、PERF-snapshot 由 T061 移来），依赖 T061；T061 约 1,190，停止线不变；T099 改为也依赖 T186 |
| v1.3.52 | 2026-10-26 | RustSec 新发布 RUSTSEC-2026-0382（`rustls-webpki 0.103.15` 可能接受经已不受信任的 emSign 中间证书的证书链，经 `reqwest`、`rustls` 进入 `cupper-host`），所有分支的 license 作业因此失败。编排者在 T178 分支上单独提交升到 0.103.16（只改 `Cargo.lock` 一个包），随 T178 进 main，其他分支合 main 后恢复 |
| v1.3.53 | 2026-10-26 | T061 评审：设计 5.2.10 要求回合开始和结束时随快照计算仓库可执行配置指纹、前后不同写 `notice{repo_config_changed}`，但没有任务认领（T097 只做了纯函数，T098 只在仓库档调用前后比对）。并进 T186（同一执行者、约 80 行，新增 IT-git-turn-fingerprint）。T069 的发现：信任在准备阶段恢复时，这个回合仍按附加时的设定不加载项目配置，M1a 保持现状、写进设计 5.2.6，是否以加载方式重新附加留给 T141 |
| v1.3.54 | 2026-10-26 | K2 测量闸门达标（T078）：判定负载下主进程事件循环延迟 p99 可见 1.60–1.63 ms、遮挡（盖住加停帧）1.54–1.65 ms，没有流重置；保留主进程转发，T079 不触发，T016 不再等它。遮挡用"盖住加停帧"模拟（Playwright 下页面不会进入隐藏状态），真正的隐藏状态待另写脚本测 |
| v1.3.55 | 2026-10-26 | T064 开工前按守则第 8 条拆分（估计约 2,200 行，区间 1,900–2,300）：T064 收窄为框架与 `--fake`（编排、剧本表类型、基本组 10 个剧本、执行者核心、报告与 schema、录制入库、`ci compat-framework`，约 1,050 行，UNIT-compat-report 留下）；新增 T187（真实模式的自我约束、配置哈希、`--dry-run`、其余 11 个剧本、`lsof` 断言，约 740 行，UNIT-compat-guards 由 T064 移来）与 T188（testdata-scan 的报告校验与已验证范围重算、`rec-shape-diff`、`trace-ids --compat`，约 430 行，新增 UNIT-compat-tools），都依赖 T064、彼此独立；T066 改为也依赖 T187、T188 |
| v1.3.56 | 2026-10-26 | T036 开工前估约 540 行（乘 1.2 约 650），超过停止线 400；另发现"设置变更通知界面"在契约里没有对应事件。编排者裁定：T036 收窄为宿主的设置（约 320 行）；M1a 不推送设置变更（M1a 没有设置页），`settings.updated` 事件与索引视图的 `settings` 由 T151 以附加方式加（冻结后允许）；桌面特权操作 `settings` 移到 T147，`AgentsUpdated.git` 移到 T151 |
| v1.3.57 | 2026-10-26 | 新增 T189：T069 跑带记录的 CI 时撞上两处与它无关的偶发失败（E2E-SEC-real-input、`unit_fake_scripts_faults_per_segment`，本机负载约 9，重跑通过）。T099 要求同一提交上连续 20 次全绿、不允许重试，偶发失败要在那之前清掉；T099 改为也依赖 T189 |
| v1.3.58 | 2026-10-26 | T016 合并，契约冻结：规则写进设计 5.3.1、5.3.10、5.12.5 和 `docs/00-process.md`。新增 T190："可选字段只缺省、不为 `null`"目前靠每个 `Option` 字段都写 `skip_serializing_if`，漏写时宿主会发出 `null`，zod 拒收，没有检查；加一个守卫测试。T099 改为也依赖 T190 |
| v1.3.59 | 2026-10-26 | T117 合并：1.8 的"性能趋势"写明历史文件、退化规则和提交方式。新增 T191：PERF-snapshot 补到 30 个样本，PERF-bridge-gate 进历史。T191 不在 T099 的依赖里：T099 只要求夜间作业通过一次，两项只补趋势数据 |
| v1.3.60 | 2026-10-26 | T187 开工前按守则第 8 条拆分（估计约 1,200 行，区间 1,050–1,300；T064 拆分时估的 740 行漏了 21 个剧本的真实提示词与准备文件、报告的新取值、`cli_sessions`、真实报告入库，以及几个剧本的布置）：T187 收窄为真实模式与安全约束（约 660 行），新增 T192 剧本补全（其余 10 个剧本，约 540 行）。两者都改执行者与剧本表，串行；T066 改为也依赖 T192 |
| v1.3.61 | 2026-10-26 | T190 写完才统计行数，+287，越过硬停止线 240（守则第 8 条要求每完成一个模块就统计）。守卫本身已完成、负面样例有效，裁定上限提到 310、硬停止线 330，不压缩。样例只覆盖到 211 个可选属性中的 134 个，其余由新增的 T193 按 schema 生成实例补上；T151 改为也依赖 T193 |
| v1.3.62 | 2026-10-26 | T188 开工前按守则第 8 条拆分（直接相加约 690 行，乘 1.2 约 830，超过硬停止线 600）：T188 收窄为 Rust 的报告校验、已验证范围与 compat-framework 进 `ci pr`（约 345 行，UNIT-compat-tools 留下）；新增 T194，承接 TS 的 `rec-shape-diff` 与 `trace-ids --compat`（约 485 行，新增 UNIT-rec-shape-diff、UNIT-trace-ids-compat）。两者互不依赖；T066 改为也依赖 T194。另：v1.3.61 插入 T193 时把 T188 一行接到了同一行末尾，本次修正 |
| v1.3.63 | 2026-10-26 | 用户决定派 T195：e2e 跑的时候每个用例的 App 都会激活、抢前台，用户没法同时用这台电脑。只有 `@focus` 用例真正需要焦点，其余的改为不激活。另：T187、T188 写完后越过硬停止线，T187 提高上限，T188 压缩测试，记在各自任务书的第二次裁定里 |
| v1.3.64 | 2026-10-26 | T190 合并。新增 T196：T190 跑带记录的 CI 时，两处与它无关的宿主测试在高负载下失败（信任扫描的墙钟上限、宿主生命周期的 SIGTERM 顺序），单独重跑都通过；T099 改为也依赖 T196 |
| v1.3.65 | 2026-10-26 | 用户决定建 GitHub 公开仓库、CI 上 GitHub、每个任务一个 PR，不重写历史（`docs/meetings/2026-10-26-github-remote/`），替换 U-P1。新增 T197 启用 Actions，T099 改为也依赖 T197，T099 的 20 次连跑与 T189 剩下的 50 次连跑都在 GitHub 的 macOS runner 上做。T187、T189 合并 |
| v1.3.66 | 2026-10-26 | T197 第一阶段合并：GitHub CI 成为合并的门槛，main 设了保护规则（8 个检查）。新增 T198：桌面主进程 bridge 单测的 `settle()` 固定等 10 ms，在 GitHub runner 上偶发失败；T099 改为也依赖 T198 |
| v1.3.67 | 2026-10-26 | 新增 T199：网关同步的一个用例在 GitHub runner 上偶发失败；T099 改为也依赖 T199。用户下班前决定：手上的 T192、T195、T196、T197 做完就停，T193、T198、T199 明天再派 |
| v1.3.68 | 2026-10-27 | 10-26 夜里的 nightly 在 e2e 全集里抓到 E2E-single-instance 没标 `@focus`（T195 的前台检查生效），派 T195 修复 1。T199 收入 T196 的两处遗留（cargo 重新链接后宿主的首次执行、`fake_agent_host_from` 的宿主回收）。派发 T193、T198、T199 |
| v1.3.69 | 2026-10-27 | 按 T197 落实后的情况改写 1.8：标题改为"CI（GitHub Actions，本机可复现）"；统一入口、环境、机器级锁、验收记录、每晚作业、截图基线、M1a 退出、本机替代不了的项各行改写；"以后建远端时"改为"仓库设置" |
| v1.3.70 | 2026-10-27 | T193、T198 合并。新增 T200：T199 在 runner 上查明 E2E-NFR1-4 的偶发失败是产品问题，窗口重连时主进程约 1% 的概率卡住；修复不在 T199 的范围内，另立任务。T099 改为也依赖 T200 |
| v1.3.71 | 2026-10-28 | T200 合并。派发 T066、T101、T102、T105。新增 T201：T066 的真实冒烟发现宿主在运行时装好之前就启动适配器，第一个回合失败，与设计 5.2.12 不符；T066 在兼容套件里先等运行时就绪再建会话，不放宽检查。T099 改为也依赖 T201 |
| v1.3.72 | 2026-10-28 | 新增 T202：T066 的真实冒烟发现 Claude 的思考流显示不出来（宿主没有请求思考显示），计划确认的 `reject` 会结束回合（设计 5.3.6、5.6.3 已按实测更正）。T099 改为也依赖 T202 |
| v1.3.73 | 2026-10-28 | T101、T102 合并：K5 有条件通过，T158 不触发；K6 通过，T119 不触发。新增 T203：T201 发现现有的宿主用例会经生产路径的 CLI 发现，对本机真实的 Claude 执行 `--version`。T099 改为也依赖 T203 |
| v1.3.74 | 2026-10-28 | T066（K12 通过）、T201 合并。新增 T204：以前入库的 SP-1、T003 录制里留着用户 skill 的 `input.hint`，脱敏工具也认不出 Codex 的 MCP 服务器名（T066、T102 发现）。T099 改为也依赖 T204 |
| v1.3.75 | 2026-10-28 | T202、T203、T114 合并（COMPAT-claude-thinking 通过）。新增 T205：IT-runtime-first-prompt-waits 和 `gold_b_claude_approval` 在 runner 上各偶发失败一次。T099 改为也依赖 T205 |
| v1.3.76 | 2026-10-28 | T204 合并。新增 T206：NFR9 的崩溃用例在 runner 负载下又超时一次（T199 修过同一处）。T099 改为也依赖 T206 |
| v1.3.77 | 2026-10-28 | T205 合并。新增 T207：原生扩展的中继用例在 PR #22 的 runner 上超时一次，还没派发。T099 改为也依赖 T207 |
| v1.3.78 | 2026-10-30 | T206 合并。新增 T208：e2e 在 runner 上又有两处偶发失败（`E2E-quit-confirm` 退出后的 status、E2E-NFR1-4 重载后的历史）；新增 T209：codex 0.166.0 的漂移要审阅。T099 改为也依赖 T208、T209。派发 T207、T208、T209、T110 |
| v1.3.79 | 2026-10-30 | T209、T110 合并。新增 T210：脱敏和扫描看不到被切进多个 chunk 的文本（T110 发现） |
| v1.3.80 | 2026-11-02 | T207、T210 合并。GitHub 停用 macOS 14 的 runner，用户决定只支持最近两三年的 macOS，最低支持版本提到 15（`docs/meetings/2026-11-02-macos-floor/`）：1.6、1.8、R7、Q24 各处随之改写；新增 T211（作业改名 `security-peer`，每晚在 macOS 15、26 上跑），T099 改为也依赖 T211 |
| v1.3.81 | 2026-11-02 | 新增 T212（CI 上 e2e 失败时附件被下一轮清空，T208 发现）、T213（`host/exit` 之后宿主退出得快，客户端按 5.8.1 不交付已到的应答，GOLD-B 收尾偶发失败）。T099 改为也依赖这两项 |
| v1.3.82 | 2026-11-02 | T211 合并：对端校验的作业改名 `security-peer`，每晚在 macOS 15、26 的 runner 上跑，构建产物的最低系统版本是 15.0。T213 合并：`host/exit` 的应答读不到时，以 EOF 或 `PeerExited` 结束也算退出已受理（5.2.13 补一句）。T212 合并：e2e 的两轮各用自己的输出目录，CI 失败时两轮的附件都进构件。新增 T214（确认退出后桌面可能再拉起宿主，T213 发现），T099 改为也依赖它。T214 合并：决定退出后控制连接不再重连、launcher 不再拉起宿主。新增 T215（握手被拒时桌面有时只看到 `closed`，不弹重启；重启后窗口不再连接，T214 发现），T099 改为也依赖它。T208 合并：idle 退出用例改为等 dev-auth 宿主按孤儿规则退出并核对审计；StreamList 的 layout effect 不再撤回事件未到的滚动；`e2e-repeat` 加 `workers` 输入。T215 合并：握手被拒时宿主送完错误只半关闭写端，等客户端关闭（最多 2 s），03-protocol-v1 补一句；重启宿主后失败的窗口重新载入。T099 依赖的任务至此全部合并 |
| v1.3.83 | 2026-11-02 | T099 开工：退出候选 18b3640 的 `ci` 运行里 IT-lifecycle 的清理用例偶发失败（测试没等 `trap` 生效），候选作废。新增 T216（只改测试），T099 改为也依赖它；T216 和 T099 已做的基础设施（`e2e-repeat` 的降速与 @focus 分轮、登记表两处）合并后，再定新候选，所有运行在新候选上重做。MAN-keyboard 由用户在 18b3640 的 e2e 构建上做完，7 项全部通过；过程中发现点击面板卡片不会把键盘焦点移进面板，新增 T217，T099 改为也依赖它。T216 合并：清理用例的子进程先报就绪再起宿主。新增 T218（T216 连跑时发现录制导出用例在负载下偶发超时），T099 改为也依赖它。T218 合并：adapter 中途退出时，runtime 不转发 SDK 先给出的 prompt 失败，回合由 `AdapterExited` 结束（产品缺陷，违反 5.2.6；5.2.6、06 各补一句）。T217 合并：点击面板空白处移焦点；RP-3 读页面焦点，不看窗口是否在前台（5.7.8 补一段）。T099 依赖的任务至此全部合并。T099 两部分合并：退出候选 ec459fd 上 GitHub 的四项全部通过，MAN-keyboard 入证据；本机 nightly 按用户决定不跑（`docs/meetings/2026-11-02-perf-local/`），`trace-ids verify --milestone M1a` 有 7 个编号未完成，K4 待同步会决定 |
| v1.3.84 | 2026-11-02 | M1a 同步会（`docs/meetings/2026-11-02-m1a-sync/`）：PERF 只记录、不卡闸门（D1）；IT-sys-peer-current 由 macOS 26 runner 代替、改为不适用（D2）；MAN-keyboard 不重做（D3）；真实兼容在 M1b 再跑（D4）；K4 通过（D5）。T099 打勾。新增 T219 落实 D1、D2，合并后打 `gate/m1a`，再派 M1b 第一波 |
| v1.3.85 | 2026-11-02 | T219 合并：nightly 在托管 runner 上跑 `perf`、e2e 跑 PERF-bridge-gate，只记录（摘要的 `perf` 列表、结果 `measured`）；登记表新增 `record` 状态，9 个 PERF 编号改为只记录；IT-sys-peer-current 不适用。1.6、1.8、5.4、5.5、5.7、T155 随之改写。`gate/m1a` 候选 5da6f1c：`ci` 通过，nightly 的 e2e 里 PERF-bridge-gate 压力用例失败（`perf`、`differential` 被 fail-fast 取消），不打 tag；新增 T220，修好后换候选再验 |
| v1.3.86 | 2026-11-03 | 派发 T220 与 M1b 第一波的 T160、T120、T111。T120 开工后越过硬停止线，拆出 T221（`DiffCache`、`git/file_diff` 与 hunk 切分）和 T222（`git/status`、`git/branches`、`cupper diff`），新增 IT-git-file-diff、IT-git-status；T121 改为依赖 T221，T123、T125 改为依赖 T222；M1b 关键路径由 17 增至 19。新增 T227（T199 修过的网关同步用例在 T222 的 PR 上又失败一次）。T121 开工前估算后拆成 T121（写操作，关键路径）、T228（SP-5 的 82 个用例，IT-git-hunk）、T229（Q32、LFS、故障点，IT-NFR9-failpoints-git）；T179 改为也依赖 T228、T229。T141 执行中推算会越过 1,000，按宿主与界面拆开：T141 只做宿主的 `session/set_config`，界面与 E2E-full-access-native 移到新增的 T231。新增 T230（T112 发现宿主从不写 `upstream_retry` notice，按设计 upsert 要改 `ItemPatch`，超出就地修的上限），IT-K18-upstream-retry 由 T112 移来。T228 合并：SP-5 的 82 个 hunk 用例改写成表驱动的 Rust 测试，走产品的写路径（79 行改写、3 行不适用）。T230 合并：回合里第一次重试时开一条 `upstream_retry` notice，之后用 `item.updated` 更新 attempt，回合结束时关闭，不改协议。T141 合并：宿主的 `session/set_config`，档位规则、`mode_set_by`、`full_access_confirmed_at`，带回复的 `AgentPort::set_config`，未连接时下次 attach 应用（02 补写）。T173 合并：`docs/manual/` 下的 MAN-S1–S4 检查表和统一的人工证据格式，trace-ids 加 `any` 精度。T112 合并：codex 形态的 K2、K3、K4、K7、K12、K17 进程级用例；就地修了 Codex 在会话打开时的登录错误没有做 K14 改判。T121 合并：三个写方法共用一条写路径，操作与范围对应，仓库档的 notice 经会话 actor 写；5.2.10 补写。T227 合并：原因是 T156 在回合开始时写的 `host.updated` 落进合并窗口、隔开了两条 delta；用例的 windowed 客户端只订阅会话流；修前 600 次败 54 次，修后 600/600。T126 合并：`files/search`、提示内容映射、`workspace/open`；匹配器改用 MIT 的 fuzzy-matcher（nucleo-matcher 是 MPL-2.0，5.2.11 改写）；合并时与 T160 在 `settings.rs` 冲突，由编排者解决。T160 合并：自用构建 Cupper Local（独立身份与数据目录、ad-hoc 签名加 hardened runtime、fuses 同发布只关 cookie 加密、不带 source map 和测试钩子），nightly 的 `selfuse` 作业在托管 runner 上构建并核对；用户文档在 `docs/user/`；runner 上的五轮查出 T225。T223 合并：已发布迁移脚本按 sha-256 锁定，每个表结构版本有宿主生成的样例库，IT-migrations-samples 守住（5.4.6 写明改表结构的步骤）。T226 合并：失败的回合在 Settle 之前写一条 `error` 条目（attach 被拒、prompt 失败、适配器意外退出带 stderr 尾部），`FailureCode` 到 `Guidance` 穷举映射，agent 的错误文本在会话入口脱敏；02、05、06 随之补写。T222 合并：`git/status`、`git/branches`、`cupper diff`；IT-git-status 查出取回代码里未合并路径被覆盖成 modified 的错误并已修。T225 合并：控制连接不可用时按 ⌘Q 或 SIGTERM，退出判定在 `before-quit` 里同步完成，嵌套的 `app.quit()` 被 Electron 撤回，App 关窗后留着；改为下一个回合再退出（07 的 `lifecycle` 补写），E2E-quit-during-reconnect 守住。T143 合并：代码高亮（JavaScript 正则引擎、固定 class）、计划与计划药丸、错误条目的恢复指引；截图页的等宽字体接上夹具里的中文子集。T221 合并：`DiffCache` 存 tree 对和文件列表，`git/file_diff` 按需重新生成补丁并切单位，大 hunk 转 blob（5.2.10 改写）。**`gate/m1a` 打在 1f972d2**：它的 `ci`（41597322966）和 nightly（41597345134）全部通过，`trace-ids verify --milestone M1a` 为 0 of 288 未完成（记录在 `docs/tasks/T099-m1a-exit/gate-1f972d2/`）。T224 合并：重启用例的两条路径各有确定性的用例，读时钟前先等运行时做完手头一步；修前 800 次败 50 次，修后 800/800。T220 合并：PERF-bridge-gate 先建会话、趁渲染进程空闲点开，再开始洪流，负载不变；托管 runner 上"没有流重置"也只记录（D1），e2e-repeat 同口径；修后三个用例各 20 次全过。`gate/m1a` 的新候选等 T224 合并。T156 合并：会话按回合和待处理请求计数，监护 actor 持有防休眠断言，`host.updated.power_assertion` 跟随，有序退出释放（5.2.13 补实现要点）。T120 合并（收窄后）：`git/diff` 的四种范围，HEAD 经仓库档 `branch --show-current` 取得（5.2.10 补进只读命令）；评审时 `DiffCache` 整个移给 T221（只写不读的缓存不进 main）。T111 合并：宿主按 agent 各起一个运行时，Codex 的 CLI 解析到原生二进制、codex-acp 从包内复制、未信任的项目在拉起适配器前拒绝（`FailureCode` 附加 `project_untrusted`）、空闲适配器回收（`AdapterExited` 加 `reclaimed`）、`agents/restart`；06、03 随之补写。新增 T226（T143 发现宿主从不写 `error` 条目：设计 5.5.2、06 的 K17、11 都要求写，计划漏了），E2E-error-guidance 由 T143 移到 T226，新增 IT-error-item，T112 改为也依赖 T226。T160 改为依赖 T225：E2E-selfuse-replace 要等包被换掉后能正常退出。新增 T225（T160 在 runner 上发现重连途中退出 App 会卡住，产品缺陷，新增 E2E-quit-during-reconnect；用户安装自用构建之前合并）。新增 T224（T111 加的重启用例在 T220 的 PR 上偶发失败，只改测试）。新增 T223（P-4 缺的样例库、通用迁移用例和已发布脚本的锁定，T160 发现；用户安装自用构建之前合并），新增 IT-migrations-samples。SP-6 改在 GitHub runner 上跑（`docs/meetings/2026-11-03-sp6-runner/`）：T103、T104、T108 的测量只记录，浸泡缩短到约 5 小时，场景 6 仍由作者手动做；设计 5.9.6、5.9.7 随之改写 |
| v1.3.87 | 2026-11-04 | 派发 T123、T130、T229、T231。T123 开工前定下四项附加：`git/status` 的 `repo_config_changed`、`ErrorReason::signing_failed`、超时 `git_commit`（5 分钟）、推送不拿 `RepoLock`（设计在合并时补）。T130 开工前估算约 1,710 行，拆出 T232（文件树）和 T233（Git 操作与提交弹窗，依赖 T123）；审查面板的界面用例按三个任务拆成 UI-review-panel、UI-review-tree、UI-review-commit，T233 另有 UNIT-review-commit；T130 不再依赖 T123；T179 补依赖 T232、T233。新增 T234（T229 发现：unstaged 视图漏掉同一秒内同大小的改动），T179 补依赖 T234。T229 合并（PR #61）：Q32 对仓库档写操作确认有效，LFS 写操作正常，登记故障点 `git.before_apply`、`git.after_apply`；评审时新增 T235（经 cupper 暂存的 LFS 对象只在 cupper 的私有目录里），T179 补依赖 T235。T231 合并（PR #60）：权限按钮与"{模型} {强度} ⌄"选择器，完全访问只经原生确认，E2E-full-access-native 连跑 10 次全过；`Menu.tsx` 的两种勾选写法由 T130 统一。T123 合并（PR #63）：用户档的 `git/commit`、`git/push`，附加 `git/status.repo_config_changed` 与 `signing_failed`，Q23 自动验证三项、其余写成作者可选的手动说明（卷宗 notes）；设计 5.2.10、5.3.4 随之补充。T234 合并（PR #64）：快照档的 git 改在工作区顶层运行（`write-tree` 回写 index 时按相对路径 lstat，在工作区外漏掉 racy 条目的 smudge），新增 IT-git-racy-unstaged，T229 的绕法去掉；设计 5.2.10、5.8.5 随之修改。T124 开工前估算约 830 行，拆出 T236（崩溃恢复与故障点，IT-NFR9-failpoints-worktree 移过去），T125、T172 改为依赖 T236。新增 T237（T235 开工时发现：仓库档里宿主的 git-lfs 会执行仓库配置里 `lfs.extension.*` 指定的程序），T179 补依赖 T237。T130 合并（PR #62）：审查面板的主文档部分与给 T131 的 diff 视图接口（`review/view.ts`），菜单的勾选统一为 `checked`/`radio`；基线 10 张来自 runner。spike-run workflow 先于 T104 合并。T124 合并（PR #66）：`session/create` 的 worktree 分支，在途标记为 FULL 落盘的 `workspace.preparing`，附加 `PauseReason::workspace_failed`；设计 5.2.6、5.2.10、5.5.2 随之补充。T235 合并（PR #67）：仓库档写 LFS 指针前把对象放进用户的 LFS 存储，设计 5.2.10、5.8.5 随之补充；test-repeat 补上下载 git-lfs（PR #69）；T237 补 UNIT-git-lfs-store。T104 合并（PR #68）：Q29 的双源原型与 runner 上 30 次冷启动的场景 9（只记录），**K9 通过**，做 T131，T139 不触发；Q29 关闭。T131 开工前估算约 1,320 行，拆出 T238（hunk 按钮与行内评论，E2E-review-comment、E2E-SEC-revert-confirm 移过去），M1b 关键路径由 19 增至 21。T232 合并（PR #70）：文件树、文件行操作、点击跳转，菜单经指针关闭时不再把焦点送回触发按钮；新增 T239（`workspace/open` 附加 `path`）。T236 合并（PR #71）：worktree 准备途中崩溃后的重做与接管，已登记但目录已删时写 `workspace.failed{not_found}`，IT-NFR9-failpoints-worktree。T125 开工前估算约 805 行，拆出 T240（归档、恢复、重命名、列出已归档、删除项目，连同归档恢复的用例），T151、T153 补依赖 T240。T233 合并（PR #72）："Git 操作"菜单与提交弹窗（原生 `<dialog>`），按语义码给出失败指引；review 的单测共用 `review/test-harness.tsx`。T125 合并（PR #73）：`worktree/check` 的 7 条规则与两种提示，设计 5.2.10 随之补充。T237 合并（PR #74）：空钩子目录只读、会执行程序的 LFS 配置按非标准处理、离线覆盖、宿主不 smudge 本地没有的对象（附加 `lfs_object_missing`），设计 5.2.10、5.3、5.8.5 随之补充。T240 做到一半估算会越过硬停止线，拆出 T241（会话恢复，`session_read_only` 随之移过去）；原来的归档恢复用例拆成 IT-session-archive、IT-session-restore；T151、T153 补依赖 T241。T146 合并（PR #76）：回合折叠与"用时"、晚到输出与"最终退出码"、`may_still_run`，修了晚到输出读错字段的缺陷。T240 合并（PR #78）：归档、重命名、列出已归档、删除项目，附加 `session_archived`；T241 补它留下的三处缺口。T239 合并（PR #77）：`workspace/open` 附加 `path`。T104 遗留的剪贴板读回问题在 T238 的 runner 上闭环（读得太早，带等待地轮询就对上了） |
| v1.3.88 | 2026-11-04 | T140 开工前拆分：宿主、驱动和 `cupper send --steer` 留在 T140（宿主侧由 CLI 用上），界面拆到新增的 T242（插话的界面，M，E2E-composer-steer-default 随之移过去，2.7 第 5 条的插话路径也改落在 T242）；T149 补依赖 T242。T140 开工前估约 760 行，再拆出 T243（能力降级：计划与思考，S，IT-degrade-plan、IT-degrade-thinking 随之移过去，T179 补依赖它），T140 停止线 650；T132 的截图在 runner 上两次停在顶部，查出消息流贴底跟随会被非用户的 scroll 事件取消，新增 T245（S，UNIT-stream-follow），T148 补依赖它；T145 开工前估约 700，拆出 T244（斜杠命令、↑ 恢复与发送快捷键，E2E-slash-commands、E2E-send-key-setting 随之移过去；T242 补依赖它，T148 补依赖它），T145 只做图片；插话在途时再来的 `steer` 附加 `FallbackReason::steer_pending`（设计在合并时补）。T132 合并（PR #79）：回合改动卡片与撤销，审查面板加隐藏的 `turn` 范围。T140 合并（PR #82）：Steer 的宿主、驱动和 `cupper send --steer`，附加 `steer_pending`。T243 合并（PR #83）：计划与思考的能力跟着 agent 给出的选项走，只决定入口。T142 合并（PR #80）：`@` 文件引用与拖入文件，ShellAPI 附加 `pathForFile`。T241 合并（PR #81）：`session/restore`（重建或只读）、附加 `session_read_only`、`project/remove` 先问遍再归档 |
| v1.3.89 | 2026-11-09 | 停了几天后开工。新增 T246：codex 0.167.0（11-06 发布）让 nightly 的 `codex-drift` 每晚失败，要审阅，T179 补依赖它。派发 T245（T132 的执行者）；T127、T172 开工；T131 去掉临时例外后合并。PR #79 的合并（496f82fa）GitHub 一直没识别为已合并，今天推送 main 之后才识别。T131 合并（PR #75）：审查文档在跨源 iframe 里，@pierre/diffs 1.6.4，临时的 `minimumReleaseAgeExclude` 已去掉；许可证门禁改为对 SPDX 标识大小写不敏感。新增 T247：test-repeat 的 vitest 判定被颜色码挡住，T245 的 40 次通过被记成失败。T245 合并（PR #86）：只有用户的操作能让消息流离开底部，T132 截图里的位置固定已去掉。T246 合并（PR #90）：codex 0.167.0 的漂移已审阅，nightly 的 codex-drift 恢复通过。T247 合并（PR #93）：test-repeat 判定前去掉颜色码。T238 合并（PR #88）：审查文档的 hunk 按钮与行内评论，T104 的剪贴板读回闭环（读得太早）。T249 合并（PR #91）：rusqlite 0.41.1，SQLite 3.54.1，宿主代码不变。T161 合并（PR #89）：nightly 的 release-config，与 IT-selfuse-build 共用一份扫描。T172 合并（PR #85）：NFR-2 重发、NFR-9 两种崩溃、6 个会话并行的端到端用例，IT-NFR9-failpoints 三个子编号核对通过。新增 T249：RUSTSEC-2026-0459 让所有 PR 的 `license` 检查失败，宿主的 rusqlite 要升到 0.41.1。T151 开工前估约 640，拆出 T248（连接与已归档会话，S，新增 UI-settings-archived，UI-settings 的合集补上它），T148 补依赖它。T127 合并（PR #87）：`host/storage`、`host/purge_snapshots`，每个仓库一道快照闸 |
| v1.3.90 | 2026-11-10 | T150 开工前，把 T101 汇报里"设计 5.2.9 要补的规则"六条写进设计：宿主 bundle 先在 LaunchServices 登记（5.7.2 的 `hostLauncher`，宿主启动时也检查）、主线程改跑 NSApplication（5.2.3）、系统单独拉起的宿主只转交点击后退出（5.2.13 第 1 步）、有序退出时清掉通知、`host.updated` 附加 `notification_auth`（03）、宿主带自己的名称和图标（5.10.1）；目标 App 按路径找；T150 的第一条验收写进 5.2.9；Q2 关闭；通知正文只用内置文案、不放 agent 原文，开关沿用已有的三个按原因的设置键；授权被拒的界面提示移到 T147。T244 开工：从 T145 的分支开出（共用弹出层，串行）；设计 5.7.4 补"斜杠命令""↑ 恢复上一条"两条。T145 合并（PR #84）：图片经粘贴、拖入和"+"添加，缩略图只用本地 object URL；输入框只在拖入时定位，免得改变阴影的绘制顺序。T150 第 0 步用 T101 的原型补验第一条验收，用户在场，通过：helper 跑 NSApplication 后四次点击都没有 -600、没有 Finder 对话框，也没有再拉起宿主；Q2 的条件全部满足。T150 开工前估约 1,690，拆成 T150（主线程与通知身份，新增 UNIT-host-bundle-identity）、T250（弹出通知，IT-notifier-record、UNIT-notifier-no-actions 移过去）、T251（点击与导航，新增 IT-notifier-click，E2E-notification-navigate、MAN-notification-product 移过去）；T148、T155、T170 改为依赖 T251。开关沿用已有的三个按原因的设置键，不新增 `notifications.enabled`；系统单独拉起的宿主一律交 URL；URL 格式 `<scheme>://session/<id>[?request=<id>]`（5.2.9、5.7.2 补写）。App 图标做了三轮备选，用户都不满意，决定先放一放：T150 只写宿主的名称，图标随定稿的 App 图标在 T250 一起加（Electron 的默认图标不在 node_modules 里，取它要么下载要么入库一份替身，都是要扔掉的东西；通知中心在 helper 第一次连上通知服务时才读取名称和图标，T150 不调用通知接口）。T244 合并（PR #95）：斜杠命令菜单（与 `@` 列表共用弹出层）、↑ 恢复上一条、`keys.ts` 的发送与排队判定 |
| v1.3.91 | 2026-11-10 | App 图标定稿（`docs/meetings/2026-11-10-app-icon/`）：杯里的小角色，默认配色拿铁，母版和六套配色放在会议物料里；T250 的前提满足，icns 由母版生成。新增 T252"App 图标颜色"（UNIT-app-icon-pref、UI-icon-colour）：设置 → 外观里选六套配色之一，只改变 App 运行时 Dock 里的图标，访达、启动台和系统通知里仍是默认图标；依赖 T147、T250，排在 B5，不在 M1b 的退出条件里。设计 5.7.2 加 `appIcon` 模块，5.7.4 的外观分区加"图标颜色"。T252 的编号改为 release 里程碑（不在 M1b 的退出条件里）。T150 合并（PR #96）：宿主主线程跑 NSApplication，退出的 Apple Event 走有序退出（5.2.13 补写），拉起前在 LaunchServices 登记宿主，宿主 Info.plist 写构建种类的显示名称。T151 合并（PR #92）：索引流附加 `settings.updated`、`IndexView.settings`，`agents.updated` 带 git 与 git-lfs 版本（等第一条 agent 状态再写），设置页框架与 agent 状态，错误条目的"查看 agent 状态"；PROP-stream-seq 的 shuttle 线程显式给 256 KiB 栈（视图变大后越过默认 60 KiB，macOS 上是无输出的 SIGBUS） |
| v1.3.92 | 2026-11-10 | T250 开工（T150 的执行者接着做）。T147 开工前调整范围：外观分区的主题覆盖、半透明侧边栏、语言覆盖背后的功能还不存在（主题覆盖与半透明侧边栏是 T152 实现，英文是 T154 补齐），做成开关就是没人用的控件；改由 T152 加"主题""半透明侧边栏"、T154 加"语言"、T252 加"图标颜色"，外观分区由第一个合并的建。T147 补依赖 T248（同一张分页表，从 T248 的分支开出）。T147 开工前估约 665：去掉"默认权限"（宿主没有对应的设置，新增待定问题 Q44）和特权操作 `settings`（剩下的各行都不需要特权确认，没有使用方），安装命令行工具留在 T147，估约 575，停止线 600、硬线 680。T242 合并（PR #97）：运行中发送键插话、排队键排队，`composer.followUpQueue` 对调，不能插话时排队并提示，回退 toast，回复迟迟不来时 1 秒后提示，RP-12 的跟进走同一条路径。T248 合并（PR #98）：已归档会话（按游标翻页、恢复进行中、`read_only` 的说明）、连接与设备，共用 `CommandButton`；分页按设计 5.7.4 的顺序，T147 之前默认显示已归档会话。T147 做完存储后推算约 750，越过硬线 720：安装命令行工具拆成新增的 T253（S，新增 UNIT-install-cli，依赖 T151、T248，与 T147 并行，各在分页表里加一行）；T147 停止线 700。新增待定问题 Q44（默认权限）。T250 合并（PR #99）：拿铁图标（脚本生成 icns，主 App 与宿主共用，macOS 15 上与系统 App 一致）、UserNotifications、宿主 `notifier`（按原因的内置文案、三个开关、record）、`host.updated.notification_auth`，授权在宿主启动时申请（5.2.9 补写）。T251 宿主这一侧做完（+704）后推算约 935，越过硬线 830：桌面导航、`deeplink` 与 E2E-notification-navigate、MAN-notification-product 拆到新增的 T254（S）；T251 合并后点通知已能激活或启动 App，T254 接上跳到会话；T148、T155、T170 改为依赖 T254。T253 合并（PR #102）：`PrivilegedAction` 附加 `install_cli`（主进程在 `~/.local/bin` 建链接，先查 App 在"应用程序"文件夹里，不覆盖用户的文件），设置页"命令行工具"，`docs/user/` 改为指向设置页（5.7.2 补写）；新增 UI-settings-cli。新增 T255：e2e-repeat 一条用例都没跑时判为成功（T149 的执行者发现）。T251 合并（PR #103）：点击回调（`userInfo` 带 ID）、`ui/navigate` 只发 control、等 `notifier_settle` 后按路径激活外层 App、UI 不在时交 URL、系统单独拉起的宿主只转交后退出、`test/notification_click`（5.2.9 补写）。T255 合并（PR #104）：e2e-repeat 两组合计一条用例都没跑时判失败，摘要写出每组的条数。T147 合并（PR #101）：通用、通知（授权被拒的提示）、存储（`purge_snapshots`）三页，宿主 `host.prevent_idle_sleep`，开关滑块改用新令牌 `--color-switch-thumb`（5.7.10 补写），修了 T248 不稳定的用例。T149 合并（PR #100）：宿主 `session/queue_edit`（`replace`、插进去之后才取出的 `steer`）、排队消息行的"插话"、菜单和原行编辑；e2e 的两轮失败都在测试（断言太宽、菜单的焦点陷阱与偏好的时序）。T252 合并（PR #106）：外观分区与"图标颜色"（六套配色，prefs `appearance.iconColour`，主进程 `appIcon` 只改运行时的 Dock 图标），包体约 +717 KiB。T171 合并（PR #107）：E2E-S3（审查、行内评论作为附件、按 hunk 暂存、提交）、E2E-S4（插话、排队、编辑排队消息、两次 Esc 中断），没有暴露产品缺陷。新增 T256（用户试用自用构建发现：发送后不回到底部、滚动条压住内容且样式默认、消息流与输入框之间没有间距）。新增 T257（界面从不上报在场，前台正看着会话时也弹通知）、T258（宿主只在启动时查询通知授权），都由 T254 的真实复核发现。T256 合并（PR #108）：用户发送后消息流回到底部并恢复贴底，滚动条贴在会话区右侧、样式同 Codex（新 token `--color-scrollbar-thumb`，5.7.10 补写），最后一行与输入框之间 16px。T254 合并（PR #105）：主进程转发 `ui/navigate`、`deeplink`（按构建注册 scheme，只认一种路由），导航在窗口连上数据连接之前每次加载都重发；用户在自用构建上完成 MAN-notification-product，真实复核查出并修好"重启宿主后导航丢失"，第 10 步（注销）按用户决定由用例覆盖（5.7.2 补写）。通知四个任务完成 |
| v1.3.93 | 2026-11-13 | 停了两天后开工。main 停在 06f5cb87 期间 nightly 每晚失败：`codex-drift` 报新版本（新增 T259）；E2E-review-comment 两晚、helpers 未捕获错误一次、UNIT-views-differential 超时一次（新增 T260）；T179 补依赖 T259、T260。派发 T257、T258、T259、T260。T259 合并（PR #109）：codex 0.168.0 的漂移已审阅，3 处新变化都是可选字段，codex-acp 2.2.2 不受影响；0.167.1、0.167.2 与 0.167.0 相同。新增 T261：协议没变的补丁版本也让 nightly 报未审，与已审记录逐行相同的漂移改为视为已审。T257 合并（PR #110）：窗口经自己的连接上报在场，前台看着的会话不再弹通知；评审查出焦点进审查文档的 iframe 会被当成不在前台，已修。T258 合并（PR #111）：桌面窗口回到前台时宿主重新查询通知授权，在系统设置里打开后不用重启宿主。T261 合并（PR #112）：codex 的新版本没有自己的记录时，漂移与已审记录逐行相同就沿用那条结论。T260 合并（PR #113）：审查用例等高亮画完再悬停；窗口关闭时去掉 Electron 44 的可见性监听（复现不了，按栈修）；差分测试每个用例一个测试。T107 合并（PR #94）：Electron 45.2.3，MAN-keyboard 由用户在 45.2.3 上做完（7 项通过）；T260 为 44 加的临时代码随之删掉。派发 T103。T103 合并（PR #114）：SP-6 场景 1–4、7、8 在 runner 上测完，冷启动尾部（p95 30–36 s）有数量级问题、慢在窗口一侧，翻页锚点位移 26 px，场景 8 在 Playwright 下检测不到遮挡；热启动在 e2e 构建上测不了（dev_key 只认拉起宿主的进程，等 Q35）。T159 触发，拆出 T262（冷启动尾部）、T263（翻页锚点）；新增 Q45（启动时是否恢复上次的会话） |
| v1.3.94 | 2026-11-16 | 周末停了两天。周五晚断网，T262、T263 的执行者中途停下，今天接着做。nightly 11-13 起 `codex-drift` 报 codex 0.169.0 未审（新增 T264，T179 补依赖）；11-15 的 e2e 有一次 E2E-slash-commands 失败，在 main 上连跑确认中。派发 T264。E2E-slash-commands 在 main 上一次 1 份、一次 2 份各连跑 30 次全过（43789736161、43789739278），按偶发记，再出现再立任务。T264 合并（PR #117）：0.169.0 的新字段都是可选的，2.2.2 不出错；`moderation` 只影响显示，交接给 T113。T263 合并（PR #116）：翻页后守住锚点直到用户滚动，runner 上场景 4 从 22/60 页 26 px 降到 0。T262 合并（PR #115）：渲染进程的三个启动标记；按标记计冷启动 p95 约 2.0 s，T103 的长尾是 Playwright 自身的启动开销，没有修产品代码，T103 的判读在其评审里更正。派发 T155（性能回归）、T159（先剖析流式渲染）、T108（只做浸泡，场景 6 等作者）。T155 合并（PR #118）：PERF-ui-stream、PERF-ui-long-session、PERF-ui-switch、PERF-ui-occluded 进 nightly，只记录；场景 8 在 Playwright 下环境不合格；流式消息带代码块时渲染进程内存 1,037 MB，交 T159。GitHub API 额度一度用完（每小时 5,000 次，各 agent 共用），轮询间隔放宽到 2 分钟。派发 T182（发布组里不需要账号的一项，提前做）。T159 合并（PR #119）：流式时超长块分片渲染、事件按类型判别校验；runner 上输入延迟 p95 495 → 37 ms、输出到屏幕 1,936 → 97 ms、洪流帧时间 417 → 31 ms、切换 169 → 127 ms。作者补截了 Codex 的截图、实测了 ↑ 和数字键；派发并合并 T106：Q36、Q38、Q39、Q41 关闭，Q37、Q40 部分关闭，设计 5.7.4、5.7.7、5.7.8、5.7.10 按更正清单修改，T152 可以开工，派发 T152。T182 合并（PR #120）：产物按内容指纹扫描 SDK 和 Claude Code，THIRD_PARTY_NOTICES.txt 进发布包；规模越过硬线才停下，提到 850 不拆。用户定了 Q44（按 agent 做默认权限，完全访问每次确认，交 T144）和 Q45（跟 Codex 一样：启动停在新建会话页、预选上次的项目，交 T144）。T152 合并（PR #121）：T106 的更正落进实现，暗色主题、主题设置、半透明侧边栏、缩放时的交通灯、侧边面板 spring；ui-baseline 加 `all` 输入；MAN-ui6-shell 用户定以后再做。派发 T144（新建会话页，含 Q44、Q45）、T153（会话管理界面与快捷键，含悬停卡片）。T153 开工前估约 1,010 行，拆出 T265（会话管理界面：菜单、弹窗与悬停卡片），T153 只留快捷键与菜单；派发 T265。T144 开工前估约 890 行，拆出 T266（默认权限、启动预选与顶栏标题，T144 合并后开工）；Q45 里上次的项目已不存在时退回列表第一个。T265 的 M2 实际 598 行（估 250），再拆出 T267（悬停卡片、`opener` 替身、两个端到端用例，T265 合并后开工）。T153 合并（PR #124）：应用菜单照 Codex 分组、文案中文化，会话间的快捷键（含 ⌘⌥A、按住 ⌃Tab），PERF-ui-switch 补"下一个需要处理的会话"。T144 合并（PR #122）：新建会话页（两种 agent、工作区与分支、第一条消息前的缓存能力、完全访问经原生确认），空缓存首次探测；新增 T268（能力缓存变化时通知界面）。T108 的浸泡跑完：300 分钟，四个进程的增长都在 5.9.6 上限内。T108 浸泡部分合并（PR #125），场景 6（MAN-ime）待作者，T108 保持未完成。派发 T266、T268。T265 合并（PR #123）：会话操作与弹窗、侧边栏和顶栏菜单；合并前两次合 main（T153 的三处冲突、T144 的 14 张基线重画）。T268 合并（PR #126）：`agents.updated` 带 `capabilities_rev`，界面按 agent 让能力查询失效。T266 合并（PR #127）：Q44 默认权限、Q45 启动预选项目、顶栏会话标题；合并前两次合 main（T265、T268）。用户说今天收尾后不再派新任务，在手的任务都已合并 |
| v1.3.95 | 2026-11-23 | 停了一周后开工。main 停在 71c84c72 期间 nightly 每晚失败：e2e 的 E2E-NFR1-3 两个用例每晚挂（`activatePanel` 十次 Tab 到不了请求面板），E2E-presence-suppresses-notification 三晚挂、E2E-review-comment 一晚挂（新增 T270）；11-19 起 `codex-drift` 报 codex 0.170.0、0.171.0 未审（新增 T269）。派发 T269、T270、T267、T170。四个 PR 的 `license` 都被新公告 RUSTSEC-2026-0592（`url` 2.5.8）挡住，新增并派发 T271。T271 合并（PR #132），随后把 main 合进 T269、T267、T270、T170 的分支重跑。T267 合并（PR #129）；T269 合并（PR #128）；T270 合并（PR #130），分支上的 nightly e2e 94/94；T170 合并（PR #131），顺带补上 `session/mark_read`。在手的任务都已合并。用户决定体验类人工验收不再作为闸门（`docs/meetings/2026-11-23-manual-acceptance/`）：MAN-ui6-shell、MAN-ui6-full、MAN-ime 改为 na，T108 关闭，T148 由执行者自行比对，派发 T148。T148 的偏差清单 30 条：A、B 留在 T148（含外框结构 A1），C、D、I、J 拆成 T272；C2 并入 T154。用户同意 MAN-S1–S4 和 T113 由子 agent 用真实 CLI 跑（新增 T273，排在 T113 后），授权 T174 读自用构建的日志。派发 T272、T113、T174。T174 统计：自用构建的日志只覆盖 11-10 约一个半小时，10 次订阅全是快照，参数不改，只补 PROP-retention-boundary。T113 开工前估算发现兼容套件只支持 Claude，代码部分拆成 T274、T275，T113 留真实运行。T272 的 C 组写完已 +295，I、J 拆成 T276。T174 合并（PR #133）；T274 合并（PR #136）。用户说这一波做完今天收工。T148 合并（PR #134），接着按 T272、T276 的顺序重画基线后合并。T272 合并（PR #135）；T276 合并（PR #137）。今天收工，T275、T113、T273 留到下次 |
| v1.3.96 | 2026-12-07 | 停了两周后开工。main 停在 b9a7b05b 期间 nightly 每晚失败：E2E-NFR9-cli-crash 每晚挂（T272 给出错卡片加了"显示详情"，断言没跟上），E2E-S3 两晚挂在点击超时（新增 T277）；11-24 起 `codex-drift` 报 codex 0.172.0–0.174.0 未审（新增 T278）。派发 T277、T278、T275、T154；T113 等 T275 合并后再跑。PR 的 `license` 被撤回的 `pin-project-lite 0.2.17` 挡住，新增并派发 T279。T279 合并（PR #141）；T275 合并（PR #139）；T278 合并（PR #140）。T113 重新派发（只剩真实运行）。T277 合并（PR #138），分支 nightly 99/99；T154 合并（PR #142），英文 runner 上查出并修好启动确认框的语言 |
