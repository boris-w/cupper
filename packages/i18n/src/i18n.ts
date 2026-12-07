// UI text keyed by semantic codes (design 5.7.7). The host sends codes, never
// text; each feature keeps its text in `locales/<locale>/<feature>.json`, one
// i18next namespace per file. M1a ships one language; M1b adds English.

import { createInstance, type i18n } from "i18next";

import command from "./locales/zh-CN/command.json" with { type: "json" };
import common from "./locales/zh-CN/common.json" with { type: "json" };
import composer from "./locales/zh-CN/composer.json" with { type: "json" };
import host from "./locales/zh-CN/host.json" with { type: "json" };
import menu from "./locales/zh-CN/menu.json" with { type: "json" };
import privileged from "./locales/zh-CN/privileged.json" with { type: "json" };
import request from "./locales/zh-CN/request.json" with { type: "json" };
import review from "./locales/zh-CN/review.json" with { type: "json" };
import session from "./locales/zh-CN/session.json" with { type: "json" };
import settings from "./locales/zh-CN/settings.json" with { type: "json" };
import shell from "./locales/zh-CN/shell.json" with { type: "json" };
import sidebar from "./locales/zh-CN/sidebar.json" with { type: "json" };
import stream from "./locales/zh-CN/stream.json" with { type: "json" };
import update from "./locales/zh-CN/update.json" with { type: "json" };

export const DEFAULT_LOCALE = "zh-CN";

/** The app's languages (UI-5): Simplified Chinese, and English for every other. */
export const LOCALES = ["zh-CN", "en"] as const;

export type Locale = (typeof LOCALES)[number];

/**
 * The app's language for a preference, `system` or one of `LOCALES`, and the
 * system's preferred language: Chinese of any script is the app's Chinese,
 * any other language English.
 */
export function resolveLocale(choice: string, system = ""): Locale {
  const wanted = choice === "system" ? system : choice;
  return wanted.toLowerCase().startsWith("zh") ? "zh-CN" : "en";
}

const resources = {
  "zh-CN": {
    ...{ command, common, composer, host, menu, privileged, request, review, settings, shell },
    ...{ sidebar, session, stream, update },
  },
};

export type Namespace = keyof (typeof resources)["zh-CN"];

export const NAMESPACES = Object.keys(resources[DEFAULT_LOCALE]) as Namespace[];

/**
 * An i18next instance for `locale`, ready on return: the text is bundled, so
 * nothing loads. A locale without text falls back to the default one.
 */
export function createI18n(locale: string = DEFAULT_LOCALE): i18n {
  const instance = createInstance();
  void instance.init({
    lng: locale,
    fallbackLng: DEFAULT_LOCALE,
    resources,
    ns: NAMESPACES,
    initAsync: false,
    // React and the native dialogs both take plain text; HTML escaping would
    // show up as `&lt;`. Agent text goes through `escapeInvisible` instead.
    interpolation: { escapeValue: false },
  });
  return instance;
}
