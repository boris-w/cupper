# T275 笔记

## 三项

1. Claude 的 MCP 服务器名：照 T204 对 Codex 的做法，先取名再全局替换。名字取自工具结果里键名以 `mcp_servers` 结尾的列表（`pending_mcp_servers`、`failed_mcp_servers`）、"Some MCP servers are still connecting: a, b." 这类文本，以及 `mcp__<服务器>__<工具>` 工具名里的服务器部分。名字可以带空格（"claude.ai Xxx" 与工具名里的 `claude_ai_Xxx` 能对上）。替换顺序改成先跑原有规则、再换名字，所以工具名仍整个换成 `mcp__<redacted>`，和以前的输出一样。
2. `words`、`scan` 的绝对路径：T204 已经做完（2921fcbe，带用例 "words and scan take absolute paths, wherever they run"），本任务不改。
3. `rec-shape-diff`：`_meta` 的键路径记到 `toolResponse` 为止，下面随工具不同的键不再列出。

## 已入库数据的复扫（2026-12-07，本机，只记计数和文件名）

- `scan testdata docs/tasks/*/ci/*.json`：371 个文件，干净。
- `words --list`（主工作树的本机敏感词清单）：同样 371 个文件，干净。
- 新规则在内存里对 `testdata/recordings` 的 72 份录制重新脱敏一遍，逐行比对：0 份会变化。没有改动任何已入库文件。
