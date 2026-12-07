// The theme the windows follow (design 5.7.7, T152): the system's unless the
// settings pin one. `nativeTheme.themeSource` takes the preference, and
// `nativeTheme`'s update brings the change to every window (shell.ts). The
// language of the menus and the native dialogs follows the same way (T154);
// the windows resolve theirs from the same preference.

import { resolveLocale, type Locale } from "@cupper/i18n";
import {
  LANGUAGE_PREF,
  languageChoice,
  THEME_PREF,
  themeChoice,
  type ThemeChoice,
} from "@cupper/shell-api";

import type { PrefsListener } from "./prefs";

export interface ThemeDeps {
  prefs: { snapshot(): Record<string, unknown>; onChange(listener: PrefsListener): () => void };
  theme: { themeSource: ThemeChoice };
}

/** Sets the theme's source now and whenever the preference changes; returns the unsubscribe. */
export function followTheme({ prefs, theme }: ThemeDeps): () => void {
  const apply = (value: unknown) => {
    theme.themeSource = themeChoice(value);
  };
  apply(prefs.snapshot()[THEME_PREF]);
  return prefs.onChange((key, value) => {
    if (key === THEME_PREF) apply(value);
  });
}

/**
 * Gives `apply` the app's language now and whenever the preference changes:
 * the preference over `system`, the system's preferred language.
 */
export function followLanguage(options: {
  prefs: ThemeDeps["prefs"];
  system?: string;
  apply: (locale: Locale) => void;
}): () => void {
  const { prefs, system, apply } = options;
  const resolve = (value: unknown) => apply(resolveLocale(languageChoice(value), system));
  resolve(prefs.snapshot()[LANGUAGE_PREF]);
  return prefs.onChange((key, value) => {
    if (key === LANGUAGE_PREF) resolve(value);
  });
}
