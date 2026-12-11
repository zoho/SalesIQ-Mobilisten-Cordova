// ─── ZohoSalesIQ top-level functions ────────────────────────────────────────────
// Every flat, non-namespaced function on the `ZohoSalesIQ` plugin object lives here in one
// module — init/initialize/present, theming, status getters, event listeners, runtime
// configuration, and the flat launcher aliases. Top-level functions are intentionally NOT split
// into per-function component folders; the namespaced APIs (Chat, Visitor, KnowledgeBase, the
// Launcher namespace, etc.) live under ./components/*, screen descriptors under
// ./components/screen, and enums under ./components/types.

import exec = require("cordova/exec"); // No I18N
import {
  serviceName,
  setPlatform,
  getPluginPlatform,
  parseResult,
  invoke,
  dispatchInternalEvent,
  reportError
} from "../components/core"; // No I18N
import type { SuccessCallback, ErrorCallback } from "../components/core";
import type {
  ConfigurationKey,
  EVENT,
  Event,
  LauncherProperties,
  RefreshDataType,
  SalesIQFonts,
  ThemeSource,
  UriScheme,
  ZohoSalesIQConfiguration
} from "../components/types";
import type { SIQScreen } from "../components/screen";

// ─── Initialization ────────────────────────────────────────────────────────────

/**
 * Initializes the SDK with an app key and access key.
 * @deprecated Use `ZohoSalesIQ.initialize({appKey, accessKey, ...})` instead. This legacy
 * two-argument initializer is kept functional but does not support fonts/
 * androidCallViewMode configuration.
 * @param {string} appKey The SalesIQ app key.
 * @param {string} accessKey The SalesIQ access key.
 * @param {Function} [success] Invoked when initialization succeeds.
 * @param {Function} [error] Invoked with a { code, message } object on failure.
 */
export function init(
  appKey: string,
  accessKey: string,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "init", [appKey, accessKey]); // No I18N
  setPlatform(getPluginPlatform());
}

/**
 * Initializes the SDK with its configuration: the App Key and Access Key, the fonts, and the Android
 * call view mode. It does not identify the visitor.
 * @param {Object} configuration Configuration object:
 *   {
 *     appKey: string,
 *     accessKey: string,
 *     fonts?: { regular?: { path: string }, medium?: { path: string } },
 *     androidCallViewMode?: 'BANNER' | 'FLOATING'
 *   }
 * @returns {Promise<void>} Resolves when initialization succeeds. Rejects with a
 *   { code, message } object on failure, for example -1001 when the app key or access key is
 *   empty. On iOS, a native SDK failure rejects with the native SDK's error code.
 */
export function initialize(configuration: ZohoSalesIQConfiguration): Promise<void> {
  // iOS resolves with true and Android with no value; both resolve to undefined here.
  const result = invoke<unknown>("initialize", [configuration || {}]).then(() => undefined); // No I18N
  setPlatform(getPluginPlatform());
  return result;
}

/**
 * Presents the SDK UI. Call it with no arguments to open the default UI.
 *
 * @param {Object} [screen] A screen built with {@link SIQConversationScreen}.withId/withList or
 *        {@link SIQKnowledgeBaseScreen}.articles/faqs/both. Without a screen, the default UI opens,
 *        the same as when the visitor taps the launcher.
 * @param {boolean} [showHomepage] Whether to show the homepage behind the presented screen. Without a
 *        screen, an omitted value shows the homepage first when it is enabled, as a launcher tap does;
 *        on iOS, `false` opens the launcher flow without the homepage.
 * @returns {Promise<boolean>} Resolves with true when the UI is presented; rejects with a
 *          { code, message } object on failure.
 */
export function present(
  screen?: SIQScreen | null,
  showHomepage?: boolean
): Promise<boolean> {
  // An omitted showHomepage is sent as null, so native can apply the launcher-tap default when there
  // is no screen.
  return invoke<boolean>("presentSDK", // No I18N
    [screen || {}, showHomepage == null ? null : !!showHomepage]);
}

/**
 * Opens the SDK UI.
 * @deprecated Use `ZohoSalesIQ.present()` instead. The native show() was removed, so this opens the
 * same UI as present() with no screen.
 * @param {Function} [success] Called with true when the UI is presented.
 * @param {Function} [error] Called with a { code, message } object on failure.
 */
export function show(success?: SuccessCallback, error?: ErrorCallback): void {
  exec(success, error, serviceName, "show", []); // No I18N
}

// ─── Theming ─────────────────────────────────────────────────────────────────

/**
 * Sets the SDK accent theme color. iOS only.
 * @param {string} colorCodeHex A hex color string (e.g. '#2196F3').
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setThemeColorforiOS(
  colorCodeHex: string,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setThemeColorforiOS", [colorCodeHex]); // No I18N
}

/**
 * Sets a full SDK theme color palette. iOS only.
 * @param {Object} colors A map of theme color roles to hex color strings.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setThemeForiOS(
  colors: any,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setThemeForiOS", [colors]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.setThemeSource`, `ZohoSalesIQ.setThemeForAndroid`, or `ZohoSalesIQ.syncThemeWithOSForAndroid` instead.
 * Syncs the SDK theme with the OS light/dark appearance. Android only.
 * @param {boolean} sync Whether to sync with the OS theme.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function syncThemeWithOS(sync: boolean, success?: SuccessCallback, error?: ErrorCallback): void {
  syncThemeWithOSForAndroid(sync, success, error);
}

/**
 * Syncs the SDK theme with the OS light/dark appearance. Android only.
 * @param {boolean} sync Whether to sync with the OS theme.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function syncThemeWithOSForAndroid(
  sync: boolean,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "syncThemeWithOSForAndroid", [sync]); // No I18N
}

/**
 * Chooses whether SDK theming should follow the SalesIQ portal configuration or the
 * app-supplied SDK configuration.
 * @param {string} source 'portal' | 'sdk'.
 */
export function setThemeSource(source: ThemeSource): void {
  exec(null, null, serviceName, "setThemeSource", [source]); // No I18N
}

/**
 * Applies a named Android theme (@StyleRes). Android only.
 * @param {string} name The Android style resource name.
 */
export function setThemeForAndroid(name: string): void {
  exec(null, null, serviceName, "setThemeForAndroid", [name]); // No I18N
}

// ─── Status getters ──────────────────────────────────────────────────────────

/**
 * Resolves the current communication mode (chat / call / chat-and-call).
 * @param {Function} [success] Invoked with one of ZohoSalesIQCore.CommunicationMode.
 * @param {Function} [error] Invoked with a { code, message } object on failure.
 */
export function getCommunicationMode(
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "getCommunicationMode", []); // No I18N
}

// ─── Misc configuration APIs ─────────────────────────────────────────────────

/**
 * Sets a custom font for the SDK screens. The SDK applies it the next time that it initializes. On
 * iOS, this method does nothing, so pass the fonts in the `fonts` configuration of {@link initialize}
 * instead.
 * @param {Object} font Font paths: `{ regular?: { path: string }, medium?: { path: string } }`.
 *        `path` is a bundled font file name/path recognized by the native SDK.
 */
export function setCustomFont(font: SalesIQFonts): void {
  exec(null, null, serviceName, "setCustomFont", [font || {}]); // No I18N
}

/**
 * Re-triggers the conversation data provider (registered via
 * {@link Conversation.setDataProvider ZohoSalesIQ.Conversation.setDataProvider}) so the native SDK
 * re-requests the secret or display fields for a specific conversation. The type casing is
 * normalized so both platforms receive identical values (native Android matches exact case).
 *
 * On iOS, the plugin reaches the Swift-only native `ZohoSalesIQ.refreshData(SalesIQData)` through
 * the shared Swift helper in the core plugin.
 *
 * @param {Object} data `{ type: 'secretFields' | 'displayFields', conversationId: string }`.
 * @returns {Promise<void>} Resolves when the refresh completes; rejects on native error.
 */
export function refreshData(data: {
  type: RefreshDataType;
  conversationId: string;
}): Promise<void> {
  // Normalize input once so both platforms receive identical values.
  // String() keeps a number ID, and a value of the wrong type rejects instead of throwing here.
  const conversationId = String(data?.conversationId ?? "").trim();
  const rawType = String(data?.type ?? "").toLowerCase();
  const type =
    rawType === "secretfields"
      ? "secretFields"
      : rawType === "displayfields"
        ? "displayFields"
        : data?.type;
  return invoke<void>("refreshData", [{ type, conversationId }]); // No I18N
}

/**
 * Registers a custom URI scheme (Android intent-filter style) that the SDK should treat as
 * an in-app deep link. Android only — no equivalent on the iOS native SDK.
 * @param {Object} scheme {scheme: string, hosts?: string[],
 *        paths?: [{type: 'exact'|'prefix'|'suffix'|'pattern', value: string}]}.
 */
export function setUriScheme(scheme: UriScheme): void {
  exec(null, null, serviceName, "setUriScheme", [scheme || {}]); // No I18N
}

/**
 * Sets the session ID used to correlate this device's conversations. Setter only — the
 * native SDKs (Android and iOS) do not expose a getter for the current session ID.
 * @param {string} id The session ID.
 */
export function setSessionID(id: string): void {
  exec(null, null, serviceName, "setSessionId", [id]); // No I18N
}

/**
 * Updates a low-level SDK configuration flag at runtime.
 * @param {string} flag One of {@link ConfigurationKey}. On Android, another key is written as a
 *        system property.
 * @param {string|number|boolean} value The value to set for the flag.
 */
export function updateConfiguration(
  flag: ConfigurationKey | (string & {}),
  value: string | number | boolean
): void {
  const valueType = typeof value;
  if (
    valueType !== "string" &&
    valueType !== "number" &&
    valueType !== "boolean"
  ) {
    throw new Error("Unsupported value type: " + valueType); // No I18N
  }
  exec(null, null, serviceName, "updateConfiguration", // No I18N
    [flag, { type: valueType, value: value }]);
}


/**
 * Dismisses the currently presented SDK UI.
 */
export function dismissUI(): void {
  exec(null, null, serviceName, "dismissUI", []); // No I18N
}

// ─── Event handler ─────────────────────────────────────────────────────────────
let listeners: { [name: string]: Array<(body: any) => void> } = {};
const NOTIFICATION_CLICKED_EVENT = "NOTIFICATION_CLICKED"; // No I18N

/**
 * Registers a listener for an SDK event.
 * @param {string} name One of {@link EVENT}.
 * @param {Function} method Invoked with the event body when the event fires.
 */
export function addEventListener(
  name: EVENT | (string & {}),
  method: (body: any) => void
): void {
  let listenerList = listeners[name];
  if (!listenerList) {
    listenerList = [];
  }
  listenerList.push(method);
  listeners[name] = listenerList;
  if (name === NOTIFICATION_CLICKED_EVENT) {
    // Both platforms deliver notification taps only after the app asks for them. Asking replays a
    // tap that arrived while no listener existed, such as the tap that opened the app, so the
    // listener above is in place first.
    exec(null, null, serviceName, "registerNotificationListener", []); // No I18N
  }
}

/**
 * Removes all listeners registered for a specific event.
 * @param {string} name One of {@link EVENT}.
 */
export function removeEventListenersForEvent(name: EVENT | (string & {})): void {
  if (listeners[name]) {
    delete listeners[name];
  }
}

/**
 * Removes every registered event listener.
 */
export function removeAllEventListeners(): void {
  listeners = {};
}

/**
 * Internal API used by the native bridge to deliver an event to registered JS listeners.
 * @param {string} name The event name.
 * @param {*} body The event payload (JSON string or object).
 */
export function sendEventToJs(name: string, body: any): void {
  if (!name) {
    return;
  }
  const payload = body ? parseResult(body) : body;
  const listenerList = listeners[name];
  if (listenerList) {
    for (let i = 0; i < listenerList.length; i++) {
      try {
        listenerList[i](payload);
      } catch (e) {
        // One failing app listener must not stop the others from receiving the event.
        reportError(e);
      }
    }
  }
  dispatchInternalEvent(name, payload);
}

/**
 * Sends an event from your app to the SDK, for example to answer {@link Event.OPEN_URL} or to complete
 * a chat action. It works on Android and iOS.
 * @param {string} name One of {@link Event}.
 * @param {...*} values Event-specific values forwarded to the native side.
 */
export function sendEvent(name: Event | (string & {}), ...values: any[]): void {
  exec(null, null, serviceName, "sendEvent", [name, values]); // No I18N
}

// ─── Flat launcher aliases ─────────────────────────────────────────────────────
// The Launcher namespace itself lives in ./components/launcher; these are the flat,
// top-level ZohoSalesIQ.* launcher functions.

/**
 * @deprecated Use `ZohoSalesIQ.Launcher.showOperatorImage(visible)` instead. Kept as a flat alias.
 * @param {boolean} visible Whether the operator image is shown in the launcher.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function showOperatorImageInLauncher(
  visible: boolean,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "showOperatorImageInLauncher", [visible]); // No I18N
}

/**
 * Sets custom launcher properties. Android only.
 * @param {Object} launcherPropertiesMap A map of launcher property names to values. Recognized
 *        optional keys:
 *        - `mode` {number} Launcher mode (floating / static).
 *        - `x` {number} Horizontal offset, in pixels.
 *        - `y` {number} Vertical offset, in pixels.
 *        - `yFromBottom` {number} Vertical offset, in pixels, measured from the **bottom** of the
 *          screen. It matches `LauncherProperties.setYFromBottom()` in the native Android SDK.
 *        - `horizontalDirection` {string} One of `Launcher.HORIZONTAL_LEFT` / `HORIZONTAL_RIGHT`.
 *        - `verticalDirection` {string} One of `Launcher.VERTICAL_TOP` / `VERTICAL_BOTTOM`.
 *        - `chatIcon` {string} The drawable resource name of the chat icon. `icon` is its older name.
 *        - `callIcon` {string} The drawable resource name of the call icon.
 *        - `createIcon` {string} The drawable resource name of the icon that starts a new conversation.
 *        - `closeIcon` {string} The drawable resource name of the close icon.
 */
export function setLauncherPropertiesForAndroid(
  launcherPropertiesMap: LauncherProperties
): void {
  exec(null, null, serviceName, "setLauncherPropertiesForAndroid", // No I18N
    [launcherPropertiesMap]);
}

// Refresh the launcher on orientation change (mirrors the original single-file plugin).
window.addEventListener("orientationchange", function () {
  exec(null, null, serviceName, "refreshLauncher", []); // No I18N
});
