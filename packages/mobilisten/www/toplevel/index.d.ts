import type { SuccessCallback, ErrorCallback } from "../components/core";
import type { ConfigurationKey, EVENT, Event, LauncherProperties, RefreshDataType, SalesIQFonts, ThemeSource, UriScheme, ZohoSalesIQConfiguration } from "../components/types";
import type { SIQScreen } from "../components/screen";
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
export declare function init(appKey: string, accessKey: string, success?: SuccessCallback, error?: ErrorCallback): void;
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
export declare function initialize(configuration: ZohoSalesIQConfiguration): Promise<void>;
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
export declare function present(screen?: SIQScreen | null, showHomepage?: boolean): Promise<boolean>;
/**
 * Opens the SDK UI.
 * @deprecated Use `ZohoSalesIQ.present()` instead. The native show() was removed, so this opens the
 * same UI as present() with no screen.
 * @param {Function} [success] Called with true when the UI is presented.
 * @param {Function} [error] Called with a { code, message } object on failure.
 */
export declare function show(success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Sets the SDK accent theme color. iOS only.
 * @param {string} colorCodeHex A hex color string (e.g. '#2196F3').
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function setThemeColorforiOS(colorCodeHex: string, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Sets a full SDK theme color palette. iOS only.
 * @param {Object} colors A map of theme color roles to hex color strings.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function setThemeForiOS(colors: any, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * @deprecated Use `ZohoSalesIQ.setThemeSource`, `ZohoSalesIQ.setThemeForAndroid`, or `ZohoSalesIQ.syncThemeWithOSForAndroid` instead.
 * Syncs the SDK theme with the OS light/dark appearance. Android only.
 * @param {boolean} sync Whether to sync with the OS theme.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function syncThemeWithOS(sync: boolean, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Syncs the SDK theme with the OS light/dark appearance. Android only.
 * @param {boolean} sync Whether to sync with the OS theme.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function syncThemeWithOSForAndroid(sync: boolean, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Chooses whether SDK theming should follow the SalesIQ portal configuration or the
 * app-supplied SDK configuration.
 * @param {string} source 'portal' | 'sdk'.
 */
export declare function setThemeSource(source: ThemeSource): void;
/**
 * Applies a named Android theme (@StyleRes). Android only.
 * @param {string} name The Android style resource name.
 */
export declare function setThemeForAndroid(name: string): void;
/**
 * Resolves the current communication mode (chat / call / chat-and-call).
 * @param {Function} [success] Invoked with one of ZohoSalesIQCore.CommunicationMode.
 * @param {Function} [error] Invoked with a { code, message } object on failure.
 */
export declare function getCommunicationMode(success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Sets a custom font for the SDK screens. The SDK applies it the next time that it initializes. On
 * iOS, this method does nothing, so pass the fonts in the `fonts` configuration of {@link initialize}
 * instead.
 * @param {Object} font Font paths: `{ regular?: { path: string }, medium?: { path: string } }`.
 *        `path` is a bundled font file name/path recognized by the native SDK.
 */
export declare function setCustomFont(font: SalesIQFonts): void;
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
export declare function refreshData(data: {
    type: RefreshDataType;
    conversationId: string;
}): Promise<void>;
/**
 * Registers a custom URI scheme (Android intent-filter style) that the SDK should treat as
 * an in-app deep link. Android only — no equivalent on the iOS native SDK.
 * @param {Object} scheme {scheme: string, hosts?: string[],
 *        paths?: [{type: 'exact'|'prefix'|'suffix'|'pattern', value: string}]}.
 */
export declare function setUriScheme(scheme: UriScheme): void;
/**
 * Sets the session ID used to correlate this device's conversations. Setter only — the
 * native SDKs (Android and iOS) do not expose a getter for the current session ID.
 * @param {string} id The session ID.
 */
export declare function setSessionID(id: string): void;
/**
 * Updates a low-level SDK configuration flag at runtime.
 * @param {string} flag One of {@link ConfigurationKey}. On Android, another key is written as a
 *        system property.
 * @param {string|number|boolean} value The value to set for the flag.
 */
export declare function updateConfiguration(flag: ConfigurationKey | (string & {}), value: string | number | boolean): void;
/**
 * Dismisses the currently presented SDK UI.
 */
export declare function dismissUI(): void;
/**
 * Registers a listener for an SDK event.
 * @param {string} name One of {@link EVENT}.
 * @param {Function} method Invoked with the event body when the event fires.
 */
export declare function addEventListener(name: EVENT | (string & {}), method: (body: any) => void): void;
/**
 * Removes all listeners registered for a specific event.
 * @param {string} name One of {@link EVENT}.
 */
export declare function removeEventListenersForEvent(name: EVENT | (string & {})): void;
/**
 * Removes every registered event listener.
 */
export declare function removeAllEventListeners(): void;
/**
 * Internal API used by the native bridge to deliver an event to registered JS listeners.
 * @param {string} name The event name.
 * @param {*} body The event payload (JSON string or object).
 */
export declare function sendEventToJs(name: string, body: any): void;
/**
 * Sends an event from your app to the SDK, for example to answer {@link Event.OPEN_URL} or to complete
 * a chat action. It works on Android and iOS.
 * @param {string} name One of {@link Event}.
 * @param {...*} values Event-specific values forwarded to the native side.
 */
export declare function sendEvent(name: Event | (string & {}), ...values: any[]): void;
/**
 * @deprecated Use `ZohoSalesIQ.Launcher.showOperatorImage(visible)` instead. Kept as a flat alias.
 * @param {boolean} visible Whether the operator image is shown in the launcher.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function showOperatorImageInLauncher(visible: boolean, success?: SuccessCallback, error?: ErrorCallback): void;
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
export declare function setLauncherPropertiesForAndroid(launcherPropertiesMap: LauncherProperties): void;
