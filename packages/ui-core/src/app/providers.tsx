// The roots of the component tree (design 5.7.5): the shell, the host
// connection, the text and the theme. The state layer (T080) builds on these.

import { connectShell, HostClient, type ClientState } from "@cupper/host-client";
import { createI18n, resolveLocale, type Locale } from "@cupper/i18n";
import {
  LANGUAGE_PREF,
  languageChoice,
  TRANSLUCENT_SIDEBAR_PREF,
  translucentSidebar,
  type Handshake,
  type ShellAPI,
  type ShellInfo,
  type Theme,
} from "@cupper/shell-api";
import {
  createContext,
  use,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { startup } from "./startup";

/** A context's value, or an error that names the missing provider. */
export function required<T>(value: T | null, name: string): T {
  if (value === null) {
    throw new Error(`${name} is missing above this component`);
  }
  return value;
}

export interface ShellValue {
  api: ShellAPI;
  info: ShellInfo;
}

const ShellContext = createContext<(ShellValue & { focusedAt: { current: number } }) | null>(null);

/** The shell, and when the window last came forward (design 5.7.8 rule 7), from the first render on. */
export function ShellProvider({ children, api, info }: ShellValue & { children: ReactNode }) {
  const focusedAt = useRef(0);
  useEffect(
    () => api.window.onFocusChange((focused, at) => focused && (focusedAt.current = at)),
    [api],
  );
  return (
    <ShellContext value={useMemo(() => ({ api, info, focusedAt }), [api, info])}>
      {children}
    </ShellContext>
  );
}

export const useShell = () => required(use(ShellContext), "ShellProvider");

export interface HostValue {
  client: HostClient;
  state: ClientState;
  handshake: Handshake | undefined;
}

export const HostContext = createContext<HostValue | null>(null);

const VALIDATION = import.meta.env.PROD ? "non_delta" : "all";

/** Opens this window's data connection once and follows its state. */
export function HostProvider({
  children,
  onClient,
}: {
  children: ReactNode;
  onClient?: (client: HostClient) => void;
}) {
  const { api } = useShell();
  // Production builds check every event but `item.delta` (design 5.7.6).
  // `onClient` hears of the client before anything below subscribes with it.
  const [client] = useState(() => {
    const created = new HostClient({ validation: VALIDATION });
    onClient?.(created);
    return created;
  });
  const [value, setValue] = useState<HostValue>({
    client,
    state: client.state,
    handshake: undefined,
  });
  useEffect(() => {
    const offState = client.onState((state) => {
      if (state.status === "ready") startup.connected();
      setValue({ client, state, handshake: client.handshake });
    });
    let offShell: (() => void) | undefined;
    let closed = false;
    connectShell(api.host, client).then(
      (off) => (closed ? off() : (offShell = off)),
      (err: unknown) => {
        console.warn("host: cannot open the connection", err);
        // The main process's code for a host it cannot reach.
        client.fail("host_unreachable");
      },
    );
    return () => {
      closed = true;
      offState();
      offShell?.();
      client.close();
    };
  }, [api, client]);
  return <HostContext value={value}>{children}</HostContext>;
}

export const useHost = () => required(use(HostContext), "HostProvider");

/** A text by `namespace:key`; values are interpolated as plain text. */
export type Translate = (key: string, values?: Record<string, unknown>) => string;

const I18nContext = createContext<Translate | null>(null);

export function I18nProvider({ locale, children }: { locale: string; children: ReactNode }) {
  const t = useMemo<Translate>(() => {
    const i18n = createI18n(locale);
    return (key, values) => i18n.t(key, values);
  }, [locale]);
  return <I18nContext value={t}>{children}</I18nContext>;
}

export const useT = () => required(use(I18nContext), "I18nProvider");

/** A UI preference from the shell, following later changes. */
export function usePref(key: string): unknown {
  const { api, info } = useShell();
  const [value, setValue] = useState(() => info.prefs[key]);
  useEffect(
    () => api.prefs.onChange((changed, next) => changed === key && setValue(next)),
    [api, key],
  );
  return value;
}

/** The app's language (design 5.7.7, T154): the settings' choice over the system's. */
export function useLocale(): Locale {
  return resolveLocale(languageChoice(usePref(LANGUAGE_PREF)), useShell().info.locale);
}

/** The text in the app's language, which a change of the setting switches at once. */
export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useLocale();
  useLayoutEffect(() => void (document.documentElement.lang = locale), [locale]);
  return <I18nProvider locale={locale}>{children}</I18nProvider>;
}

/**
 * The theme the shell reports: the system's, unless the settings pin one.
 * `data-theme` on the root sets the tokens' `color-scheme`. `data-translucent`
 * lets the window's material through the sidebar and the title bar (design
 * 5.7.4): only in the app, whose window has it, and while the setting is on.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const { api, info } = useShell();
  useLayoutEffect(() => {
    const root = document.documentElement;
    const apply = (theme: Theme) => (root.dataset.theme = theme);
    const translucent = (value: unknown) =>
      root.toggleAttribute(
        "data-translucent",
        info.shell === "electron" && translucentSidebar(value),
      );
    apply(info.theme);
    translucent(info.prefs[TRANSLUCENT_SIDEBAR_PREF]);
    const offTheme = api.system.onThemeChange(apply);
    const offPrefs = api.prefs.onChange(
      (key, value) => key === TRANSLUCENT_SIDEBAR_PREF && translucent(value),
    );
    return () => {
      offTheme();
      offPrefs();
    };
  }, [api, info]);
  return children;
}
