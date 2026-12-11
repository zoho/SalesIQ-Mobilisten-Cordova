// Shared types, enums and helpers for the Cordova Zoho SalesIQ Mobilisten plugin family.
// Mirrors @react-native-zohosalesiq/mobilisten-core.
//
// This is the TypeScript SOURCE. It compiles (npm run build) to the shipped, Cordova-loadable
// www/ZohoSalesIQCore.js plus www/ZohoSalesIQCore.d.ts (the types consumers get).

/** The communication modes a department / conversation can support. */
export const CommunicationMode = {
  /** Only text chat is supported. */
  CHAT: "CHAT", // No I18N
  /** Only calls are supported. */
  CALL: "CALL", // No I18N
  /** Both chat and calls are supported. */
  CHAT_AND_CALL: "CHAT_AND_CALL" // No I18N
} as const;
export type CommunicationMode =
  (typeof CommunicationMode)[keyof typeof CommunicationMode];

/**
 * How an ongoing call is shown on Android when the visitor leaves the call screen. Pass it as
 * `androidCallViewMode` to `ZohoSalesIQ.initialize()`. The values match the React Native core.
 */
export const SalesIQCallViewMode = {
  /** Show the ongoing call as a banner. */
  BANNER: "BANNER", // No I18N
  /** Show the ongoing call as a floating view. */
  FLOATING: "FLOATING" // No I18N
} as const;
export type SalesIQCallViewMode =
  (typeof SalesIQCallViewMode)[keyof typeof SalesIQCallViewMode];

/** The status of a {@link SalesIQChatConversation}. */
export const ChatStatus = {
  /** The chat is waiting in the queue for an operator. */
  WAITING: "WAITING", // No I18N
  /** An operator is attending the chat. */
  CONNECTED: "CONNECTED", // No I18N
  /** No operator answered, so the chat was missed. */
  MISSED: "MISSED", // No I18N
  /** The chat has ended. */
  CLOSED: "CLOSED", // No I18N
  /** A trigger started the chat. */
  TRIGGERED: "TRIGGERED", // No I18N
  /** The chat is proactive, which means that an operator started it. */
  PROACTIVE: "PROACTIVE" // No I18N
} as const;
export type ChatStatus = (typeof ChatStatus)[keyof typeof ChatStatus];

/** The status of a {@link SalesIQCallConversation}. */
export const CallStatus = {
  /** The call is waiting to be answered. */
  WAITING: "WAITING", // No I18N
  /** The call is active. */
  CONNECTED: "CONNECTED", // No I18N
  /** The call was not answered. */
  MISSED: "MISSED", // No I18N
  /** The call has ended. */
  CLOSED: "CLOSED" // No I18N
} as const;
export type CallStatus = (typeof CallStatus)[keyof typeof CallStatus];

/** The status of the media session of a conversation, which is a voice call. */
export const MediaStatus = {
  /** The call ended normally. */
  ENDED: "ENDED", // No I18N
  /** The call was not answered. */
  MISSED: "MISSED", // No I18N
  /** The call was canceled before anyone answered it. */
  CANCELLED: "CANCELLED", // No I18N
  /** The call is active, and both sides are connected. */
  CONNECTED: "CONNECTED", // No I18N
  /** The other side is invited to join the call. */
  INVITED: "INVITED", // No I18N
  /** The call has started, but no one is invited yet and no one has answered. */
  INITIATED: "INITIATED", // No I18N
  /** The call invitation was accepted. */
  ACCEPTED: "ACCEPTED", // No I18N
  /** The call was rejected. iOS only: Android has no rejected status. */
  REJECTED: "REJECTED" // No I18N
} as const;
export type MediaStatus = (typeof MediaStatus)[keyof typeof MediaStatus];

/** Identifies who took an action on a media session or a conversation. */
export const UserType = {
  /** The visitor in the conversation. */
  VISITOR: "VISITOR", // No I18N
  /** The operator who handles the conversation. */
  OPERATOR: "OPERATOR" // No I18N
} as const;
export type UserType = (typeof UserType)[keyof typeof UserType];

/** The delivery status of a {@link SalesIQMessage}. */
export const MessageStatus = {
  /** The SDK is sending the message to the server. */
  SENDING: "SENDING", // No I18N
  /** The SDK is uploading a file attachment. */
  UPLOADING: "UPLOADING", // No I18N
  /** The message reached the server. */
  SENT: "SENT", // No I18N
  /** The message could not be sent. */
  FAILED: "FAILED" // No I18N
} as const;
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
export type SalesIQConversation =
  | SalesIQChatConversation
  | SalesIQCallConversation;

/**
 * Returns a conversation object from the plugin's native code as a {@link SalesIQConversation}.
 * @param {Object} conversation The raw conversation object.
 * @returns The conversation, or null when the object has no ID or no known `type`.
 */
export function parseConversation(
  conversation: unknown
): SalesIQConversation | null {
  if (!conversation || typeof conversation !== "object") { return null; }
  const raw = conversation as { id?: unknown; type?: unknown };
  if (!raw.id || (raw.type !== "chat" && raw.type !== "call")) { return null; }
  return conversation as SalesIQConversation;
}

/**
 * Returns a conversation list from the plugin's native code as {@link SalesIQConversation} objects.
 * Entries that are not conversations are left out.
 * @param {Array} conversations The raw conversation list.
 * @returns The conversations, or an empty array when the input is not an array.
 */
export function parseConversationList(
  conversations: unknown
): SalesIQConversation[] {
  if (!Array.isArray(conversations)) { return []; }
  const list: SalesIQConversation[] = [];
  for (let i = 0; i < conversations.length; i++) {
    const conversation = parseConversation(conversations[i]);
    if (conversation) { list.push(conversation); }
  }
  return list;
}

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
export function SalesIQConversationAttributes(
  opts?: Partial<SalesIQConversationAttributes>
): SalesIQConversationAttributes {
  opts = opts || {};
  return {
    name: opts.name || null,
    additionalInfo: opts.additionalInfo || null,
    displayPicture: opts.displayPicture || null,
    departments: opts.departments || null
  };
}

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
export function SalesIQDepartment(
  id: string,
  name: string,
  communicationMode?: CommunicationMode
): SalesIQDepartment {
  return {
    id: id || null,
    name: name || null,
    communicationMode: communicationMode || CommunicationMode.CHAT
  };
}

/**
 * Filters a department list to those usable for **chat** — `communicationMode` is CHAT or CHAT_AND_CALL.
 * Null-safe (returns `[]`). Cross-platform counterpart of the Android SDK's
 * `List<SIQDepartment>.chatDepartments()` extension. Use it after `Conversation.getDepartments()`.
 * @param {Array} [departments] The departments to filter.
 */
export function chatDepartments(
  departments?: SalesIQDepartment[] | null
): SalesIQDepartment[] {
  if (!departments) {
    return [];
  }
  return departments.filter(
    (department) =>
      department.communicationMode === CommunicationMode.CHAT ||
      department.communicationMode === CommunicationMode.CHAT_AND_CALL
  );
}

/**
 * Filters a department list to those usable for **calls** — `communicationMode` is CALL or CHAT_AND_CALL.
 * Null-safe (returns `[]`). `CHAT_AND_CALL` departments intentionally appear in both {@link chatDepartments}
 * and this list.
 * @param {Array} [departments] The departments to filter.
 */
export function callDepartments(
  departments?: SalesIQDepartment[] | null
): SalesIQDepartment[] {
  if (!departments) {
    return [];
  }
  return departments.filter(
    (department) =>
      department.communicationMode === CommunicationMode.CALL ||
      department.communicationMode === CommunicationMode.CHAT_AND_CALL
  );
}

/** Holds the preferred call-status view mode. The plugin keeps it in JavaScript. */
let callStatusViewMode: SalesIQCallViewMode = SalesIQCallViewMode.BANNER;
/**
 * Gets and sets how the call status appears, as a {@link SalesIQCallViewMode}. The plugin keeps this
 * setting in JavaScript.
 */
export const SalesIQCallsHelper = {
  /** Sets the preferred call-status view mode. @param {string} mode One of {@link SalesIQCallViewMode}. */
  setCallStatusViewMode(mode: SalesIQCallViewMode): void {
    callStatusViewMode = mode;
  },
  /** Gets the preferred call-status view mode. @returns One of {@link SalesIQCallViewMode}. */
  getCallStatusViewMode(): SalesIQCallViewMode {
    return callStatusViewMode;
  }
};

/**
 * Encodes an image reference into a base64 data URI. In the browser this fetches the URL and
 * reads it as a data URL; a value already in `data:` form is returned unchanged.
 * @param {string} imageRef A URL or `data:` URI referencing the image.
 * @returns A promise resolving to the data URI (or the input / null).
 */
export function getBase64EncodedImage(
  imageRef: string
): Promise<string | null> {
  return new Promise<string | null>((resolve) => {
    if (!imageRef) {
      resolve(null);
      return;
    }
    if (typeof imageRef === "string" && imageRef.indexOf("data:") === 0) {
      resolve(imageRef);
      return;
    }
    if (typeof imageRef === "string") {
      try {
        fetch(imageRef)
          .then((response) => response.blob())
          .then((blob) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              resolve(reader.result as string);
            };
            reader.readAsDataURL(blob);
          })
          .catch(() => {
            resolve(imageRef);
          });
      } catch (e) {
        resolve(imageRef);
      }
      return;
    }
    resolve(null);
  });
}

// Cross-module event listener registry. No native bridge delivers events to it yet: the
// mobilisten and calls plugins dispatch their events through ZohoSalesIQ.addEventListener and
// ZohoSalesIQCalls.addListener.
type EventListenerFn = (body: unknown) => void;
let listeners: { [name: string]: EventListenerFn[] } = {};

/**
 * Registers a listener for a named event on the shared registry. The plugins do not send events to
 * this registry yet, so listen with `ZohoSalesIQ.addEventListener` or `ZohoSalesIQCalls.addListener`
 * instead.
 * @param {string} name The event name.
 * @param {Function} method Invoked with the (parsed) event body when the event fires.
 */
export function addEventListener(name: string, method: EventListenerFn): void {
  let list = listeners[name];
  if (!list) {
    list = [];
    listeners[name] = list;
  }
  list.push(method);
}

/**
 * Removes all listeners registered for a specific event on the shared registry.
 * @param {string} name The event name.
 */
export function removeEventListenersForEvent(name: string): void {
  if (listeners[name]) {
    delete listeners[name];
  }
}

/** Removes every listener registered on the shared registry. */
export function removeAllEventListeners(): void {
  listeners = {};
}

function parseResult(input: unknown): unknown {
  if (typeof input === "string") {
    try {
      const json = JSON.parse(input);
      return typeof json === "object" ? json : input; // No I18N
    } catch (e) {
      return input;
    }
  }
  return input;
}

/**
 * Internal API used by the mobilisten and mobilisten-calls native bridges to deliver
 * events back to JS subscribers on the shared registry.
 * @param {string} name The event name.
 * @param {*} body The event payload (JSON string or object).
 */
export function sendEventToJs(name: string, body: unknown): void {
  if (!name) { return; }
  const list = listeners[name];
  if (!list) { return; }
  const parsed = body ? parseResult(body) : body;
  for (let i = 0; i < list.length; i++) {
    list[i](parsed);
  }
}
