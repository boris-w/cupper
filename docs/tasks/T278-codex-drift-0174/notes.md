# T278 notes

## 本机运行（darwin-arm64，2026-12-07）

- `fetch`：npm 的 `latest` 是 0.174.0，基线是 0.163.0。codex 平台包和 codex-acp 2.2.2 的 tarball 都对上了 integrity。
- `check`（记录之前）：退出码 1，34 个方法的参数变了，提示 "not reviewed yet"。没有方法消失，也没有方法变成 experimental。
- **0.171.0 之后 npm 上的版本**（时间是 UTC）：

| 版本 | 发布时间 |
|---|---|
| 0.172.0 | 11-24 00:09 |
| 0.173.0 | 12-02 02:23 |
| 0.174.0 | 12-04 02:12（任务书写的是 12-07） |

- **隔离**：
  - codex 只运行了 `app-server generate-json-schema`，环境里只有 `HOME`、`CODEX_HOME`，都指向各自工作目录里的空目录，跑完只多了 `tmp/`。
  - 没有读写 `~/.codex`，没有登录，没有发 prompt。
  - 外发请求只到 npm，User-Agent 是 `cupper-research`。
  - 下载的包和脚本分开放在临时目录，不进仓库，用完已删除。

## 新变化出自哪一版

从 npm 取了 0.171.0、0.172.0、0.173.0 的平台包，核对 integrity，同样只运行 `generate-json-schema`，用 `drift.ts` 逐版两两比较。先用同样的办法重算 0.171.0 对基线的漂移，和记录逐行相同，说明比较方法和记录时一致。

| 比较 | 结果 |
|---|---|
| 0.171.0 → 0.172.0 | `account/login/start`（Bedrock 的 `providerId`）、`CodexErrorInfo`（三种花费上限）、realtime 条目（`sessionInputSaved`）、`thread/start` 和 `Thread`（`daybreakProgramPropagationEnrolled`） |
| 0.172.0 → 0.173.0 | 适配器用到的方法上没有变化 |
| 0.173.0 → 0.174.0 | `AgentMessageModeration`（`promptWellbeingResults`）、`imageGeneration`（`imageMetadata`）、`mcpServer/startupStatus/updated`（`durationMs`）、`mcpServerStatus/list`（`connectorId`）、`thread/delete`（`savedSideChatIds`） |

和 0.171.0 那条记录逐行比：
- **多出 3 个方法**：`account/login/start`、`thread/delete`、`thread/start`；
- **内容变了的 10 个方法**：`error`、`item/completed`、`item/started`、`mcpServer/startupStatus/updated`、`mcpServerStatus/list`、`thread/realtime/item/completed`、`thread/realtime/item/started`、`thread/started`、`turn/completed`、`turn/started`；
- **其余 21 个与记录逐行相同**。

## 逐条审阅（codex-acp 2.2.2，`package/dist/index.js`，只读）

| 变化 | 版本 | 涉及的方法 | 适配器怎么用 | 影响 |
|---|---|---|---|---|
| `CodexErrorInfo` 加了 `apiKeySpendLimitExceeded`、`projectSpendLimitExceeded`、`organizationSpendLimitExceeded` | 0.172.0 | `error`、`thread/started`、`turn/*` | `sessionFailureKind` 查 `STRING_CODEX_ERROR_CATEGORIES`：`usageLimitExceeded` → `quota_exhausted`，新的三种不在表里 → `provider_error` | 不出错；**归类不准**，本该和 `usageLimitExceeded` 一样算额度用尽 |
| `LoginAccountParams` 的 `amazonBedrock`、`amazonBedrockAccessKeys` 加了可选的 `providerId`（新定义 `BedrockProviderId`，省略时用 Bedrock Mantle） | 0.172.0 | `account/login/start` | `accountLogin` 只发 `apiKey`、`chatgpt`、`chatgptDeviceCode` 三种；读账号时把 `amazonBedrock` 当作网关 | 无 |
| `ThreadStartParams` 加了可选的 `daybreakProgramPropagationEnrolled`；`Thread` 加了同名的可选字段 | 0.172.0 | `thread/start`、`thread/started`，以及各个返回 `Thread` 的响应 | `threadStart` 只发 `config`、`modelProvider`、`cwd`、`developerInstructions`；生成标题的临时线程只发 `cwd`、`ephemeral`；源码里没有这个名字 | 无 |
| `ThreadRealtimeItem` 的 `sessionEndInputSaved` 改成 `sessionInputSaved`，加了 `reason`（新定义 `ThreadRealtimeSessionInputReason`：`chunk`、`sessionEnd`） | 0.172.0 | `thread/realtime/item/*` | 这两个通知在忽略的列表里 | 无 |
| `AgentMessageModeration` 加了可选的 `promptWellbeingResults`（新定义 `PromptWellbeingResult`：`inputItemId`、`labels`、`scores`） | 0.174.0 | `item/*`、`thread/started`、`turn/*` | 实时和 `session/load` 回放都不读 `moderation` | 无（`hide`、`block` 不执行的问题见 0.171.0 的记录） |
| `ThreadItem` 的 `imageGeneration` 加了可选的 `imageMetadata`（后端为接收端选的每张图的元数据） | 0.174.0 | 同上 | `imageResult` 只读 `revisedPrompt`、`savedPath`、`result` | 无 |
| `McpServerStatusUpdatedNotification` 加了可选的 `durationMs` | 0.174.0 | `mcpServer/startupStatus/updated` | `McpStartupTracker.record` 按服务器名和 `threadId` 记状态，不读它 | 无 |
| `ListMcpServerStatusParams` 加了可选的 `connectorId`（按连接器筛工具） | 0.174.0 | `mcpServerStatus/list` | 只发 `cursor`、`detail`、`threadId`；源码里没有这个名字 | 无 |
| `ThreadDeleteParams` 加了可选的 `savedSideChatIds`（一并删除 TUI 存下的旁支对话） | 0.174.0 | `thread/delete` | `deleteThread` 只发 `threadId` | 无 |

**去掉的字段**：`ThreadRealtimeItem` 的 `sessionEndInputSaved`（改名），适配器忽略 realtime 通知。响应里去掉的见下文。

## T274 的 Codex 剧本用到的方法

用 `drift.ts` 的摘要逐个比较 0.171.0 和 0.174.0 的参数与它们用到的定义：

| 方法 | 结果 |
|---|---|
| `turn/start`（`collaborationMode`，即 `plan_mode`） | 相同 |
| `item/tool/requestUserInput`（`request_user_input`） | 相同 |
| `item/fileChange/requestApproval`（`apply_patch` 的审批） | 相同 |
| `item/commandExecution/requestApproval`、`item/permissions/requestApproval` | 相同 |
| `turn/interrupt`、`turn/steer`、`item/plan/delta`、`thread/resume`、`thread/read` | 相同 |
| `thread/start` | 只多了不发的可选参数 `daybreakProgramPropagationEnrolled` |
| `turn/completed` | 只变了 `moderation`、`imageGeneration` 和错误类别，见上表 |

T113 的真实运行不受这次漂移影响。额度用尽时，花费上限类的错误归类不准（见上表第一行）。

## 补充：响应 schema（工具不比）

把 `exp` 下的 `*Response.json` 和 `v2/*Response.json` 去掉 description、title 后逐版比较：

- **0.171.0 → 0.172.0**：变了 17 个。多数只因为 `Thread`、`CodexErrorInfo` 的变化，结论同上。另有：
  - `ModelListResponse` 的 `ModelAccessPrograms` 加了可选的 `daybreakAvailability`，适配器取模型列表时不读它；
  - `ConfigReadResponse` 的 `AppToolConfig` 加了 `approvals_reviewer`，适配器的 `configRead` 只读 `model_provider`、`mcp_servers` 和各层的 `mcp_servers`。
- **0.172.0 → 0.173.0**：变了 4 个。
  - `Config` 去掉了 `client_search_provider`；
  - `ConfiguredHookHandler` 加了 `onFailure`；
  - `fs/getMetadata` 加了 `sizeBytes`；
  - `thread/guardianReview` 的 `assessment` 改成必填。
  - 适配器都不读或不调用：它不调用 `configRequirements/read`、`fs/getMetadata`、`thread/guardianReview`。
- **0.173.0 → 0.174.0**：变了 19 个，新增 2 个。
  - 多数只因为 `moderation`、`imageGeneration`。
  - `DynamicToolCallResponse` 改成 `contentItems`、`structuredContent`、`errorMessage` 三选一，原来的 `contentItems` 加 `success` 仍是第一种。适配器不在 `thread/start` 里注册 `dynamicTools`，收不到服务端请求 `item/tool/call`，不用应答。
  - `ConfiguredHookHandler` 的 `mcp_tool` 加了 `additionalContextLimit`，`thread/guardianReview` 加了 `usedRootEvidence`，适配器不调用。
  - 新增 `account/voiceSettings/read`、`account/voiceSettings/write` 两个方法，2.2.2 不用。
- 方法清单：除了 0.174.0 新增的两个 voice 方法，客户端请求、通知、服务端请求都没有增减。

## 旧记录里的影响

仍然成立：
- `imageGeneration` 遇到 fileId 形式时，`imageResult` 抛 TypeError；
- `session/load` 回放 fileId 形式的音频时显示不对；
- `bioPolicy`、`modelNotFound`、`policyCapacityUnavailable` 仍落在 `provider_error`；
- `moderation` 的 `hide`、`block` 不执行。

## 规模

只改了 `testdata/codex-drift/reviewed.json`（记录数据）和这份笔记，都不计入规模，代码改动为 0。
