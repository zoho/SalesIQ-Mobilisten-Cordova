/** The communication modes a department / conversation can support. */
export declare const CommunicationMode: {
    /** Only text chat is supported. */
    readonly CHAT: "CHAT";
    /** Only calls are supported. */
    readonly CALL: "CALL";
    /** Both chat and calls are supported. */
    readonly CHAT_AND_CALL: "CHAT_AND_CALL";
};
export type CommunicationMode = (typeof CommunicationMode)[keyof typeof CommunicationMode];
/**
 * How an ongoing call is shown on Android when the visitor leaves the call screen. Pass it as
 * `androidCallViewMode` to `ZohoSalesIQ.initialize()`. The values match the React Native core.
 */
export declare const SalesIQCallViewMode: {
    /** Show the ongoing call as a banner. */
    readonly BANNER: "BANNER";
    /** Show the ongoing call as a floating view. */
    readonly FLOATING: "FLOATING";
};
export type SalesIQCallViewMode = (typeof SalesIQCallViewMode)[keyof typeof SalesIQCallViewMode];
/** The status of a {@link SalesIQChatConversation}. */
export declare const ChatStatus: {
    /** The chat is waiting in the queue for an operator. */
    readonly WAITING: "WAITING";
    /** An operator is attending the chat. */
    readonly CONNECTED: "CONNECTED";
    /** No operator answered, so the chat was missed. */
    readonly MISSED: "MISSED";
    /** The chat has ended. */
    readonly CLOSED: "CLOSED";
    /** A trigger started the chat. */
    readonly TRIGGERED: "TRIGGERED";
    /** The chat is proactive, which means that an operator started it. */
    readonly PROACTIVE: "PROACTIVE";
};
export type ChatStatus = (typeof ChatStatus)[keyof typeof ChatStatus];
/** The status of a {@link SalesIQCallConversation}. */
export declare const CallStatus: {
    /** The call is waiting to be answered. */
    readonly WAITING: "WAITING";
    /** The call is active. */
    readonly CONNECTED: "CONNECTED";
    /** The call was not answered. */
    readonly MISSED: "MISSED";
    /** The call has ended. */
    readonly CLOSED: "CLOSED";
};
export type CallStatus = (typeof CallStatus)[keyof typeof CallStatus];
/** The status of the media session of a conversation, which is a voice call. */
export declare const MediaStatus: {
    /** The call ended normally. */
    readonly ENDED: "ENDED";
    /** The call was not answered. */
    readonly MISSED: "MISSED";
    /** The call was canceled before anyone answered it. */
    readonly CANCELLED: "CANCELLED";
    /** The call is active, and both sides are connected. */
    readonly CONNECTED: "CONNECTED";
    /** The other side is invited to join the call. */
    readonly INVITED: "INVITED";
    /** The call has started, but no one is invited yet and no one has answered. */
    readonly INITIATED: "INITIATED";
    /** The call invitation was accepted. */
    readonly ACCEPTED: "ACCEPTED";
    /** The call was rejected. iOS only: Android has no rejected status. */
    readonly REJECTED: "REJECTED";
};
export type MediaStatus = (typeof MediaStatus)[keyof typeof MediaStatus];
/** Identifies who took an action on a media session or a conversation. */
export declare const UserType: {
    /** The visitor in the conversation. */
    readonly VISITOR: "VISITOR";
    /** The operator who handles the conversation. */
    readonly OPERATOR: "OPERATOR";
};
export type UserType = (typeof UserType)[keyof typeof UserType];
/** The delivery status of a {@link SalesIQMessage}. */
export declare const MessageStatus: {
    /** The SDK is sending the message to the server. */
    readonly SENDING: "SENDING";
    /** The SDK is uploading a file attachment. */
    readonly UPLOADING: "UPLOADING";
    /** The message reached the server. */
    readonly SENT: "SENT";
    /** The message could not be sent. */
    readonly FAILED: "FAILED";
};
export type MessageStatus = (typeof MessageStatus)[keyof typeof MessageStatus];
/** A file attached to a {@link SalesIQMessage}. */
export interface SalesIQFile {
    /** The name of the file. */
    name?: string;
    /** The size of the file, in bytes. */
    size?: number;
    /** The comment or caption that was sent with the file. */
    comment?: string;
    /** The MIME type of the file. */
    contentType?: string;
}
/** The media session of a conversation, which is a voice call. */
export interface SalesIQMedia {
    /** The unique ID that the server gives the media session. */
    id?: string;
    /** The time when the call ended, in milliseconds since the epoch. */
    endTime?: number;
    /** Whether the visitor or the operator started the call. */
    initiatedBy?: UserType;
    /** The time when the call was answered, in milliseconds since the epoch. */
    pickupTime?: number;
    /** The time when the call was fully connected, in milliseconds since the epoch. */
    connectedTime?: number;
    /** The current status of the media session. */
    status?: MediaStatus;
    /** Whether the visitor or the operator ended the call. */
    endedBy?: UserType;
    /** The media type, for example `"audio"`. */
    type?: string;
    /** The time when the media session was created, in milliseconds since the epoch. */
    createdTime?: number;
}
/** One message in a conversation, for example the latest message of a chat. */
export interface SalesIQMessage {
    /** The display name of the sender of the message. */
    sender?: string;
    /** The unique ID of the sender. */
    senderId?: string;
    /** The plain text of the message. It can be empty when the message has only a file. */
    text?: string;
    /** The type of the message, for example `"msg"` or `"file"`. */
    type?: string;
    /** The server time of the message, in milliseconds since the epoch. */
    time?: number;
    /** Whether the recipient has read the message. */
    isRead: boolean;
    /** Whether the visitor sent this message. */
    sentByVisitor: boolean;
    /** The attached file, if this is a file message. */
    file?: SalesIQFile;
    /** The current delivery status of this message. */
    status?: MessageStatus;
}
/** The fields that every {@link SalesIQConversation} has, whether it is a chat or a call. */
export interface SalesIQConversationBase {
    /** The kind of conversation: `"chat"` or `"call"`. */
    type: "chat" | "call";
    /** The unique ID that the server gives the conversation. It can be left out, as on Android. */
    id?: string;
    /** A custom ID that your app set for this conversation. */
    customConversationId?: string;
    /** The first question or message of the conversation. */
    question?: string;
    /** The unique ID of the operator who is attending the conversation. */
    attenderId?: string;
    /** The display name of the operator who is attending the conversation. */
    attenderName?: string;
    /** The email address of the operator who is attending the conversation. */
    attenderEmail?: string;
    /** The name of the department that this conversation is assigned to. */
    departmentName?: string;
    /** The feedback that the visitor gave for this conversation. */
    feedback?: string;
    /** The rating that the visitor gave for this conversation. */
    rating?: string;
    /** The current position of the visitor in the queue for an operator. */
    queuePosition: number;
    /** The media of this conversation, which is a voice call, if there is one. */
    media?: SalesIQMedia;
}
/** A text chat conversation. Its `type` is `"chat"`. */
export interface SalesIQChatConversation extends SalesIQConversationBase {
    /** Always `"chat"`. */
    type: "chat";
    /** Whether a bot is handling the conversation now. */
    isBotAttender: boolean;
    /** The current status of the chat. */
    status?: ChatStatus;
    /** The number of unread messages in this conversation. */
    unreadCount: number;
    /** The latest message in the conversation, if there is one. */
    lastSalesIQMessage?: SalesIQMessage;
}
/** A voice call conversation. Its `type` is `"call"`. */
export interface SalesIQCallConversation extends SalesIQConversationBase {
    /** Always `"call"`. */
    type: "call";
    /** The current status of the call. */
    status?: CallStatus;
}
/**
 * A SalesIQ conversation, which is a chat ({@link SalesIQChatConversation}) or a call
 * ({@link SalesIQCallConversation}). Check `type` to tell them apart.
 */
export type SalesIQConversation = SalesIQChatConversation | SalesIQCallConversation;
/**
 * Returns a conversation object from the plugin's native code as a {@link SalesIQConversation}.
 * @param {Object} conversation The raw conversation object.
 * @returns The conversation, or null when the object has no ID or no known `type`.
 */
export declare function parseConversation(conversation: unknown): SalesIQConversation | null;
/**
 * Returns a conversation list from the plugin's native code as {@link SalesIQConversation} objects.
 * Entries that are not conversations are left out.
 * @param {Array} conversations The raw conversation list.
 * @returns The conversations, or an empty array when the input is not an array.
 */
export declare function parseConversationList(conversations: unknown): SalesIQConversation[];
/**
 * Attributes used when starting a conversation. Each entry in `departments` is a department name
 * or a {@link SalesIQDepartment}.
 */
export interface SalesIQConversationAttributes {
    /** The name to show for the conversation, or `null` for none. */
    name: string | null;
    /** More details about the conversation, or `null` for none. */
    additionalInfo: string | null;
    /** The address of the picture to show for the conversation, or `null` for none. */
    displayPicture: string | null;
    /** The departments that the conversation can be routed to, by name or as {@link SalesIQDepartment} objects, or `null` for any department. */
    departments: Array<string | SalesIQDepartment> | null;
}
/**
 * Builds a {@link SalesIQConversationAttributes} object used when starting a conversation.
 * @param {Object} [opts] `{ name?, additionalInfo?, displayPicture?, departments? }`.
 */
export declare function SalesIQConversationAttributes(opts?: Partial<SalesIQConversationAttributes>): SalesIQConversationAttributes;
/** A department descriptor. */
export interface SalesIQDepartment {
    /** The ID of the department, or `null` when it is not known. */
    id: string | null;
    /** The name of the department, or `null` when it is not known. */
    name: string | null;
    /** How visitors can reach the department: by chat, by call, or both. One of {@link CommunicationMode}. */
    communicationMode: CommunicationMode;
}
/**
 * Builds a {@link SalesIQDepartment} descriptor.
 * @param {string} id The department ID.
 * @param {string} name The department name.
 * @param {string} [communicationMode] One of {@link CommunicationMode} (defaults to CHAT).
 */
export declare function SalesIQDepartment(id: string, name: string, communicationMode?: CommunicationMode): SalesIQDepartment;
/**
 * Filters a department list to those usable for **chat** — `communicationMode` is CHAT or CHAT_AND_CALL.
 * Null-safe (returns `[]`). Cross-platform counterpart of the Android SDK's
 * `List<SIQDepartment>.chatDepartments()` extension. Use it after `Conversation.getDepartments()`.
 * @param {Array} [departments] The departments to filter.
 */
export declare function chatDepartments(departments?: SalesIQDepartment[] | null): SalesIQDepartment[];
/**
 * Filters a department list to those usable for **calls** — `communicationMode` is CALL or CHAT_AND_CALL.
 * Null-safe (returns `[]`). `CHAT_AND_CALL` departments intentionally appear in both {@link chatDepartments}
 * and this list.
 * @param {Array} [departments] The departments to filter.
 */
export declare function callDepartments(departments?: SalesIQDepartment[] | null): SalesIQDepartment[];
/**
 * Gets and sets how the call status appears, as a {@link SalesIQCallViewMode}. The plugin keeps this
 * setting in JavaScript.
 */
export declare const SalesIQCallsHelper: {
    /** Sets the preferred call-status view mode. @param {string} mode One of {@link SalesIQCallViewMode}. */
    setCallStatusViewMode(mode: SalesIQCallViewMode): void;
    /** Gets the preferred call-status view mode. @returns One of {@link SalesIQCallViewMode}. */
    getCallStatusViewMode(): SalesIQCallViewMode;
};
/**
 * Encodes an image reference into a base64 data URI. In the browser this fetches the URL and
 * reads it as a data URL; a value already in `data:` form is returned unchanged.
 * @param {string} imageRef A URL or `data:` URI referencing the image.
 * @returns A promise resolving to the data URI (or the input / null).
 */
export declare function getBase64EncodedImage(imageRef: string): Promise<string | null>;
type EventListenerFn = (body: unknown) => void;
/**
 * Registers a listener for a named event on the shared registry. The plugins do not send events to
 * this registry yet, so listen with `ZohoSalesIQ.addEventListener` or `ZohoSalesIQCalls.addListener`
 * instead.
 * @param {string} name The event name.
 * @param {Function} method Invoked with the (parsed) event body when the event fires.
 */
export declare function addEventListener(name: string, method: EventListenerFn): void;
/**
 * Removes all listeners registered for a specific event on the shared registry.
 * @param {string} name The event name.
 */
export declare function removeEventListenersForEvent(name: string): void;
/** Removes every listener registered on the shared registry. */
export declare function removeAllEventListeners(): void;
/**
 * Internal API used by the mobilisten and mobilisten-calls native bridges to deliver
 * events back to JS subscribers on the shared registry.
 * @param {string} name The event name.
 * @param {*} body The event payload (JSON string or object).
 */
export declare function sendEventToJs(name: string, body: unknown): void;
export {};
