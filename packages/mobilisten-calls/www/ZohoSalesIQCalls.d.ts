import type { SalesIQConversation } from "@zoho-corp/cordova-salesiq-mobilisten-core";
/** A success callback invoked with a native result. */
export type SuccessCallback<T = any> = (result: T) => void;
/** An error callback invoked with a `{ code, message }` object on failure. */
export type ErrorCallback = (error: {
    code: number;
    message: string;
}) => void;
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
export declare const Event: {
    /** The active call moved to a new state ({@link SalesIQCallState}); `payload.body` is the call-state object. */
    readonly STATE_CHANGED: "EVENT_STATE_CHANGED";
    /** The visitor's position in the call queue changed; `payload.body` is `{ conversationId, position }`. */
    readonly QUEUE_POSITION_CHANGED: "EVENT_QUEUE_POSITION_CHANGED";
    /** A call failed; `payload.body` is `{ code, message }`. */
    readonly ERROR: "EVENT_ERROR";
};
export type Event = (typeof Event)[keyof typeof Event];
/**
 * The states of a call, which `STATE_CHANGED` events report.
 */
export declare const SalesIQCallState: {
    /** No call is in progress. */
    readonly NONE: "NONE";
    /** An outgoing call is being placed. */
    readonly CALLING: "CALLING";
    /** The call is ringing and waiting to be answered. */
    readonly RINGING: "RINGING";
    /** The call is establishing a connection. */
    readonly CONNECTING: "CONNECTING";
    /** The call is connected and both parties are on the line. */
    readonly CONNECTED: "CONNECTED";
    /** The call is on hold. Android only — the iOS SDK does not report this status. */
    readonly ON_HOLD: "ON_HOLD";
    /** The connection dropped and the call is attempting to reconnect. */
    readonly RECONNECTING: "RECONNECTING";
    /** The call has ended. */
    readonly ENDED: "ENDED";
    /** The call was not answered. */
    readonly MISSED: "MISSED";
    /** The call was cancelled before being answered. */
    readonly CANCELLED: "CANCELLED";
    /** The call was declined by the other party. */
    readonly DECLINED: "DECLINED";
    /** The call failed to connect. */
    readonly FAILED: "FAILED";
    /** The visitor is waiting in the operator queue for the call to be attended. */
    readonly QUEUE: "QUEUE";
    /** The status could not be determined or is not recognized. */
    readonly INVALID: "INVALID";
};
export type SalesIQCallState = (typeof SalesIQCallState)[keyof typeof SalesIQCallState];
/** Components that can be shown/hidden inside the call screen via {@link setVisibility}. */
export declare const CallComponent: {
    /** The operator's name shown on the call screen. */
    readonly OPERATOR_NAME: "OPERATOR_NAME";
    /** The operator's profile image shown on the call screen. */
    readonly OPERATOR_IMAGE: "OPERATOR_IMAGE";
    /** The pre-chat form shown before a call connects. */
    readonly PRE_CHAT_FORM: "PRE_CHAT_FORM";
    /** The visitor's position while waiting in the call queue. */
    readonly QUEUE_POSITION: "QUEUE_POSITION";
};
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
export declare function initialiseForiOS(): void;
/**
 * Resolves whether the Calls feature is enabled.
 * @returns {Promise<boolean>} Resolves with whether Calls is enabled; rejects on native error.
 */
export declare function isEnabled(): Promise<boolean>;
/**
 * Resolves the ID of the current (active) call, if any.
 * @returns {Promise<string | null>} Resolves with the current call ID (or null); rejects on native error.
 */
export declare function getCurrentCallId(): Promise<string | null>;
/**
 * Resolves the state of the current (active) call.
 * @returns {Promise<SalesIQCurrentCallState>} Resolves with `{ status, isIncomingCall }`, where
 *   `status` is one of {@link SalesIQCallState} (`NONE` when no call is in progress); rejects on
 *   native error.
 */
export declare function getCurrentCallState(): Promise<SalesIQCurrentCallState>;
/** Switches the active-call UI to full-screen mode. */
export declare function enterFullScreenMode(): void;
/** Switches the active-call UI to the floating (picture-in-picture) mode. */
export declare function enterFloatingViewMode(): void;
/**
 * Sets the call screen titles for the online and offline states. Pass null for either title to
 * use the SDK's default title for that state.
 * @param {string | null} onlineTitle The title shown while operators are online.
 * @param {string | null} offlineTitle The title shown while operators are offline.
 */
export declare function setTitle(onlineTitle: string | null, offlineTitle: string | null): void;
/**
 * Starts a call.
 * @param {string} id An existing conversation ID, or null to start a new call.
 * @param {boolean} displayActiveCall Whether to display the active-call UI immediately.
 * @param {Object} [attributes] {@link SalesIQConversationAttributes} (name, additionalInfo, displayPicture, departments).
 * @returns {Promise<SalesIQConversation | null>} Resolves with the call conversation, or null when
 *   the SDK returns none; rejects on native error, including when the SDK is not initialized.
 */
export declare function start(id: string | null, displayActiveCall: boolean, attributes?: SalesIQConversationAttributes | null): Promise<SalesIQConversation | null>;
/**
 * Ends the current call.
 * @returns {Promise<SalesIQConversation | null>} Resolves with the ended call conversation, or null
 *   when no call was in progress; rejects on native error.
 */
export declare function end(): Promise<SalesIQConversation | null>;
/**
 * Sets the quick-reply messages offered in the call notification. Android only.
 * @param {string[]} messages The quick-reply message strings.
 */
export declare function setAndroidReplyMessages(messages: string[]): void;
/**
 * Sets whether a call-screen component is visible.
 * @param {string} component One of {@link CallComponent}.
 * @param {boolean} isVisible Whether the component is visible.
 */
export declare function setVisibility(component: CallComponent, isVisible: boolean): void;
/**
 * Fetches the conversations of the visitor.
 * @returns {Promise<SalesIQConversation[]>} Resolves with the conversations, where each one is a chat
 *   or a call (check its `type`); rejects on native error.
 */
export declare function getList(): Promise<SalesIQConversation[]>;
/**
 * Sets the icon shown in the iOS CallKit system call UI. iOS only.
 * @param {string} icon The name of an image in the app bundle.
 */
export declare function setCallKitIcon(icon: string | null): void;
/**
 * The APNs environment that the VoIP token is registered with, for {@link enableVoIP}. iOS only.
 * @enum {string}
 */
export declare const APNSMode: {
    /** The sandbox environment, for development builds. */
    readonly SANDBOX: "sandbox";
    /** The production environment, for TestFlight and App Store builds. */
    readonly PRODUCTION: "production";
};
export type APNSMode = (typeof APNSMode)[keyof typeof APNSMode];
/**
 * Enables VoIP push notifications for calls using the given PushKit token.
 * iOS only. On Android, call notifications are delivered through FCM (see
 * ZohoSalesIQ.Notification.registerPush), so this API has no effect there.
 * @param {string} token The PushKit VoIP device token.
 * @param {boolean} isTestDevice Whether to register against the test (sandbox) gateway.
 * @param {string} [mode] One of {@link APNSMode}. Defaults to `APNSMode.PRODUCTION`.
 */
export declare function enableVoIP(token: string, isTestDevice: boolean, mode?: APNSMode): void;
/**
 * Handles an incoming VoIP push notification payload received via PushKit.
 * iOS only. On Android this API has no effect and the callback is invoked immediately.
 * @param {Object} info The VoIP notification payload.
 * @param {Function} [callback] Invoked once the notification has been processed.
 */
export declare function handleVOIPNotificationAction(info: Record<string, unknown>, callback?: () => void): void;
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
/**
 * Subscribes to call events ({@link Event}).
 * @param {Function} callback Invoked with a `{ event, body }` payload for each call event.
 * @returns A subscription handle; call `remove()` to unsubscribe.
 */
export declare function addListener(callback: CallEventListener): Subscription;
/**
 * Invoked by the native bridge through cordova/exec for each call event. Not a public
 * API — excluded from the documented surface and the coverage/API-matrix tooling.
 * @internal
 * @param event One of {@link Event}.
 * @param body The event payload.
 */
export declare function sendEventToJs(event: Event, body: unknown): void;
export {};
