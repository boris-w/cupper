# T278 汇报

- 执行者：子 agent（CI 与工具）
- 分支：`chore/T278-codex-drift-0174`
- 完成日期：2026-12-07
- PR：#140 https://github.com/boris-w/cupper/pull/140
- CI：https://github.com/boris-w/cupper/actions/runs/47742344670 。在新头 `e5e10dc4`（编排者合入 main，带进 T279）上 8 个检查都通过。
  - 第一次运行时 `license` 没过：`pin-project-lite 0.2.17` 被撤回，与本任务无关，T279 已修。
- 分支上的 nightly：https://github.com/boris-w/cupper/actions/runs/47737799758 ，结论 success。
  - 其中 `codex-drift (ubuntu-24.04)`（job 146361823359）通过。
  - 判通过的条件是漂移和记录逐行相同，所以 linux-x64 上的漂移和本机 darwin-arm64 上记下的一致。

## 做了什么

1. **确认 npm 上的新版本**：
   - npm 的 `latest` 是 0.174.0，基线是 0.163.0。
   - 0.171.0 之后有三个版本：0.172.0（11-24）、0.173.0（12-02）、0.174.0（UTC 12-04；任务书写的是 12-07）。
   - 本机 `check` 在记录之前退出码是 1：34 个方法的参数变了，没有方法消失，也没有方法变成 experimental。
2. **分清新变化出自哪一版**：
   - 从 npm 取了 0.171.0–0.173.0 的平台包，核对 integrity，同样只跑 `generate-json-schema`，用 `drift.ts` 逐版两两比较。
   - 先用这个办法重算 0.171.0 对基线的漂移，和已有记录逐行相同，说明比较方法与记录时一致。
   - 0.171.0 → 0.172.0：Bedrock 登录、错误类别、realtime 条目、`thread/start`；
   - 0.172.0 → 0.173.0：适配器用到的方法上没有变化；
   - 0.173.0 → 0.174.0：其余全部。
   - 和 0.171.0 的记录逐行比：多出 3 个方法（`account/login/start`、`thread/delete`、`thread/start`），10 个方法的内容变了，其余 21 个逐行相同。
3. **逐条查对 codex-acp 2.2.2 的源码**（只读）：

| 变化 | 版本 | 适配器的处理 | 影响 |
|---|---|---|---|
| `CodexErrorInfo` 加了 `apiKeySpendLimitExceeded`、`projectSpendLimitExceeded`、`organizationSpendLimitExceeded` | 0.172.0 | 映射表只有 `usageLimitExceeded`（归为 `quota_exhausted`），这三种落到 `provider_error` | 不出错；**归类不准** |
| Bedrock 两种登录加了可选的 `providerId`（新定义 `BedrockProviderId`） | 0.172.0 | 只发 apiKey、chatgpt、chatgptDeviceCode | 无 |
| `thread/start` 和 `Thread` 加了可选的 `daybreakProgramPropagationEnrolled` | 0.172.0 | `threadStart` 只发 config、modelProvider、cwd、developerInstructions，也不读这个字段 | 无 |
| realtime 条目的 `sessionEndInputSaved` 改名为 `sessionInputSaved`，加了 `reason` | 0.172.0 | 忽略这两个通知 | 无 |
| `moderation` 加了 `promptWellbeingResults`（新定义 `PromptWellbeingResult`） | 0.174.0 | 实时和回放都不读 `moderation` | 无 |
| `imageGeneration` 加了可选的 `imageMetadata` | 0.174.0 | `imageResult` 只读 revisedPrompt、savedPath、result | 无 |
| MCP 启动状态通知加了 `durationMs`；`mcpServerStatus/list` 加了 `connectorId`；`thread/delete` 加了 `savedSideChatIds` | 0.174.0 | 不读或不发 | 无 |

   **去掉的字段**（任务书要求特别看）：只有 realtime 条目的 `sessionEndInputSaved`，属于改名，适配器忽略 realtime 通知。

4. **T274 的 Codex 剧本用到的方法**（单列给 T113）：
   - 用摘要逐个比较了 0.171.0 和 0.174.0，以下都相同：
     - `turn/start` 的 `collaborationMode`（即 `plan_mode`）；
     - `item/tool/requestUserInput`；
     - `item/fileChange/requestApproval`（`apply_patch` 的审批）；
     - 命令和权限的审批；
     - `turn/interrupt`、`turn/steer`、`item/plan/delta`、`thread/resume`、`thread/read`。
   - `thread/start` 只多了一个适配器不发的可选参数。
5. **补比响应 schema**（工具不比）：
   - 0.172.0 变了 17 个，0.173.0 变了 4 个，0.174.0 变了 19 个、新增 2 个。
   - 多数只因为上表里的定义而变。另有几处单独的变化，适配器都不读或不调用：
     - `ModelAccessPrograms.daybreakAvailability`；
     - `AppToolConfig.approvals_reviewer`：`configRead` 只读 model_provider 和 mcp_servers；
     - `Config` 去掉了 `client_search_provider`；
     - hook 的 `onFailure`、`additionalContextLimit`；
     - `fs/getMetadata` 的 `sizeBytes`；
     - `thread/guardianReview` 的 `assessment` 改成必填、新增 `usedRootEvidence`；
     - 两个 voice 新方法。
   - `DynamicToolCallResponse` 改成三种形式选一种，原来的写法仍是其中一种。适配器不注册 dynamicTools，收不到 `item/tool/call`。
6. **写入记录**：
   - 用 `review <dir> T113 <结论>` 写进 `testdata/codex-drift/reviewed.json` 的 0.174.0 条目，结论逐条写了上面的内容。
   - 以前的记录、基线和已验证范围都没有动。
7. **`notes.md`**：包含版本表、逐版比较、逐条审阅表（附源码里的函数名）、T274 方法的比较表和响应比较。

## 关键取舍

- **只记 0.174.0 一条**：nightly 只查 npm 的 latest。0.172.0 和 0.173.0 不单独记录，它们的变化在 0.174.0 的结论里按版本标明了。
- **先重算 0.171.0**：比较之前先确认重算出的漂移和已有记录逐行相同，这样逐版比较的结果可以直接拿来对照记录。
- **T274 方法另比一次**：工具只比适配器用到的方法，但 T113 关心的是剧本实际走的那几个。这些方法我用摘要逐个比了参数和用到的定义，结论是"逐个相同"。

## 验证方式

- **PR #140 上 8 个检查都通过**：run 47742344670，`e5e10dc4`。
- **分支上的 nightly `codex-drift` 判通过**：run 47737799758，job 146361823359。
- **本机**：
  - 记录之后 `check` 退出码 0；
  - `cargo xtask ci codex-drift --in nightly`：2 项通过；
  - `cargo xtask ci testdata-scan`：5 项通过；prettier 通过；
  - `cargo xtask size`：+0 −0，代码改动为 0。
- **隔离**：
  - codex 只运行了 `app-server generate-json-schema`，环境里只有 `HOME`、`CODEX_HOME`，都指向各自工作目录里的空目录，跑完只多了 `tmp/`；
  - 没有登录，没有发 prompt，没有读写 `~/.codex`；
  - 外发请求只到 npm，User-Agent 是 `cupper-research`；
  - 下载的包和临时脚本分开放在临时目录，用完已删除。
- **对照验收标准**：
  - [x] 记录已写入 `reviewed.json`，结论逐条说明了对 codex-acp 2.2.2 的影响。
  - [x] 分支上的 nightly `codex-drift` 判通过。
  - [x] PR 上 8 个检查都通过，链接见上。

## 提交列表

```
e5e10dc4 Merge branch 'main' into chore/T278-codex-drift-0174   （编排者合入 main，带进 T279）
046ed6ec docs(task): T278 notes: codex 0.172.0 to 0.174.0's drift, item by item
64846a0c test(codex-drift): the drift of codex 0.174.0, reviewed for T113
```

## 遗留问题 / 范围外发现

1. **给 T113**：
   - **T274 剧本用到的方法没有变化**，真实运行不受这次漂移影响。
   - **新增**：花费上限类的三种错误应该和 `usageLimitExceeded` 一样归为额度用尽，在适配器的映射表里补上即可。T113 真实运行时，如果额度用尽报的是这几种错误，会被归成 `provider_error`。
   - **仍然成立**：
     - imageGeneration 遇到 fileId 形式时，`imageResult` 抛 TypeError；
     - session/load 回放 fileId 形式的音频时显示不对；
     - `bioPolicy`、`modelNotFound`、`policyCapacityUnavailable` 仍落在 `provider_error`；
     - `moderation` 的 hide、block 不执行。
   - 用 `write` 重写基线后，0.165.0–0.174.0 的七条记录都会失效。
2. **工具的盲点依旧**：变体里再嵌一层的 `anyOf`，摘要看不到（T246 遗留）。这次的变化都在摘要能看到的层级。
3. **我的轮询脚本出过错**：第一次的脚本用了 zsh 的只读变量名 `status`，一启动就退出了；改名后重跑正常，没有多余的 gh 调用。
4. worktree 保留着。
