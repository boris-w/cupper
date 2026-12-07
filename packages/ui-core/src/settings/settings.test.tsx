// @vitest-environment jsdom
import { HostClient } from "@cupper/host-client";
import { MockHost, type Reply } from "@cupper/host-client/mock";
import {
  ICON_COLOUR_PREF,
  ICON_COLOURS,
  THEME_CHOICES,
  THEME_PREF,
  type Handshake,
} from "@cupper/shell-api";
import { createBrowserShell } from "@cupper/shell-api/browser-mock";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test } from "vitest";

import { HostContext, LocaleProvider, ShellProvider } from "../app/providers";
import { RouterProvider, useRouter } from "../app/router";
import { ToasterProvider } from "../feedback/toaster";
import { DEFAULT_PREFS } from "../layout/layout";
import { SettingsRow } from "../sidebar/parts";
import { StateProvider, UiProvider } from "../state/provider";
import { createUiStore, toSettings } from "../state/ui";
import { capabilities } from "../composer/test-capabilities";
import { SettingsPage } from "./SettingsPage";

afterEach(cleanup);

/** Claude running; Codex without its CLI, its runtime failed, with a value this build does not know. */
const AGENTS = {
  type: "agents.updated",
  data: {
    agents: [
      {
        ...{ agent: "claude", state: "running", rss_bytes: 734003200, config_dir: "ok" },
        cli: {
          path: "/opt/homebrew/bin/claude",
          version: "2.1.296",
          compat: "verified",
          install: "native",
        },
        adapter: { version: "0.91.0", runtime: "ready" },
        auth: { state: "logged_in", kind: "subscription", plan: "max" },
      },
      {
        ...{ agent: "codex", state: "unavailable", config_dir: "elsewhere" },
        adapter: { version: "2.2.2", runtime: "failed", failure: "network" },
        auth: { state: "logged_out" },
      },
    ],
    git: { version: "2.50.1" },
  },
};

/** A desktop window, and the CLI on weak authentication with a grant. */
const CLIENTS = {
  type: "clients.updated",
  data: {
    clients: [
      {
        conn_id: "c_1",
        principal_kind: "desktop_ui",
        role: "window",
        client_name: "Cupper",
        client_version: "0.1.0",
        since: 1,
        auth: "verified",
      },
      {
        conn_id: "c_2",
        principal_kind: "cli",
        client_name: "cupper-cli",
        client_version: "0.1.0",
        since: 1,
        auth: "weak",
        elevated: { scopes: [], expires_at: 9 },
      },
    ],
  },
};
/** The archived sessions' project. */
const PROJECT = {
  type: "project.upserted",
  data: {
    project_id: "p_1",
    name: "cupper",
    path: "/w/cupper",
    is_git: true,
    added_at: 1,
    position: 0,
    trust_state: "trusted",
  },
};
/** Turn completions not notified, the Mac kept awake. */
const SETTINGS = {
  type: "settings.updated",
  data: {
    settings: {
      "agents.claude.cli_path": null,
      "agents.codex.cli_path": null,
      "agents.env_passthrough": [],
      "worktrees.root": "/Users/a/.cupper/worktrees",
      "notifications.needs_action": true,
      "notifications.turn_completed": false,
      "notifications.error": true,
      "apps.terminal": "Terminal",
      "apps.editor": "TextEdit",
      "sessions.default_agent": "claude",
      "sessions.default_permission.claude": null,
      "sessions.default_permission.codex": null,
      "host.idle_exit_minutes": 10,
      "host.prevent_idle_sleep": true,
      "diagnostics.verbose": false,
    },
  },
};
/** Claude's cached capabilities: its permission modes. */
const CLAUDE_MODES = {
  captured_at: 1,
  capabilities: capabilities({
    config: [
      {
        ...{ id: "permission_mode", agent_option_id: "mode", current: "default" },
        values: [
          { value: "default", name: "Manual", risk: "normal" },
          { value: "acceptEdits", name: "Accept edits", risk: "elevated" },
        ],
      },
    ],
  }).data,
};
/** The worktrees' walk ran out of time. */
const STORAGE = {
  ...{ host_db: 52428800, raw_db: 1048576, blobs: 2048, snapshots: 3 * 2 ** 30, worktrees: 900 },
  ...{ partial: true, measured_at: 1700049600000 },
};
const host = (auth?: string) => ({
  type: "host.updated",
  data: {
    ...{ version: "0.1.0", weak_auth: false, pending_upgrade: false, power_assertion: false },
    ...(auth && { notification_auth: auth }),
  },
});
const archived = (n: number, title: string) => ({
  summary: { session_id: `s_${n}`, project_id: "p_1", title },
  archived_at: 1700049600000, // noon UTC: the same date in any time zone
});
/** Two pages: the first one's cursor leads to the second. */
const PAGES = [
  { sessions: [archived(8, "旧的会话")], next: { archived_at: 1700049600000, session_id: "s_8" } },
  { sessions: [archived(9, "")] },
];

/**
 * `auth`: `host.updated`'s `notification_auth`, absent by default; `prefs`:
 * what the shell holds.
 */
async function setup({
  auth,
  prefs = {},
  defaults = {},
}: {
  auth?: string;
  prefs?: Record<string, unknown>;
  defaults?: Record<string, string>;
} = {}) {
  const mock = new MockHost([{ method: "initialize", params: {}, result: {} }]);
  const settings = { ...SETTINGS, data: { settings: { ...SETTINGS.data.settings, ...defaults } } };
  mock.handle("stream/subscribe", ({ id, conn, params }) => {
    const { stream } = params as { stream: string };
    conn.reply(id, { result: { stream, mode: "snapshot", at_seq: 1, head_seq: 1, epoch: 1 } });
    const ops = stream === "index" ? [AGENTS, CLIENTS, PROJECT, settings, host(auth)] : [];
    const page = { stream, at_seq: 1, epoch: 1, page: 0, last: true, ops };
    conn.send({ jsonrpc: "2.0", method: "stream/snapshot", params: page });
    return undefined;
  });
  // The host answers restarts and restores when the test says.
  const held: ((answer: Reply) => void)[] = [];
  for (const method of ["agents/restart", "session/restore", "settings/update"]) {
    mock.handle(method, ({ id, conn }) => void held.push((answer) => conn.reply(id, answer)));
  }
  mock.handle("host/storage", () => ({ result: STORAGE }));
  // Claude's modes are cached; Codex's are not.
  mock.handle("agents/capabilities", ({ params }) => ({
    result: (params as { agent: string }).agent === "claude" ? { cached: CLAUDE_MODES } : {},
  }));
  mock.handle("session/list_archived", ({ params }) => ({
    result: PAGES[(params as { cursor?: object }).cursor ? 1 : 0],
  }));
  const client = new HostClient();
  const conn = mock.connect();
  conn.initialized = true;
  client.attach(conn.port(), {} as Handshake);
  const { shell, controls } = createBrowserShell({ info: { prefs } });
  const ui = createUiStore(
    { prefs: DEFAULT_PREFS, overlayOpen: false },
    { page: "session", sessionId: "s_1" },
  );
  const Main = () => {
    const { route } = useRouter();
    return route.page === "settings" && <SettingsPage route={route} />;
  };
  render(
    <ShellProvider api={shell} info={await shell.init()}>
      <LocaleProvider>
        <ToasterProvider>
          <HostContext value={{ client, state: client.state, handshake: undefined }}>
            <UiProvider ui={ui}>
              <StateProvider>
                <RouterProvider>
                  <SettingsRow />
                  <Main />
                </RouterProvider>
              </StateProvider>
            </UiProvider>
          </HostContext>
        </ToasterProvider>
      </LocaleProvider>
    </ShellProvider>,
  );
  await act(() => new Promise((done) => requestAnimationFrame(() => done(undefined))));
  return { controls, mock, held, ui };
}

const click = (name: string, within_: HTMLElement = document.body) =>
  fireEvent.click(within(within_).getByRole("button", { name }));
const card = (name: string) => screen.getByRole("region", { name });
const texts = (region: HTMLElement) =>
  [...region.querySelectorAll(".px-4 > *")].map((part) => part.textContent);

describe("UI-settings-agents", () => {
  test("the menu, the sidebar's row and 返回应用: back to where the settings came from", async () => {
    const { controls, ui } = await setup();
    const from = { page: "session", sessionId: "s_1" };
    act(() => controls.command({ id: "settings" }));
    expect(ui.getState().route).toEqual({ page: "settings", from });
    const nav = screen.getByRole("button", { name: "通用" });
    expect(nav.getAttribute("aria-current")).toBe("page");
    act(() => controls.navigate({ kind: "settings", section: "agents" }));
    expect(ui.getState().route).toEqual({ page: "settings", section: "agents", from });
    click("返回应用");
    expect(ui.getState().route).toEqual(from);
    click("设置");
    expect(ui.getState().route).toEqual({ page: "settings", from });
  });

  test("each agent's card; a value this build does not know reads 未知", async () => {
    const { ui } = await setup();
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "agents", "codex")));
    expect(texts(card("Claude"))).toEqual([
      "状态运行中",
      "命令行工具/opt/homebrew/bin/claude",
      "2.1.296 · 已验证",
      "适配器运行时就绪",
      "0.91.0",
      "登录已登录",
      "subscription · max",
      "配置目录使用登录 shell 里设置的目录",
      "内存占用",
      "700 MB",
    ]);
    expect(texts(card("Codex"))).toEqual([
      "状态不可用：没有找到 CLI",
      "命令行工具没有找到。在终端里安装后，点重启重新查找",
      "适配器运行时安装失败：网络错误",
      "2.2.2",
      "登录未登录",
      "在终端里运行以登录",
      "codex login",
      "配置目录未知",
    ]);
    expect(texts(card("Git"))).toEqual(["git", "2.50.1", "git-lfs", "没有找到"]);
    // An error's recovery step brings its agent's card into view.
    expect(document.activeElement).toBe(card("Codex"));
  });

  test("restart: agents/restart for the agent, busy until the host answers; a failure says so", async () => {
    const { mock, held, ui } = await setup();
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "agents")));
    click("重启", card("Codex"));
    expect(mock.requests.at(-1)?.params).toEqual({
      agent: "codex",
      command_id: expect.any(String),
    });
    const button = () => within(card("Codex")).getByRole<HTMLButtonElement>("button");
    expect([button().textContent, button().disabled]).toEqual(["正在重启", true]);
    const error = { code: -32000, message: "down", data: { code: "unavailable" } };
    await act(async () => held[0]?.({ error }));
    expect(screen.getByRole("status").textContent).toBe("重启失败（unavailable）");
    expect([button().textContent, button().disabled]).toEqual(["重启", false]);
  });
});

describe("UI-settings-archived", () => {
  test("a page at a time; a restore is busy until the host answers, then says how it came back", async () => {
    const { mock, held, ui } = await setup();
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "archived")));
    // The host's answers come through a message port: wait for them, not a timer.
    fireEvent.click(await screen.findByRole("button", { name: "加载更多" }));
    await screen.findByText("未命名会话");
    expect(texts(card("会话"))).toEqual([
      "旧的会话cupper · 归档于 2023/11/15",
      "恢复",
      "未命名会话cupper · 归档于 2023/11/15",
      "恢复",
    ]);
    const lists = mock.requests.filter((request) => request.method === "session/list_archived");
    expect(lists.map((request) => request.params)).toEqual([{}, { cursor: PAGES[0]?.next }]);
    fireEvent.click(
      within(card("会话")).getAllByRole("button", { name: "恢复" })[0] as HTMLElement,
    );
    expect(mock.requests.at(-1)?.params).toEqual({
      session_id: "s_8",
      command_id: expect.any(String),
    });
    expect(
      within(card("会话")).getByRole<HTMLButtonElement>("button", { name: "正在恢复" }).disabled,
    ).toBe(true);
    await act(async () => held[0]?.({ result: { mode: "read_only" } }));
    expect(screen.getByRole("status").textContent).toBe(
      "已恢复「旧的会话」，但 worktree 的分支已经不在了，只能查看",
    );
  });

  test("connections: the local clients, what weak authentication means, no devices yet", async () => {
    const { ui } = await setup();
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "connections")));
    expect(texts(card("本机客户端"))).toEqual([
      "Cupper桌面端 · 窗口 · 已校验代码签名",
      "0.1.0",
      "cupper-cli命令行工具 · 弱认证 · 已临时提权",
      "0.1.0",
      "弱认证开发构建的降级模式：连接凭启动时的一次性密钥认证，没有校验代码签名",
    ]);
    expect(texts(card("设备"))).toEqual(["还没有设备以后的版本支持从手机连接"]);
  });
});

describe("UI-settings-general", () => {
  test("general: the composer's keys UI preferences, keeping the Mac awake a host setting", async () => {
    const { mock, ui } = await setup();
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "general")));
    const composer = () => texts(card("输入框")).filter(Boolean).slice(0, 2);
    expect(composer()).toEqual(["发送消息Shift + Enter 换行，Command + Enter 排队", "Enter"]);
    screen.getByRole("button", { name: "Enter" }).focus();
    await userEvent.keyboard("{Enter}");
    const other = screen.getByRole("menuitemradio", { name: "Command + Enter" });
    await act(async () => void fireEvent.click(other));
    expect(composer()).toEqual([
      "发送消息Enter 换行，Command + Shift + Enter 排队",
      "Command + Enter",
    ]);
    // Queueing by default is a UI preference too; its description says what
    // Claude's steering does.
    const queue = within(card("输入框")).getByRole("switch", { name: "跟进消息默认排队" });
    expect(card("输入框").textContent).toContain("正在运行的命令会被移到后台");
    expect(queue.getAttribute("aria-checked")).toBe("false");
    await act(async () => void fireEvent.click(queue));
    expect(queue.getAttribute("aria-checked")).toBe("true");
    const awake = within(card("电源")).getByRole("switch");
    expect(awake.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(awake);
    expect(mock.requests.at(-1)).toMatchObject({
      method: "settings/update",
      params: { patch: { "host.prevent_idle_sleep": false } },
    });
  });

  test("Q44: each agent's default permission of its cached modes; a lost one follows the CLI", async () => {
    const { mock, ui } = await setup({
      defaults: { "sessions.default_permission.claude": "gone" },
    });
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "general")));
    const rows = () => texts(card("新会话")).filter(Boolean);
    await waitFor(() =>
      expect(rows()).toEqual([
        "Claude 的默认权限存下的模式 gone 已不在 Claude 的可选模式里，按沿用 CLI 配置处理",
        "沿用 CLI 配置",
        "Codex 的默认权限还没有 Codex 的可选权限模式，新建一个会话后才有",
        "沿用 CLI 配置",
      ]),
    );
    within(card("新会话")).getAllByRole("button")[0]?.focus();
    await userEvent.keyboard("{Enter}");
    const modes = screen.getAllByRole("menuitemradio").map((item) => item.textContent);
    expect(modes).toEqual(["沿用 CLI 配置", "Manual", "Accept edits"]);
    await act(
      async () => void fireEvent.click(screen.getByRole("menuitemradio", { name: "Accept edits" })),
    );
    expect(mock.requests.at(-1)).toMatchObject({
      method: "settings/update",
      params: { patch: { "sessions.default_permission.claude": "acceptEdits" } },
    });
    // The settings page starts no adapter: Codex's empty cache stays empty.
    expect(mock.requests.filter((r) => r.method === "agents/refresh")).toEqual([]);
  });

  test("notifications: the switches as the settings are, each change a settings/update", async () => {
    const { mock, held, ui } = await setup();
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "notifications")));
    const region = card("什么时候通知");
    expect(texts(region).filter(Boolean)).toEqual([
      "需要你处理时agent 请求批准或向你提问",
      "回合完成时agent 做完了这一轮",
      "出错时回合失败或 agent 不可用",
    ]);
    const switches = within(region).getAllByRole("switch");
    expect(switches.map((one) => one.getAttribute("aria-checked"))).toEqual([
      "true",
      "false",
      "true",
    ]);
    fireEvent.click(switches[1] as HTMLElement);
    expect(mock.requests.at(-1)).toMatchObject({
      method: "settings/update",
      params: { patch: { "notifications.turn_completed": true } },
    });
    const error = { code: -32000, message: "no", data: { code: "forbidden" } };
    await act(async () => held[0]?.({ error }));
    expect(screen.getByRole("status").textContent).toBe("设置没有保存（forbidden）");
  });

  test("notifications: where to allow them once macOS has denied them, and only then", async () => {
    for (const auth of ["denied", "not_determined", "authorized"]) {
      const { ui } = await setup({ auth });
      act(() => ui.getState().navigate(toSettings(ui.getState().route, "notifications")));
      const hint =
        "系统没有允许 Cupper 发送通知在「系统设置」的「通知」里找到 Cupper，打开「允许通知」";
      expect(texts(card("什么时候通知")).includes(hint), auth).toBe(auth === "denied");
      cleanup();
    }
  });

  test("storage: each size as text, 未统计完 for a walk cut short; the purge through the shell", async () => {
    const { controls, mock, ui } = await setup();
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "storage")));
    const region = await screen.findByRole("region", { name: "占用空间" });
    expect(within(region).getByText("未统计完")).toBeTruthy();
    expect(texts(region)).toEqual([
      ...["会话数据库会话的事件、索引和设置", "50 MB"],
      ...["原始记录与 agent 往来的原始消息，用于诊断，保留 14 天", "1.0 MB"],
      ...["附件图片和长文本", "2.0 KB"],
      ...["快照对象回合前后的文件快照，用来查看和撤销各回合的改动", "3.0 GB", "清除"],
      ...["worktreecupper 新建的 worktree", "900 B"],
    ]);
    const refused = { code: "conflict", reason: "turn_running" };
    controls.setPrivilegedResult({ status: "failed", error: refused });
    await act(async () => click("清除", region));
    expect(controls.privilegedActions).toEqual([{ kind: "purge_snapshots" }]);
    expect(screen.getByRole("status").textContent).toBe("有回合正在运行，先停下回合再清除");
    controls.setPrivilegedResult({ status: "confirmed" });
    await act(async () => click("清除", region));
    const toasts = screen.getAllByRole("status").map((toast) => toast.textContent);
    expect(toasts.at(-1)).toBe("已清除快照对象");
    expect(mock.requests.filter((r) => r.method === "host/storage")).toHaveLength(2);
  });
});

describe("UI-settings-cli", () => {
  test("the page asks the shell to install, then says where the link is, or why there is none", async () => {
    const { controls, ui } = await setup();
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "cli")));
    const toast = () => screen.queryByRole("status")?.textContent;
    const install = async () => {
      await act(async () => click("安装", card("安装")));
      return toast();
    };
    // Cancelled in the dialog: nothing to say.
    expect(await install()).toBeUndefined();
    controls.setPrivilegedResult({
      status: "failed",
      error: { code: "unavailable", reason: "occupied", path: "/Users/me/.local/bin/cupper-dev" },
    });
    expect(await install()).toBe("/Users/me/.local/bin/cupper-dev 已经有别的文件，没有覆盖它");
    controls.setPrivilegedResult({ status: "busy" });
    expect(await install()).toBe("已有一个确认框打开，请先处理它");
    const link = "/Users/me/.local/bin/cupper-dev";
    controls.setPrivilegedResult({ status: "confirmed", result: { link } });
    expect(await install()).toBe(`命令行工具已在 ${link}`);
    expect(texts(card("安装"))[0]).toBe(`在终端里使用 cupper已安装：${link}`);
    expect(controls.privilegedActions).toEqual(Array(4).fill({ kind: "install_cli" }));
  });
});

describe("UI-icon-colour", () => {
  test("six colours, one chosen; a pick goes to the preference; a value this build does not know is latte", async () => {
    const { ui } = await setup({ prefs: { [ICON_COLOUR_PREF]: "teal" } });
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "appearance")));
    const radios = within(card("图标")).getAllByRole<HTMLInputElement>("radio");
    const chosen = () => radios.filter((radio) => radio.checked).map((radio) => radio.value);
    expect(radios.map((radio) => radio.value)).toEqual([...ICON_COLOURS]);
    expect(chosen()).toEqual(["latte"]);
    await act(async () => fireEvent.click(screen.getByRole("radio", { name: "夜色" })));
    expect(chosen()).toEqual(["night"]);
    expect(texts(card("图标"))[0]).toContain("只改变 cupper 运行时 Dock 里的图标");
  });
});

describe("UI-theme: the appearance section", () => {
  test("the theme follows the system unless pinned; the sidebar is translucent unless turned off", async () => {
    const { ui } = await setup({ prefs: { [THEME_PREF]: "sepia" } });
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "appearance")));
    const radios = within(card("界面")).getAllByRole<HTMLInputElement>("radio");
    const chosen = () => radios.filter((radio) => radio.checked).map((radio) => radio.value);
    expect(radios.map((radio) => radio.value)).toEqual([...THEME_CHOICES]);
    expect(chosen(), "a value this build does not know").toEqual(["system"]);
    await act(async () => fireEvent.click(screen.getByRole("radio", { name: "深色" })));
    expect(chosen()).toEqual(["dark"]);
    const translucent = screen.getByRole("switch", { name: "半透明侧边栏" });
    expect(translucent.getAttribute("aria-checked")).toBe("true");
    await act(async () => fireEvent.click(translucent));
    expect(translucent.getAttribute("aria-checked")).toBe("false");
  });

  test("the language follows the system unless chosen, and switches the text at once", async () => {
    const { ui } = await setup();
    act(() => ui.getState().navigate(toSettings(ui.getState().route, "appearance")));
    expect(document.documentElement.lang).toBe("zh-CN");
    screen.getByRole("button", { name: "跟随系统" }).focus();
    await userEvent.keyboard("{Enter}");
    const items = screen.getAllByRole("menuitemradio").map((item) => item.textContent);
    expect(items).toEqual(["跟随系统", "简体中文", "English"]);
    await act(
      async () => void fireEvent.click(screen.getByRole("menuitemradio", { name: "English" })),
    );
    expect(document.documentElement.lang).toBe("en");
    expect(screen.getByText("Language")).toBeTruthy();
    expect(screen.getByRole("button", { name: "English" })).toBeTruthy();
  });
});
