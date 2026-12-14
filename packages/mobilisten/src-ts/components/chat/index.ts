import exec = require("cordova/exec"); // No I18N
import { serviceName, invoke } from "../core"; // No I18N
import type { SuccessCallback, ErrorCallback } from "../core";
import type { SalesIQChatConversation, SalesIQConversation } from "@zoho-corp/cordova-salesiq-mobilisten-core";
import type { ChatComponent, ChatListFilter, SalesIQChatStartOptions } from "../types";

/**
 * @deprecated Use `ZohoSalesIQ.Chat.setVisibility(ZohoSalesIQ.ChatComponent.SCREENSHOT, true)` instead.
 * Enables the in-chat screenshot-sharing option.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function enableScreenshotOption(success?: SuccessCallback, error?: ErrorCallback): void {
  exec(success, error, serviceName, "enableScreenshotOption", []); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.setVisibility(ZohoSalesIQ.ChatComponent.SCREENSHOT, false)` instead.
 * Disables the in-chat screenshot-sharing option.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function disableScreenshotOption(success?: SuccessCallback, error?: ErrorCallback): void {
  exec(success, error, serviceName, "disableScreenshotOption", []); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.setVisibility(ZohoSalesIQ.ChatComponent.PRE_CHAT_FORM, true)` instead.
 * Enables pre-chat forms.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function enablePreChatForms(success?: SuccessCallback, error?: ErrorCallback): void {
  exec(success, error, serviceName, "enablePreChatForms", []); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.setVisibility(ZohoSalesIQ.ChatComponent.PRE_CHAT_FORM, false)` instead.
 * Disables pre-chat forms.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function disablePreChatForms(success?: SuccessCallback, error?: ErrorCallback): void {
  exec(success, error, serviceName, "disablePreChatForms", []); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.setVisibility(ZohoSalesIQ.ChatComponent.VISITOR_NAME, visible)` instead.
 * Sets whether the visitor-name field is shown.
 * @param {boolean} visible Whether the visitor-name field is visible.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setVisitorNameVisibility(
  visible: boolean,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setVisitorNameVisibility", [visible]); // No I18N
}

/**
 * Sets the language of the SDK screens. Call it as `ZohoSalesIQ.setLanguage()`.
 * @param {string} languageCode An ISO language code, such as 'en' or 'fr'.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setLanguage(
  languageCode: string,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setLanguage", [languageCode]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Conversation.setAttributes({ departments })` or
 * `ZohoSalesIQ.Chat.start(question, chatId, department)` instead. Kept as a flat alias for existing integrators.
 * Routes the next chat to the given department.
 * @param {string} departmentName The department to route chats to.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setDepartment(
  departmentName: string,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setDepartment", [departmentName]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Conversation.setAttributes({ departments })` instead. Kept as a flat
 * alias for existing integrators. Sets the list of departments the visitor can be routed to.
 * @param {string[]} departmentList The departments to route chats to.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setDepartments(
  departmentList: string[],
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setDepartments", [departmentList]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.setOperatorEmail(email)` instead. Kept as a flat alias.
 * @param {string} email The operator email to route chats to.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setOperatorEmail(
  email: string,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setOperatorEmail", [email]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.setTitle(online, offline)` instead. Kept as a flat alias that
 * sets only the online title.
 * @param {string} title The chat window title.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setChatTitle(
  title: string,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setChatTitle", [title]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.setVisibility(ZohoSalesIQ.ChatComponent.OPERATOR_IMAGE, visible)` instead.
 * Sets whether the operator image is shown inside the chat window.
 * @param {boolean} visible Whether the operator image is shown in chat.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function showOperatorImageInChat(
  visible: boolean,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "showOperatorImageInChat", [visible]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.end(chatID)` instead. Kept as a flat alias.
 * @param {string} chatID The ID of the chat to end.
 * @param {Function} [success] Kept from 8.x for compatibility. Called when the SDK has ended the
 *   chat.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   on failure, for example -1011 when the chat ID is missing.
 */
export function endChat(chatID: string, success?: SuccessCallback, error?: ErrorCallback): void {
  exec(success, error, serviceName, "endChat", [chatID]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.showOfflineMessage(visible)` instead. Kept as a flat alias.
 * @param {boolean} visible Whether the offline (leave-a-message) form is shown.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function showOfflineMessage(
  visible: boolean,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "showOfflineMessage", [visible]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.setVisibility(ZohoSalesIQ.ChatComponent.FEEDBACK, visible)` instead.
 * Sets whether the post-chat feedback form is shown.
 * @param {boolean} visible Whether feedback is shown.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setFeedbackVisibility(
  visible: boolean,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setFeedbackVisibility", [visible]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.setVisibility(ZohoSalesIQ.ChatComponent.RATING, visible)` instead.
 * Sets whether the post-chat rating control is shown.
 * @param {boolean} visible Whether rating is shown.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setRatingVisibility(
  visible: boolean,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setRatingVisibility", [visible]); // No I18N
}

// The flat getChats / getChatsWithFilter functions of 8.3.0 are removed. Chat.getList(status) replaces them.

// show() and openNewChat() removed — ZohoSalesIQ.Chat.show()/openNewChat() no longer exist as of
// the mobilisten 9.x/11.x major release. There is no 1:1 native replacement (present()/Chat.start()
// are differently-shaped lower-level building blocks), so these were removed rather than reinvented.

/**
 * @deprecated Use `ZohoSalesIQ.Chat.fetchAttenderImage(attenderID, fetchDefault)`, which returns a Promise, instead.
 * Kept as a flat alias.
 * @param {string} attenderID The attender (operator) ID whose image to fetch.
 * @param {boolean} fetchDefault Whether to return a default placeholder image when none is available.
 * @param {Function} [success] Invoked with the base64-encoded image.
 * @param {Function} [error] Invoked with a { code, message } object on failure.
 */
export function fetchAttenderImage(
  attenderID: string,
  fetchDefault: boolean,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "fetchAttenderImage", // No I18N
    [attenderID, fetchDefault]);
}

/**
 * @deprecated Use `ZohoSalesIQ.Chat.isMultipleOpenChatRestricted` instead. Kept as a flat alias.
 * Resolves whether starting multiple simultaneous open chats is restricted.
 * @param {Function} [success] Invoked with a boolean result.
 * @param {Function} [error] Invoked with a { code, message } object on failure.
 */
export function isMultipleOpenChatRestricted(
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "isMultipleOpenChatRestricted", []); // No I18N
}

/** The overloads of {@link Chat.start}. */
export interface ChatStartFunction {
  /**
   * Starts a new chat, optionally with a custom chat ID and a department. This is the 8.x form: the
   * success callback receives the chat, and nothing is returned.
   */
  (
    question: string,
    customChatId?: string | null,
    departmentName?: string | null,
    success?: SuccessCallback,
    error?: ErrorCallback
  ): void;
  /**
   * Starts a new chat with conversation attributes.
   * @returns Resolves with the chat as a `SalesIQChatConversation`, or null when the SDK returns none.
   */
  (question: string, options: SalesIQChatStartOptions): Promise<SalesIQChatConversation | null>;
}

/** The overloads of {@link Chat.startWithTrigger}. */
export interface ChatStartWithTriggerFunction {
  /**
   * Starts a chat with the trigger that is set up in the portal.
   * @deprecated Use the overload with a custom action name and the start options.
   * This form is kept from 8.x, with its success and error callbacks, and returns nothing. The
   * success callback receives the chat.
   */
  (
    customChatId?: string | null,
    departmentName?: string | null,
    success?: SuccessCallback,
    error?: ErrorCallback
  ): void;
  /**
   * Starts a chat with the trigger of a custom action, with conversation attributes.
   * @returns Resolves with the chat as a `SalesIQChatConversation`, or null when the SDK returns none.
   */
  (actionName: string, options: SalesIQChatStartOptions): Promise<SalesIQChatConversation | null>;
}

/**
 * Returns a conversation list from the plugin's native code as {@link SalesIQConversation} objects,
 * and leaves out the entries that are not conversations. The plugin cannot load mobilisten-core at
 * runtime, so this works like its parseConversationList().
 */
function toConversationList(list: unknown): SalesIQConversation[] {
  if (!Array.isArray(list)) { return []; }
  return list.filter((value) => {
    const raw = (value ?? {}) as { id?: unknown; type?: unknown };
    return !!raw.id && (raw.type === "chat" || raw.type === "call"); // No I18N
  }) as SalesIQConversation[];
}

// The start options are an object. A custom chat ID or a department name is a string.
function isStartOptions(value: unknown): value is SalesIQChatStartOptions {
  return typeof value === "object" && value !== null; // No I18N
}

/**
 * Namespace for controlling the SalesIQ chat experience — starting and ending chats,
 * toggling chat-window components, fetching chats and departments, and related settings.
 */
export const Chat = {
  /**
   * Sets whether the SDK should open URLs tapped inside chat (vs delegating to the app).
   * @param {boolean} value Whether the SDK opens URLs itself.
   */
  shouldOpenUrl: function (value: boolean) {
    exec(null, null, serviceName, "shouldOpenUrl", [value]); // No I18N
  },
  /**
   * Sets whether the feedback form shows again after the visitor skips it.
   * @param {boolean} enable Whether to show the feedback form again after a skip.
   */
  showFeedbackAfterSkip: function (enable: boolean) {
    exec(null, null, serviceName, "showChatFeedbackAfterSkip", [enable]); // No I18N
  },
  /**
   * Shows the feedback form for chats that ended within the given duration.
   * @param {number} upToDuration The time, in minutes, after a chat ends during which the visitor
   *        can still give feedback.
   */
  showFeedback(upToDuration: number) {
    exec(null, null, serviceName, "showChatFeedbackUpTo", [upToDuration]); // No I18N
  },
  /**
   * Hides or shows the queue-position/time indicator.
   * @param {boolean} hide Whether to hide the queue time.
   */
  hideQueueTime(hide: boolean) {
    exec(null, null, serviceName, "hideChatQueueTime", [hide]); // No I18N
  },
  /**
   * Opens the chat that a push notification points to. iOS only; Android does nothing.
   * @param {Object} map The `{ type, payload }` result of {@link Notification.getPayload}.
   */
  open: function (map: any) {
    exec(null, null, serviceName, "openChat", [map]); // No I18N
  },
  /**
   * Toggles the visibility of a chat window component.
   * @param {string} component One of {@link ChatComponent}.
   * @param {boolean} visible Whether the component is visible.
   */
  setVisibility(component: ChatComponent, visible: boolean): void {
    exec(null, null, serviceName, "setChatComponentVisibility", [component, !!visible]); // No I18N
  },
  /**
   * Starts a new chat. To route the chat, pass a custom chat ID and a department name. To attach
   * conversation attributes, pass the start options `{ customChatId, attributes }` instead.
   * @param {string} question The first question of the visitor.
   * @param {string | SalesIQChatStartOptions} [customChatIdOrOptions] A custom chat ID, or the start
   *   options with `customChatId` and `attributes`.
   * @param {string} [departmentName] The department to route the chat to. Used only with a custom
   *   chat ID.
   * @param {Function} [success] Without the start options only. Called with the chat when it
   *   starts: on Android, the SDK chat object, with fields such as chatId and chatStatus; on iOS, a
   *   `SalesIQChat`.
   * @param {Function} [error] Without the start options only. Called with a { code, message } object
   *   on failure.
   * @returns {Promise} With the start options, resolves with a `SalesIQChatConversation`, or null
   *   when the SDK returns none, and rejects on native error. Without them, returns nothing.
   */
  start: function (
    question: string,
    customChatIdOrOptions?: string | SalesIQChatStartOptions | null,
    departmentName?: string | null,
    success?: SuccessCallback,
    error?: ErrorCallback
  ): Promise<SalesIQChatConversation | null> | void {
    if (isStartOptions(customChatIdOrOptions)) {
      return invoke<SalesIQChatConversation | undefined>("startNewChatWithAttributes", // No I18N
        [
          question,
          customChatIdOrOptions.customChatId ?? null,
          customChatIdOrOptions.attributes ?? null
        ]).then((conversation) => conversation ?? null);
    }
    exec(success, error, serviceName, "startNewChat", // No I18N
      [question, customChatIdOrOptions ?? null, departmentName ?? null]);
  } as ChatStartFunction,
  /**
   * Starts a chat with a trigger. To attach conversation attributes, pass the custom action name
   * and the start options `{ customChatId, attributes }`. The overload with a custom chat ID and a
   * department name, and no action name, is deprecated by the native SDKs.
   * @param {string} [actionNameOrChatId] The custom action name of the trigger, or, in the
   *   deprecated overload, a custom chat ID.
   * @param {string | SalesIQChatStartOptions} [departmentNameOrOptions] The start options, or, in
   *   the deprecated overload, the department to route the chat to.
   * @param {Function} [success] In the deprecated overload only. Called with the chat when it
   *   starts: on Android, the SDK chat object, with fields such as chatId and chatStatus; on iOS, a
   *   `SalesIQChat`.
   * @param {Function} [error] In the deprecated overload only. Called with a { code, message }
   *   object on failure.
   * @returns {Promise} With the start options, resolves with a `SalesIQChatConversation`, or null
   *   when the SDK returns none. Rejects on native error. The deprecated overload returns nothing.
   */
  startWithTrigger: function (
    actionNameOrChatId?: string | null,
    departmentNameOrOptions?: string | SalesIQChatStartOptions | null,
    success?: SuccessCallback,
    error?: ErrorCallback
  ): Promise<SalesIQChatConversation | null> | void {
    if (isStartOptions(departmentNameOrOptions)) {
      return invoke<SalesIQChatConversation | undefined>("startNewChatWithTriggerAttributes", // No I18N
        [
          actionNameOrChatId ?? "",
          departmentNameOrOptions.customChatId ?? null,
          departmentNameOrOptions.attributes ?? null
        ]).then((conversation) => conversation ?? null);
    }
    exec(success, error, serviceName, "startNewChatWithTrigger", // No I18N
      [actionNameOrChatId ?? null, departmentNameOrOptions ?? null]);
  } as ChatStartWithTriggerFunction,
  /**
   * Sets the estimated waiting time (in seconds) shown to visitors in the queue.
   * @param {number} seconds The waiting time in seconds.
   */
  setWaitingTime: function (seconds: number) {
    exec(null, null, serviceName, "setChatWaitingTime", [seconds]); // No I18N
  },
  /**
   * Fetches a single chat by its ID.
   * @param {string} chatId The chat ID to fetch.
   * @param {Function} [success] Called with the chat: on Android, the SDK chat object, with fields
   *   such as chatId and chatStatus; on iOS, a `SalesIQChat`.
   * @param {Function} [error] Called with a { code, message } object on failure.
   */
  get(chatId: string, success?: SuccessCallback, error?: ErrorCallback): void {
    exec(success, error, serviceName, "getChat", [chatId]); // No I18N
  },
  /**
   * Sets the chat window titles for when an operator is online and when no operator is online.
   * Pass null for either title to use the SDK's default title for that state.
   * @param {string | null} online The title shown while an operator is online, or null for the
   *   default title.
   * @param {string | null} offline The title shown while no operator is online, or null for the
   *   default title.
   */
  setTitle(online: string | null, offline: string | null): void {
    exec(null, null, serviceName, "setChatTitle", [online ?? null, offline ?? null]); // No I18N
  },
  /**
   * Sets the operator email chats are routed to.
   * @param {string} email The operator email.
   */
  setOperatorEmail(email: string): void {
    exec(null, null, serviceName, "setOperatorEmail", [email]); // No I18N
  },
  /**
   * Sets whether the offline (leave-a-message) form is shown when operators are away.
   * @param {boolean} visible Whether the offline message form is shown.
   */
  showOfflineMessage(visible: boolean): void {
    exec(null, null, serviceName, "showOfflineMessage", [visible]); // No I18N
  },
  /**
   * Sets the text of the offline form, which the visitor sees when no operator is available. To show
   * or hide that form, use {@link Chat.showOfflineMessage}. This works only on iOS. On Android, it
   * does nothing.
   * @param {string} message The offline-form message text.
   */
  setOfflineMessage(message: string): void {
    exec(null, null, serviceName, "setChatOfflineMessage", [message]); // No I18N
  },
  /**
   * Fills in a question in the message field each time the visitor starts a new chat, so the visitor
   * only has to send it.
   * @param {string} question The question text.
   */
  setQuestion(question: string): void {
    exec(null, null, serviceName, "setQuestion", [question]); // No I18N
  },
  /**
   * Ends a chat by its ID.
   * @param {string} chatID The ID of the chat to end.
   * @returns {Promise<void>} Resolves when the SDK has ended the chat; rejects with -1011 when the
   *          chat ID is missing.
   */
  end(chatID: string): Promise<void> {
    return invoke<void>("endChat", [chatID]); // No I18N
  },
  /**
   * Gets the chats of the visitor.
   * @param {ChatListFilter} [status] Only the chats with this status, a value from `ZohoSalesIQ.ChatListFilter`.
   *   Leave it out to get every chat.
   * @returns {Promise<SalesIQConversation[]>} Resolves with the chats as `SalesIQConversation`
   *   objects, each with the `type` `"chat"`, or with an empty array when the visitor has no chats.
   *   Rejects with a `{ code, message }` object when the SDK cannot read the chats or the status is
   *   not valid.
   */
  getList(status?: ChatListFilter): Promise<SalesIQConversation[]> {
    return (status
      ? invoke<unknown>("getChatsWithFilter", [status]) // No I18N
      : invoke<unknown>("getChats", [])) // No I18N
      .then(toConversationList);
  },
  /**
   * Fetches the image for a chat attender (operator).
   * @param {string} attenderID The attender (operator) ID.
   * @param {boolean} fetchDefault Whether to return a default placeholder when none is available.
   * @returns {Promise<string>} Resolves with the base64-encoded image; rejects on native error.
   */
  fetchAttenderImage(attenderID: string, fetchDefault: boolean): Promise<string> {
    return invoke<string>("fetchAttenderImage", [attenderID, fetchDefault]); // No I18N
  },
  /**
   * Resolves whether starting multiple simultaneous open chats is restricted.
   * @returns {Promise<boolean>} Resolves with whether it is restricted; rejects on native error.
   */
  isMultipleOpenChatRestricted(): Promise<boolean> {
    return invoke<boolean>("isMultipleOpenChatRestricted", []); // No I18N
  }
};
