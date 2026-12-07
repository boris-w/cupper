// The main process (design 5.7.2): the app, its window, the hardening
// baseline (design 5.7.8), the control connection to the host, started
// before the app is ready (design 5.5.1), the quit check (NFR-8) and, in
// keyed builds, restarting a host it cannot verify (design 5.8.1), each
// window document's data connection through its window bridge (design 5.7.1),
// and navigation from the host's `ui/navigate` and from deep links (5.7.2).

import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

import { createI18n } from "@cupper/i18n";
import {
  DEFAULT_ICON_COLOUR,
  MAIN_DOCUMENT_CSP,
  REVIEW_DOCUMENT_CSP,
  type NavigateTarget,
} from "@cupper/shell-api";
import {
  app,
  autoUpdater,
  BrowserWindow,
  ipcMain,
  Menu,
  MessageChannelMain,
  nativeImage,
  nativeTheme,
  powerMonitor,
  protocol,
  session,
  shell,
} from "electron";

import { isReleaseLike } from "../shared/flavor";
import { followIconColour } from "./app-icon";
import { followLanguage, followTheme } from "./appearance";
import { COMMAND_CHANNEL, HOST_OPEN, NAVIGATE } from "../shared/ipc";
import { WindowBridges } from "./bridge/bridges";
import { startHost } from "./host";
import { deepLink, SCHEMES, sessionTarget, WindowNavigation } from "./deeplink";
import { catchUncaught } from "./errors";
import { confirmQuit, confirmRestart, tellRestartRefused, type Translate } from "./host/dialogs";
import { QuitGuard, type QuitHost } from "./host/lifecycle";
import { MainLog } from "./log";
import { menuTemplate } from "./menu";
import { installDialogStandIns } from "./e2e-dialogs";
import { appDirs, e2eDirs, type AppDirs } from "./paths";
import { Prefs } from "./prefs";
import { APP_SCHEME, APP_SCHEME_PRIVILEGES, appProtocolHandler } from "./security/app-protocol";
import { hardenWebContents } from "./security/navigation";
import { restrictPermissions } from "./security/permissions";
import { enforceSwitchAllowlist } from "./security/switches";
import { guardOf, watchInput } from "./input";
import { controlHost, Privileged } from "./privileged";
import { serveShell } from "./shell";
import { MAIN_DOCUMENT_URL, mainWindowOptions } from "./window";
import { placeLights, zoom } from "./zoom";

const flavor = __CUPPER_FLAVOR__;

// e2e builds: the dialogs' stand-ins come before any dialog can (T178).
if (__CUPPER_FLAVOR__ === "e2e") {
  installDialogStandIns();
}
// e2e builds, for a test that needs no focus (T195): out of the Dock, and the
// window shown without activating the app, so the user keeps the foreground.
const background = __CUPPER_FLAVOR__ === "e2e" && process.env.CUPPER_E2E_BACKGROUND === "1";
if (background) {
  app.setActivationPolicy("accessory");
}

// First of all, before Electron acts on any of them (design 5.7.8).
if (isReleaseLike(flavor)) {
  enforceSwitchAllowlist(process.argv.slice(1), (code) => process.exit(code), console.error);
}

const dirs = resolveDirs();
mkdirSync(dirs.userData, { recursive: true, mode: 0o700 });
// Before the single-instance lock, which lives in userData.
app.setPath("userData", dirs.userData);
const log = new MainLog(dirs.logs, { home: app.getPath("home"), echo: flavor === "dev" });
// Logged instead of Electron's modal error box (T200).
catchUncaught(process, log);

protocol.registerSchemesAsPrivileged([APP_SCHEME_PRIVILEGES]);
app.enableSandbox();

let mainWindow: BrowserWindow | null = null;
/** Once the app goes on to quit: no window opens any more (T225). */
let quitting = false;
let host: ReturnType<typeof startHost> | undefined;
let i18n: ReturnType<typeof createI18n> | undefined;
const t: Translate = (key, values) => (i18n ??= createI18n()).t(key, values);
/** Settles once the menus and the native dialogs have the app's language. */
const language = Promise.withResolvers<undefined>();
const quit = new QuitGuard(quitHost, (status) => confirmQuit(t, status));
const navigation = new WindowNavigation((target) => mainWindow?.webContents.send(NAVIGATE, target));

if (app.requestSingleInstanceLock()) {
  start();
} else {
  log.info("another instance is running; quitting");
  app.quit();
}

function resolveDirs(): AppDirs {
  try {
    if (__CUPPER_FLAVOR__ === "e2e") {
      return e2eDirs(process.env.CUPPER_E2E_DIR);
    }
    return appDirs(__CUPPER_FLAVOR__, {
      appData: app.getPath("appData"),
      home: app.getPath("home"),
    });
  } catch (error) {
    console.error(`cupper: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }
}

function start() {
  log.info("started", { flavor, version: app.getVersion(), electron: process.versions.electron });
  app.on("web-contents-created", (_event, contents) => hardenWebContents(contents, openExternal));
  // Another launch only brings the window forward (design 5.7.8).
  app.on("second-instance", showMainWindow);
  // A link that may start the app (design 5.7.2, 5.2.9): listened for before
  // it finishes launching, gone to once a window can show.
  app.on("open-url", (event, url) => {
    event.preventDefault();
    const target = deepLink(url, SCHEMES[flavor]);
    if (target) {
      showSession(target);
    } else {
      log.warn("ignored a link");
    }
  });
  app.on("activate", showMainWindow);
  // Closing the last window leaves the app running, as on macOS (design 5.7.1).
  app.on("window-all-closed", () => undefined);
  // Before `will-quit`: running turns and waiting requests are asked about.
  app.on("before-quit", (event) => {
    log.info("before-quit", { settled: quit.settled });
    quitting ||= quit.settled;
    if (!quit.settled) {
      event.preventDefault();
      // On a later turn (T225): with no host to ask, the decision comes
      // within this event's dispatch, and Electron, which records whether it
      // quits only once this event returns, would undo an `app.quit()` made
      // in it: the windows would close, and the app stay.
      void quit.decide().then((decision) => decision === "quit" && setImmediate(() => app.quit()));
    }
  });
  app.on("will-quit", () => {
    log.info("will-quit");
    host?.control.close();
  });
  app.on("quit", (_event, code) => log.info("quit", { code }));
  try {
    const e2eRoot = __CUPPER_FLAVOR__ === "e2e" ? process.env.CUPPER_E2E_DIR : undefined;
    const version = app.getVersion();
    host = startHost({ flavor, dataDir: dirs.data, version, e2eRoot, log });
    // A click on one of the host's notifications (design 5.2.9).
    host.control.client.onNotification((method, params) => {
      const to = (params ?? {}) as { session_id?: unknown; request_id?: unknown };
      const target = method === "ui/navigate" && sessionTarget(to.session_id, to.request_id);
      if (target) {
        showSession(target);
      }
    });
    host.control.client.onState((state) => {
      const unverified =
        state.status === "failed" && ["unauthenticated", "host_unverified"].includes(state.reason);
      if (unverified && flavor !== "release") {
        const dialogs = { confirm: () => confirmRestart(t), refused: () => tellRestartRefused(t) };
        // Not before the language: the dialog can come while the app starts.
        void language.promise.then(() => host?.restart(dialogs));
      }
    });
  } catch (error) {
    log.error("cannot start the host connection", { error: String(error) });
  }
  void app.whenReady().then(ready);
}

async function ready() {
  restrictPermissions(session.defaultSession);
  const prefs = await Prefs.open(join(dirs.userData, "prefs.json"));
  // The theme too, before the first window paints (design 5.7.7).
  followTheme({ prefs, theme: nativeTheme });
  // Before the first window (design 5.7.2). The name comes from the list,
  // never from the preference, so it cannot leave `Resources/app-icons/`.
  if (app.dock) {
    followIconColour({
      prefs,
      dock: app.dock,
      image: (colour) =>
        colour === DEFAULT_ICON_COLOUR
          ? nativeImage.createEmpty()
          : nativeImage.createFromPath(join(process.resourcesPath, "app-icons", `${colour}.png`)),
    });
  }
  const privileged =
    host &&
    new Privileged({
      now: () => Date.now(),
      host: controlHost(host.control.client, (ms) => new Promise((done) => setTimeout(done, ms))),
      t: (key, values) => t(`privileged:${key}`, values),
      // `Contents/MacOS/<name>` → the app bundle.
      cli: { app: join(dirname(process.execPath), "..", ".."), home: app.getPath("home"), flavor },
    });
  serveShell({ flavor, prefs, openExternal, ...(privileged ? { privileged } : {}) });
  // The main document and, on an origin of its own, the review document (design 5.7.5).
  const root = (dir: string) => join(import.meta.dirname, "..", dir);
  protocol.handle(
    APP_SCHEME,
    appProtocolHandler({
      cupper: { root: root("renderer"), csp: MAIN_DOCUMENT_CSP },
      "cupper-review": { root: root("review"), csp: REVIEW_DOCUMENT_CSP },
    }),
  );
  // Shutdown, logout and installing an update quit without asking (design 5.7.1).
  powerMonitor.on("shutdown", () => quit.skip());
  autoUpdater.on("before-quit-for-update", () => quit.skip());
  // The menus and the native dialogs in the app's language, again on each change of it.
  followLanguage({
    prefs,
    system: app.getPreferredSystemLanguages()[0],
    apply: (locale) => {
      const text = (i18n = createI18n(locale));
      const template = menuTemplate({
        label: (id, n) => text.t(id, { ns: "command", n }),
        onCommand: (cmd) =>
          BrowserWindow.getFocusedWindow()?.webContents.send(COMMAND_CHANNEL, cmd),
        text: (key) => text.t(key, { ns: "menu", app: app.name }),
        devTools: flavor === "dev",
        onZoom: (step) => {
          const window = BrowserWindow.getFocusedWindow();
          if (window) zoom(window, step);
        },
      });
      Menu.setApplicationMenu(Menu.buildFromTemplate(template));
      language.resolve(undefined);
    },
  });
  if (host) {
    serveWindows(host);
  }
  showMainWindow();
}

/** Each window document's data connection, through its windowBridge (design 5.7.1). */
function serveWindows({ control, openWindow }: NonNullable<typeof host>) {
  const bridges = new WindowBridges({
    // How long each window connection took, or why it failed: when a window
    // does not come back, the log says where it stopped (T199).
    connect: async () => {
      const started = Date.now();
      try {
        const conn = await openWindow();
        log.info("window connected", { ms: Date.now() - started });
        return conn;
      } catch (error) {
        log.warn("window connection failed", { ms: Date.now() - started, error: String(error) });
        throw error;
      }
    },
    guard: guardOf,
    controlReady: () => control.ready(),
    schedule: (task, ms) => void setTimeout(task, ms),
    channel: () => {
      const { port1, port2 } = new MessageChannelMain();
      const bridge = {
        post: (message: unknown) => port1.postMessage(message),
        onMessage: (cb: (message: unknown) => void) => {
          port1.on("message", (event) => cb(event.data));
          port1.start();
        },
        close: () => port1.close(),
      };
      return { bridge, window: port2 };
    },
  });
  ipcMain.handle(HOST_OPEN, async (event) => {
    const handshake = await bridges.open(event.sender, event.senderFrame);
    if (event.sender === mainWindow?.webContents) {
      navigation.connected();
    }
    return handshake;
  });
  control.client.onState((state) => void (state.status === "ready" && bridges.reload()));
  if (__CUPPER_FLAVOR__ === "e2e") {
    // For the e2e tests' `electronApp.evaluate`: a window loses its
    // connection without a reload (E2E-NFR1-4). On a turn of its own: the
    // inspector runs an evaluate in the middle of whatever JavaScript runs,
    // and a socket destroyed while Node hands over its data throws there (T200).
    const disconnectWindow = (webContentsId: number) =>
      void setImmediate(() => bridges.disconnect(webContentsId));
    // The window loses its connection as the host's reply to a command
    // comes, before the window sees it (E2E-NFR2-retry).
    const dropReplyTo = (webContentsId: number, command: string) =>
      bridges.dropReplyTo(webContentsId, command);
    Object.assign(globalThis, { __cupperE2E: { disconnectWindow, dropReplyTo } });
  }
}

function showMainWindow() {
  if (!app.isReady() || quitting) {
    return;
  }
  if (mainWindow !== null) {
    if (mainWindow.isMinimized()) {
      mainWindow.restore();
    }
    mainWindow.show();
    return;
  }
  const preload = join(import.meta.dirname, "../preload/index.cjs");
  const window = new BrowserWindow(mainWindowOptions(flavor, preload));
  mainWindow = window;
  navigation.reloading();
  window.webContents.on("did-finish-load", () => {
    navigation.loaded();
    // Chromium keeps the zoom of the page: the traffic lights at it from the start.
    placeLights(window);
  });
  window.webContents.on("did-start-navigation", (details) => {
    if (details.isMainFrame && !details.isSameDocument) {
      navigation.reloading();
    }
  });
  window.once("ready-to-show", () => (background ? window.showInactive() : window.show()));
  watchInput(window, () => Date.now());
  window.on("closed", () => {
    mainWindow = null;
    navigation.reloading();
  });
  window.webContents.on("preload-error", (_event, _path, error) => {
    log.error("preload failed", { error: error.message });
  });
  window.webContents.on("render-process-gone", (_event, details) => {
    log.error("renderer gone", { reason: details.reason, exitCode: details.exitCode });
  });
  void window.loadURL(MAIN_DOCUMENT_URL);
}

/**
 * The main window on `target`: only navigation, no focus in the request panel
 * (design 5.7.8). The window does not come forward here: after a click the
 * host brings the app forward (design 5.2.9), which `activate` follows.
 */
function showSession(target: NavigateTarget) {
  if (mainWindow === null) {
    showMainWindow();
  }
  navigation.go(target);
}

/** `host/status` and `host/exit` on the control connection, each given a few seconds. */
function quitHost(): QuitHost | undefined {
  const client = host?.control.client;
  const within = <T>(ms: number, call: Promise<T>) =>
    Promise.race([
      call,
      new Promise<T>((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
    ]);
  return (
    client && {
      status: () => within(2000, client.request("host/status")),
      exit: (force) => within(3000, client.command("host/exit", { force })),
      end: () => host?.control.end(),
    }
  );
}

function openExternal(url: string) {
  shell.openExternal(url).catch((error: unknown) => {
    log.warn("openExternal failed", { error: String(error) });
  });
}
