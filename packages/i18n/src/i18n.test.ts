/// <reference types="vite/client" />
import { describe, expect, test } from "vitest";

import { createI18n, DEFAULT_LOCALE, NAMESPACES, resolveLocale } from "./i18n";

describe("createI18n", () => {
  test("is ready on return, with every feature file as a namespace", () => {
    const i18n = createI18n();
    expect(i18n.isInitialized).toBe(true);
    expect(NAMESPACES).toEqual([
      "command",
      "common",
      "composer",
      "host",
      "menu",
      "privileged",
      "request",
      "review",
      "settings",
      "shell",
      "sidebar",
      "session",
      "stream",
      "update",
    ]);
    expect(i18n.t("command:new_session")).toBe("新会话");
    expect(i18n.t("update:ready")).toBe("重启以更新");
  });

  test("English for English, the default locale for a language without text", () => {
    expect(createI18n("en").t("command:archive")).toBe("Archive Session");
    expect(createI18n("en").t("stream:group_read", { count: 1 })).toBe("Read 1 file");
    expect(createI18n("en").t("stream:group_read", { count: 2 })).toBe("Read 2 files");
    expect(createI18n("fr").t("command:archive")).toBe("归档会话");
  });

  test("both languages have the same keys, an English plural standing for one", () => {
    const i18n = createI18n();
    for (const ns of NAMESPACES) {
      const chinese = new Set(Object.keys(i18n.getResourceBundle(DEFAULT_LOCALE, ns) as object));
      const english = Object.keys(i18n.getResourceBundle("en", ns) as object).map((key) =>
        chinese.has(key) ? key : key.replace(/_(one|other)$/, ""),
      );
      expect(new Set(english), ns).toEqual(chinese);
    }
  });

  test("the language: the preference over the system's, Chinese of any script, else English", () => {
    expect(resolveLocale("system", "zh-Hans-CN")).toBe("zh-CN");
    expect(resolveLocale("system", "zh-TW")).toBe("zh-CN");
    expect(resolveLocale("system", "fr-FR")).toBe("en");
    expect(resolveLocale("system")).toBe("en");
    expect(resolveLocale("en", "zh-CN")).toBe("en");
    expect(resolveLocale("zh-CN", "en-US")).toBe("zh-CN");
  });

  test("interpolates values as plain text", () => {
    const i18n = createI18n();
    expect(i18n.t("command:session_n", { n: 3 })).toBe("前往会话 3");
    expect(i18n.t("command:session_n", { n: "<b>&" })).toBe("前往会话 <b>&");
  });

  test("keys are semantic codes and every text is a non-empty string", () => {
    const i18n = createI18n();
    for (const ns of NAMESPACES) {
      const bundle: Record<string, unknown> = i18n.getResourceBundle(DEFAULT_LOCALE, ns);
      for (const [key, text] of Object.entries(bundle)) {
        expect(key, `${ns}:${key}`).toMatch(/^[a-z][a-z0-9_]*$/);
        expect(text, `${ns}:${key}`).toEqual(expect.stringMatching(/\S/));
      }
    }
  });

  test("no text file repeats a key: JSON would keep the last one silently (T253)", () => {
    const files = import.meta.glob<string>("./locales/*/*.json", {
      query: "?raw",
      import: "default",
      eager: true,
    });
    expect(Object.keys(files).length).toBeGreaterThan(NAMESPACES.length - 1);
    for (const [file, text] of Object.entries(files)) {
      const keys = [...text.matchAll(/^\s*"([^"]+)"\s*:/gm)].map((match) => match[1]);
      expect(
        keys.filter((key, n) => keys.indexOf(key) !== n),
        file,
      ).toEqual([]);
    }
  });
});
