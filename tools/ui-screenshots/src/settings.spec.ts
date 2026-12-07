import type { EventBody } from "@cupper/protocol";
import { expect, test } from "@playwright/test";

import { open, text, violations } from "./serve";

/**
 * The index the pages show: Claude running; Codex without its CLI and logged
 * out; git without git-lfs; the desktop window and the CLI, the CLI on weak
 * authentication; the project of the archived session `methods.json` lists;
 * the settings, turn completions not notified.
 */
const INDEX = [
  {
    type: "agents.updated",
    data: {
      agents: [
        {
          ...{ agent: "claude", state: "running", rss_bytes: 734003200, config_dir: "default" },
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
          ...{ agent: "codex", state: "unavailable", config_dir: "default" },
          adapter: { version: "2.2.2", runtime: "ready" },
          auth: { state: "logged_out" },
        },
      ],
      git: { version: "2.50.1" },
    },
  },
  {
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
        },
      ],
    },
  },
  {
    type: "project.upserted",
    data: {
      project_id: "p_1",
      name: "cupper",
      path: "/work/cupper",
      is_git: true,
      added_at: 1,
      position: 0,
      trust_state: "trusted",
    },
  },
  {
    type: "settings.updated",
    data: {
      settings: {
        ...{ "agents.claude.cli_path": null, "agents.codex.cli_path": null },
        ...{ "agents.env_passthrough": [], "worktrees.root": "/Users/a/.cupper/worktrees" },
        ...{ "notifications.needs_action": true, "notifications.turn_completed": false },
        ...{ "notifications.error": true, "apps.terminal": "Terminal", "apps.editor": "TextEdit" },
        ...{ "sessions.default_agent": "claude", "host.idle_exit_minutes": 10 },
        ...{
          "sessions.default_permission.claude": null,
          "sessions.default_permission.codex": null,
        },
        ...{ "host.prevent_idle_sleep": true, "diagnostics.verbose": false },
      },
    },
  },
];

/**
 * Each page: its test, a section on it and what that section shows once
 * loaded, as text keys where the app's text (`ns:key`). General and
 * appearance run in English too (UI-locale).
 */
const PAGES = [
  ["general", "UI-settings-general", "settings:power", "settings:prevent_idle_sleep"],
  ["notifications", "UI-settings-general", "settings:notify_when", "settings:notify_needs_action"],
  ["appearance", "UI-icon-colour", "settings:icon", "settings:icon_colour"],
  ["storage", "UI-settings-general", "settings:storage", "1.0 MB"],
  ["agents", "UI-settings-agents", "Codex", "composer:agent_cli_missing"],
  ["archived", "UI-settings-archived", "settings:sessions", "Fix the build"],
  ["connections", "UI-settings-archived", "settings:clients", "settings:weak_auth"],
  ["cli", "UI-settings-cli", "settings:cli_section", "settings:cli_label"],
] as const;

for (const theme of ["light", "dark"] as const) {
  for (const [section, id, region, shows] of PAGES) {
    const english = section === "general" || section === "appearance";
    test(`${id} ${section} ${theme}`, { tag: english ? "@locale" : [] }, async ({ page }) => {
      await open(page, { info: { theme }, streams: { index: INDEX as EventBody[] } });
      const target = { kind: "settings", section };
      await page.evaluate((target) => window.cupperShell.navigate(target), target);
      const say = (value: string) => (value.includes(":") ? text()(value) : value);
      await expect(page.getByRole("region", { name: say(region) })).toContainText(say(shows));
      await expect(page).toHaveScreenshot(`settings-${section}-${theme}.png`);
      expect(await violations(page)).toEqual([]);
    });
  }
}
