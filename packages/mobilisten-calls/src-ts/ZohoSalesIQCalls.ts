// Calls module for the Cordova Zoho SalesIQ Mobilisten plugin.
// Mirrors @react-native-zohosalesiq/mobilisten-calls.
//
// TypeScript SOURCE — compiles (npm run build) to the shipped, Cordova-loadable
// www/ZohoSalesIQCalls.js plus www/ZohoSalesIQCalls.d.ts.

import exec = require("cordova/exec"); // No I18N
import type { SalesIQConversation } from "@zoho-corp/cordova-salesiq-mobilisten-core";

const serviceName = "ZohoSalesIQCallsPlugin"; // No I18N

/** The fallback code for Calls plugin errors that carry no native code (see CONVENTIONS.md). */
const UNKNOWN_CALLS_ERROR_CODE = -2000;

/** Normalizes a native error result to a `{ code, message }` object with a numeric code. */
function toCallsError(error: any): { code: number; message: string } {
  if (error && typeof error === "object" && error.code !== undefined && !isNaN(Number(error.code))) {
    return { code: Number(error.code), message: String(error.message ?? "") };
  }
  const message = error && typeof error === "object" ? error.message : error; // No I18N
  return { code: UNKNOWN_CALLS_ERROR_CODE, message: message == null ? "" : String(message) };
}

/** Wraps a Cordova exec() call in a Promise (resolves with the native result, rejects on error). */
function invoke<T = void>(action: string, args: unknown[] = []): Promise<T> {
  return new Promise<T>((resolve, reject) =>
    exec(
      (result: any) => resolve(result as T),
      (e: any) => reject(toCallsError(e)),
      serviceName,
      action,
      args
    )
  );
}

/**
 * Returns a native conversation object as a {@link SalesIQConversation}, or null when it is empty.
 * The calls plugin cannot load mobilisten-core at runtime, so this works like its parseConversation().
 */
function toConversation(value: unknown): SalesIQConversation | null {
  if (!value || typeof value !== "object") { return null; }
  const raw = value as { id?: unknown; type?: unknown };
  if (!raw.id || (raw.type !== "chat" && raw.type !== "call")) { return null; }
  return value as SalesIQConversation;
}

/** A success callback invoked with a native result. */
export type SuccessCallback<T = any> = (result: T) => void;
/** An error callback invoked with a `{ code, message }` object on failure. */
export type ErrorCallback = (error: { code: number; message: string }) => void;

/**
 * Event names emitted by the Calls module, delivered to {@link addListener} callbacks as
 * `payload.event`.
 *
 * - `STATE_CHANGED` — the active call moved to a new state ({@link CallStatus}); `payload.body`
 *   is the call-state object.
 * - `QUEUE_POSITION_CHANGED` — the visitor's position in the call queue changed; `payload.body`
 *   is `{ conversationId, position }`.
 * - `ERROR` — a call failed (Android `SalesIQCallsListener.onError` / iOS `didFailWithError`);
 *   `payload.body` is `{ code, message }`.
 */
export const Event = {
  /** The active call moved to a new state ({@link SalesIQCallState}); `payload.body` is the call-state object. */
  STATE_CHANGED: "EVENT_STATE_CHANGED", // No I18N
  /** The visitor's position in the call queue changed; `payload.body` is `{ conversationId, position }`. */
  QUEUE_POSITION_CHANGED: "EVENT_QUEUE_POSITION_CHANGED", // No I18N
  /** A call failed; `payload.body` is `{ code, message }`. */
  ERROR: "EVENT_ERROR" // No I18N
} as const;
export type Event = (typeof Event)[keyof typeof Event];

/**
 * The states of a call, which `STATE_CHANGED` events report.
 */
export const SalesIQCallState = {
  /** No call is in progress. */
  NONE: "NONE", // No I18N
  /** An outgoing call is being placed. */
  CALLING: "CALLING", // No I18N
  /** The call is ringing and waiting to be answered. */
  RINGING: "RINGING", // No I18N
  /** The call is establishing a connection. */
  CONNECTING: "CONNECTING", // No I18N
  /** The call is connected and both parties are on the line. */
  CONNECTED: "CONNECTED", // No I18N
  /** The call is on hold. Android only — the iOS SDK does not report this status. */
  ON_HOLD: "ON_HOLD", // No I18N
  /** The connection dropped and the call is attempting to reconnect. */
  RECONNECTING: "RECONNECTING", // No I18N
  /** The call has ended. */
  ENDED: "ENDED", // No I18N
  /** The call was not answered. */
  MISSED: "MISSED", // No I18N
  /** The call was cancelled before being answered. */
  CANCELLED: "CANCELLED", // No I18N
  /** The call was declined by the other party. */
  DECLINED: "DECLINED", // No I18N
  /** The call failed to connect. */
  FAILED: "FAILED", // No I18N
  /** The visitor is waiting in the operator queue for the call to be attended. */
  QUEUE: "QUEUE", // No I18N
  /** The status could not be determined or is not recognized. */
  INVALID: "INVALID" // No I18N
} as const;
export type SalesIQCallState =
  (typeof SalesIQCallState)[keyof typeof SalesIQCallState];

/** Components that can be shown/hidden inside the call screen via {@link setVisibility}. */
export const CallComponent = {
  /** The operator's name shown on the call screen. */
  OPERATOR_NAME: "OPERATOR_NAME", // No I18N
  /** The operator's profile image shown on the call screen. */
  OPERATOR_IMAGE: "OPERATOR_IMAGE", // No I18N
  /** The pre-chat form shown before a call connects. */
  PRE_CHAT_FORM: "PRE_CHAT_FORM", // No I18N
  /** The visitor's position while waiting in the call queue. */
  QUEUE_POSITION: "QUEUE_POSITION" // No I18N
} as const;
export type CallComponent = (typeof CallComponent)[keyof typeof CallComponent];

/** A department to route a call to. Give its `id`, its `name`, or both. */
export interface SalesIQCallDepartment {
  /** The ID of the department. */
  id?: string | null;
  /** The name of the department. */
  name?: string | null;
  /** How visitors can reach the department. A department without a mode is treated as a call department. */
  communicationMode?: "CHAT" | "CALL" | "CHAT_AND_CALL";
}

/**
 * Attributes used when starting a call. Each entry in `departments` is a
 * {@link SalesIQCallDepartment} object with the `id` or the `name` of the department.
 */
export interface SalesIQConversationAttributes {
  /** The name to show for the call, or `null` for none. */
  name?: string | null;
  /** More details about the call, or `null` for none. */
  additionalInfo?: string | null;
  /** The address of the picture to show for the call, or `null` for none. */
  displayPicture?: string | null;
  /** The departments that the call can be routed to, or `null` for any department. */
  departments?: Array<SalesIQCallDepartment> | null;
}

/** The state of the current call, as returned by {@link getCurrentCallState}. */
export interface SalesIQCurrentCallState {
  /** One of {@link SalesIQCallState}. `NONE` when no call is in progress. */
  status: SalesIQCallState;
  /** Whether the current call was started by the operator (incoming). */
  isIncomingCall: boolean;
}

/**
 * One-time initialisation of the Calls SDK. iOS only.
 */
export function initialiseForiOS(): void {
  exec(null, null, serviceName, "initialiseForiOS", []); // No I18N
}

/**
 * Resolves whether the Calls feature is enabled.
 * @returns {Promise<boolean>} Resolves with whether Calls is enabled; rejects on native error.
 */
export function isEnabled(): Promise<boolean> {
  return invoke<boolean>("isEnabled", []); // No I18N
}

/**
 * Resolves the ID of the current (active) call, if any.
 * @returns {Promise<string | null>} Resolves with the current call ID (or null); rejects on native error.
 */
export function getCurrentCallId(): Promise<string | null> {
  return invoke<string | null>("getCurrentCallId", []); // No I18N
}

/**
 * Resolves the state of the current (active) call.
 * @returns {Promise<SalesIQCurrentCallState>} Resolves with `{ status, isIncomingCall }`, where
 *   `status` is one of {@link SalesIQCallState} (`NONE` when no call is in progress); rejects on
 *   native error.
 */
export function getCurrentCallState(): Promise<SalesIQCurrentCallState> {
  return invoke<SalesIQCurrentCallState>("getCurrentCallState", []); // No I18N
}

/** Switches the active-call UI to full-screen mode. */
export function enterFullScreenMode(): void {
  exec(null, null, serviceName, "enterFullScreenMode", []); // No I18N
}

/** Switches the active-call UI to the floating (picture-in-picture) mode. */
export function enterFloatingViewMode(): void {
  exec(null, null, serviceName, "enterFloatingViewMode", []); // No I18N
}

/**
 * Sets the call screen titles for the online and offline states. Pass null for either title to
 * use the SDK's default title for that state.
 * @param {string | null} onlineTitle The title shown while operators are online.
 * @param {string | null} offlineTitle The title shown while operators are offline.
 */
export function setTitle(onlineTitle: string | null, offlineTitle: string | null): void {
  exec(null, null, serviceName, "setTitle", [onlineTitle, offlineTitle]); // No I18N
}

/**
 * Starts a call.
 * @param {string} id An existing conversation ID, or null to start a new call.
 * @param {boolean} displayActiveCall Whether to display the active-call UI immediately.
 * @param {Object} [attributes] {@link SalesIQConversationAttributes} (name, additionalInfo, displayPicture, departments).
 * @returns {Promise<SalesIQConversation | null>} Resolves with the call conversation, or null when
 *   the SDK returns none; rejects on native error, including when the SDK is not initialized.
 */
export function start(
  id: string | null,
  displayActiveCall: boolean,
  attributes?: SalesIQConversationAttributes | null
): Promise<SalesIQConversation | null> {
  return invoke<unknown>("start", [id ?? null, !!displayActiveCall, attributes || null]) // No I18N
    .then(toConversation);
}

/**
 * Ends the current call.
 * @returns {Promise<SalesIQConversation | null>} Resolves with the ended call conversation, or null
 *   when no call was in progress; rejects on native error.
 */
export function end(): Promise<SalesIQConversation | null> {
  return invoke<unknown>("end", []).then(toConversation); // No I18N
}

/**
 * Sets the quick-reply messages offered in the call notification. Android only.
 * @param {string[]} messages The quick-reply message strings.
 */
export function setAndroidReplyMessages(messages: string[]): void {
  exec(null, null, serviceName, "setAndroidReplyMessages", [messages || []]); // No I18N
}

/**
 * Sets whether a call-screen component is visible.
 * @param {string} component One of {@link CallComponent}.
 * @param {boolean} isVisible Whether the component is visible.
 */
export function setVisibility(
  component: CallComponent,
  isVisible: boolean
): void {
  exec(null, null, serviceName, "setVisibility", [component, !!isVisible]); // No I18N
}

/**
 * Fetches the conversations of the visitor.
 * @returns {Promise<SalesIQConversation[]>} Resolves with the conversations, where each one is a chat
 *   or a call (check its `type`); rejects on native error.
 */
export function getList(): Promise<SalesIQConversation[]> {
  return invoke<unknown>("getList", []).then((list) => // No I18N
    Array.isArray(list)
      ? (list.map(toConversation).filter(Boolean) as SalesIQConversation[])
      : []
  );
}

/**
 * Sets the icon shown in the iOS CallKit system call UI. iOS only.
 * @param {string} icon The name of an image in the app bundle.
 */
export function setCallKitIcon(icon: string | null): void {
  exec(null, null, serviceName, "setCallKitIcon", [icon || null]); // No I18N
}

// NOTE: Android's native Calls SDK exposes ZohoSalesIQCalls.getStatusBarView(), a full
// embedded-native-UI widget (RN ships it as a requireNativeComponent view; Flutter ships it
// as a PlatformView). Cordova has no equivalent "native view embedded in the webview layout"
// primitive without introducing a whole new native-UI-widget plugin mechanism — there is no
// natural 1:1 mapping to a single exec()-style imperative API. Deliberately NOT implemented
// here; see ADR-012 in DECISIONS.md.

/**
 * The APNs environment that the VoIP token is registered with, for {@link enableVoIP}. iOS only.
 * @enum {string}
 */
export const APNSMode = {
  /** The sandbox environment, for development builds. */
  SANDBOX: "sandbox", // No I18N
  /** The production environment, for TestFlight and App Store builds. */
  PRODUCTION: "production" // No I18N
} as const;
export type APNSMode = (typeof APNSMode)[keyof typeof APNSMode];

/**
 * Enables VoIP push notifications for calls using the given PushKit token.
 * iOS only. On Android, call notifications are delivered through FCM (see
 * ZohoSalesIQ.Notification.registerPush), so this API has no effect there.
 * @param {string} token The PushKit VoIP device token.
 * @param {boolean} isTestDevice Whether to register against the test (sandbox) gateway.
 * @param {string} [mode] One of {@link APNSMode}. Defaults to `APNSMode.PRODUCTION`.
 */
export function enableVoIP(
  token: string,
  isTestDevice: boolean,
  mode?: APNSMode
): void {
  exec(null, null, serviceName, "enableVoIP", // No I18N
    [token, !!isTestDevice, mode || APNSMode.PRODUCTION]);
}

/**
 * Handles an incoming VoIP push notification payload received via PushKit.
 * iOS only. On Android this API has no effect and the callback is invoked immediately.
 * @param {Object} info The VoIP notification payload.
 * @param {Function} [callback] Invoked once the notification has been processed.
 */
export function handleVOIPNotificationAction(
  info: Record<string, unknown>,
  callback?: () => void
): void {
  exec(
    () => {
      if (typeof callback === "function") { callback(); }
    },
    null,
    serviceName,
    "handleVOIPNotificationAction", // No I18N
    [info || {}]
  );
}

// Event handling — thin wrapper on top of the core listener registry so consumers
// can subscribe to call events without depending on @zoho-corp/cordova-salesiq-mobilisten-core.
const ZSIQ_CALLS_EVENT_LISTENER = "ZSIQ_CALLS_EVENT_LISTENER"; // No I18N

/** The payload delivered to {@link addListener} callbacks. */
export interface CallEventPayload {
  event: Event;
  body: unknown;
}
/** A subscription handle returned by {@link addListener}. */
export interface Subscription {
  remove: () => void;
}
type CallEventListener = (payload: CallEventPayload) => void;
const listeners: CallEventListener[] = [];

/**
 * Subscribes to call events ({@link Event}).
 * @param {Function} callback Invoked with a `{ event, body }` payload for each call event.
 * @returns A subscription handle; call `remove()` to unsubscribe.
 */
export function addListener(callback: CallEventListener): Subscription {
  if (typeof callback !== "function") { return { remove() {} }; }
  listeners.push(callback);
  return {
    remove() {
      const idx = listeners.indexOf(callback);
      if (idx >= 0) { listeners.splice(idx, 1); }
    }
  };
}

/**
 * Invoked by the native bridge through cordova/exec for each call event. Not a public
 * API — excluded from the documented surface and the coverage/API-matrix tooling.
 * @internal
 * @param event One of {@link Event}.
 * @param body The event payload.
 */
export function sendEventToJs(event: Event, body: unknown): void {
  const payload: CallEventPayload = { event, body };
  for (let i = 0; i < listeners.length; i++) {
    try {
      listeners[i](payload);
    } catch (e) {
      /* listener threw — isolate it */
    }
  }
}

// Bridge subscription: the native ZohoSalesIQCallsPlugin starts a long-lived cordova callback
// that pushes every call event into sendEventToJs.
function _subscribeBridge(): void {
  exec(
    (evt: CallEventPayload) => {
      if (!evt) { return; }
      sendEventToJs(evt.event, evt.body);
    },
    null,
    serviceName,
    "addListener", // No I18N
    [ZSIQ_CALLS_EVENT_LISTENER]
  );
}
_subscribeBridge();
