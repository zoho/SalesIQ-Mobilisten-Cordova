import type { SuccessCallback, ErrorCallback } from "../core";
import type { ActionSource } from "../types";
/** A raw push notification payload: the data map of the push message. */
export type NotificationPayload = {
    [key: string]: unknown;
};
/** The department of a SalesIQ notification. */
export interface SalesIQNotificationPayloadDepartment {
    /** The ID of the department. */
    id?: string;
    /** The name of the department. */
    name?: string;
}
/** A notification for a new chat message. */
export interface SalesIQNotificationPayloadChat {
    /** The text of the message. */
    message?: string;
    /** The ID of the visitor. */
    userId?: string;
    /** The ID of the chat. */
    chatId?: string;
    /** The display name of the sender. */
    senderName?: string;
    /** The unique ID of the previous message. */
    previousMessageUID?: string;
    /** The unique ID of the message. */
    messageUID?: string;
    /** The sender of the message. */
    sender?: string;
    /** The title of the notification. */
    title?: string;
    /** The department of the chat. */
    department?: SalesIQNotificationPayloadDepartment;
}
/** A notification that your team sends to a previous visitor from the visitor history in SalesIQ, such as a new chat or a campaign. It can carry a title, a message, an image, and a link to open. */
export interface SalesIQNotificationPayloadVisitorHistory {
    /** The web address of the image that the notification shows. */
    imagePath?: string;
    /** The link that the notification opens. */
    targetLink?: string;
    /** The title of the notification. */
    title?: string;
    /** The text of the notification. */
    message?: string;
}
/** A notification that a chat ended. */
export interface SalesIQNotificationPayloadEndChatDetails {
    /** The text of the notification. */
    message?: string;
    /** The ID of the visitor. */
    userId?: string;
    /** The ID of the chat. */
    chatId?: string;
    /** The title of the notification. */
    title?: string;
    /** The department of the chat. */
    department?: SalesIQNotificationPayloadDepartment;
}
/**
 * What happened to the call that a {@link SalesIQNotificationPayloadCall} notification is about.
 * @enum {string}
 */
export declare const SalesIQNotificationCallOperation: {
    /** A call is coming in. */
    readonly INCOMING: "INCOMING";
    /** The visitor missed the call. */
    readonly MISS: "MISS";
    /** The call was canceled. */
    readonly CANCEL: "CANCEL";
};
export type SalesIQNotificationCallOperation = (typeof SalesIQNotificationCallOperation)[keyof typeof SalesIQNotificationCallOperation];
/** A notification about a call. Android only: iOS delivers call notifications through VoIP push. */
export interface SalesIQNotificationPayloadCall {
    /** The text of the notification. */
    content?: string;
    /** The ID of the visitor. */
    userId?: string;
    /** The name of the visitor. */
    userName?: string;
    /** The ID of the call's conversation. */
    chatId?: string;
    /** The title of the notification. */
    title?: string;
    /** What happened to the call. */
    operation: SalesIQNotificationCallOperation;
    /** The department of the call. */
    department?: SalesIQNotificationPayloadDepartment;
}
/**
 * A parsed SalesIQ notification, as {@link Notification.getPayload} and the
 * {@link EVENT.NOTIFICATION_CLICKED} event deliver it. It matches the native `SalesIQNotificationPayload`
 * sealed class on Android: `type` tells you which kind it is, and `payload` holds the details that
 * only that kind has.
 */
export type SalesIQNotificationPayload = {
    type: "chat";
    payload: SalesIQNotificationPayloadChat;
} | {
    type: "endChatDetails";
    payload: SalesIQNotificationPayloadEndChatDetails;
} | {
    type: "visitorHistory";
    payload: SalesIQNotificationPayloadVisitorHistory;
} | {
    type: "call";
    payload: SalesIQNotificationPayloadCall;
};
/**
 * @deprecated Use `ZohoSalesIQ.Notification.enableInAppNotification(true)` instead. Kept as a flat alias.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function enableInAppNotification(success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * @deprecated Use `ZohoSalesIQ.Notification.enableInAppNotification(false)` instead. Kept as a flat alias.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function disableInAppNotification(success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Registers a custom localization strings file. iOS only.
 * @param {string} name The localization file name (without extension).
 */
export declare function registerLocalizationFileForiOS(name: string): void;
/**
 * Namespace for SalesIQ push and in-app notifications — registering/unregistering push tokens,
 * parsing and processing notification payloads, badge counts, and in-app notification banners.
 */
export declare const Notification: {
    /**
     * Sets the source used when a notification action is triggered.
     * @param {string} actionSource One of {@link ActionSource}.
     */
    setActionSource: (actionSource: ActionSource) => void;
    /**
     * Checks whether a raw push payload originated from SalesIQ.
     * @param {Object} payload The raw notification data payload.
     * @param {Function} [success] Called with whether the payload is a SalesIQ message.
     * @param {Function} [error] Called with a { code, message } object on failure.
     */
    isSDKMessage(payload: NotificationPayload, success?: SuccessCallback, error?: ErrorCallback): void;
    /**
     * Registers a device push token so this device receives SalesIQ push notifications. On iOS, a
     * test device registers with the sandbox APNs environment and any other device with production.
     * @param {string} token The FCM (Android) or APNs (iOS) device token.
     * @param {boolean} isTestDevice Whether this is a test device (sandbox APNs on iOS).
     * @returns {Promise<void>} Resolves when the SDK has the token. Rejects with -1018 when the token is
     *   empty.
     */
    registerPush(token: string, isTestDevice: boolean): Promise<void>;
    /**
     * Unregisters a previously registered push token so this device stops receiving
     * SalesIQ push notifications.
     */
    disablePush: () => void;
    /**
     * Extracts the SalesIQ payload from a raw push notification.
     * @param {Object} payload The raw notification data payload.
     * @param {Function} [success] Called with the parsed SalesIQ payload, a {@link SalesIQNotificationPayload}
     *   with a `type` and its `payload`.
     * @param {Function} [error] Called with a { code, message } object on failure.
     */
    getPayload(payload: NotificationPayload, success?: (payload: SalesIQNotificationPayload) => void, error?: ErrorCallback): void;
    /**
     * Hands a raw push payload (e.g. from a Firebase/FCM message) to the SDK so it can
     * process SalesIQ-originated notifications (update unread counts, etc). On iOS, this handles a
     * delivered notification only and never opens the chat: pass a tap to
     * {@link Notification.handlePushNotificationAction} instead.
     * @param {Object} map The raw notification data payload.
     */
    process(map: NotificationPayload): void;
    /**
     * Resolves the current badge/unread count tracked by the SDK.
     * @returns {Promise<number>} Resolves with the badge count; rejects on native error.
     */
    getBadgeCount(): Promise<number>;
    /**
     * Turns on or off the notification banners that the SDK shows while your app is open.
     * @param {boolean} enabled `true` to enable in-app notifications, `false` to disable them.
     */
    enableInAppNotification(enabled: boolean): void;
    /**
     * Registers the device for push notifications again. Call it when your app receives the
     * {@link EVENT.RE_REGISTER_PUSH} event. This works only on iOS. On Android, it does nothing. It
     * returns no result.
     */
    reRegisterPush: () => void;
    /**
     * Handles the visitor's response to a SalesIQ push notification on iOS. A tap opens the chat, and
     * the Reply, Accept, and Decline actions run the matching SDK action. Call it when the visitor taps
     * a notification or one of its actions. On Android, the SDK handles taps itself, so this call does
     * nothing there and resolves.
     * @param {string | null} actionIdentifier The identifier of the action that the visitor chose, such
     *   as "Reply", "Accept", or "Decline". Pass null, or the default action identifier, for a tap on
     *   the notification itself.
     * @param {Object} userInfo The payload of the notification.
     * @param {string | null} [responseText] The text that the visitor typed, for the Reply action.
     * @returns {Promise<void>} Resolves when the SDK has handled the action.
     */
    handlePushNotificationAction(actionIdentifier: string | null, userInfo: NotificationPayload, responseText?: string | null): Promise<void>;
};
