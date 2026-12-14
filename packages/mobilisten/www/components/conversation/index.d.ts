import type { SuccessCallback, ErrorCallback } from "../core";
import type { SalesIQConversation, SalesIQConversationAttributes, SalesIQDepartment } from "@zoho-corp/cordova-salesiq-mobilisten-core";
/** A map of conversation field name to value, returned by the data provider's secret- and
 * display-field callbacks. */
export interface ConversationDelegateFields {
    [key: string]: any;
}
/**
 * A conversation data provider, which supplies secret fields and display fields when the SDK asks for
 * them. Both methods are optional. If a method is missing, the SDK receives an empty object.
 */
export interface SalesIQConversationDataProvider {
    /**
     * Optional async callback to provide secret fields for a conversation.
     * @param conversation The conversation that the SDK needs the fields for.
     * @returns A promise resolving to the secret fields object.
     */
    getSecretFields?: (conversation: SalesIQConversation) => Promise<ConversationDelegateFields>;
    /**
     * Optional async callback to provide display fields for a conversation.
     * @param conversation The conversation that the SDK needs the fields for.
     * @returns A promise resolving to the display fields object.
     */
    getDisplayFields?: (conversation: SalesIQConversation) => Promise<ConversationDelegateFields>;
}
/**
 * Sets the title that appears above the conversation list.
 * @deprecated Override the SDK strings instead. On Android, override
 *   `siq_mobilisten_ongoing_conversations_title` and `siq_mobilisten_previous_conversations_title`
 *   in your app's `strings.xml` file. On iOS, override `livechat.conversation` in a strings file
 *   that you register with `ZohoSalesIQ.registerLocalizationFileForiOS`.
 * @param {string} title The title of the conversation list.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function setConversationListTitle(title: string, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * @deprecated Use `ZohoSalesIQ.Conversation.setVisibility(visible)` instead. Kept as a flat alias.
 * @param {boolean} visible Whether the conversation list is visible.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function setConversationVisibility(visible: boolean, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Namespace for conversation-level operations — setting conversation attributes, controlling
 * conversation-list visibility, and fetching departments.
 */
export declare const Conversation: {
    /**
     * Sets conversation attributes (name, additionalInfo, displayPicture, departments) used
     * when a new conversation (chat or call) is started. Each entry in `departments` is either a
     * department name (for example `'Support'`) or a `SalesIQDepartment` object with an `id`, a
     * `name`, and a `communicationMode`.
     * @param {Object} attrs Attributes: {name?, additionalInfo?, displayPicture?, departments?}.
     */
    setAttributes(attrs: Partial<SalesIQConversationAttributes>): void;
    /**
     * Sets whether the conversation list is visible.
     * @param {boolean} visible Whether the conversation list is visible.
     */
    setVisibility(visible: boolean): void;
    /**
     * Fetches the brand's departments.
     * @returns {Promise<SalesIQDepartment[]>} Resolves with the departments, each with an `id`, a `name`,
     *   and a `communicationMode`; rejects on native error.
     */
    getDepartments(): Promise<SalesIQDepartment[]>;
    /**
     * Registers a conversation data provider so the native SDK can pull secret and/or display fields
     * on demand. When the SDK needs fields it fires a request to JS keyed by a request id; the
     * provider's async callback computes the fields and the wrapper replies to native, which then
     * fulfils the SDK's pending callback. Both callbacks are optional — omit one and empty fields are
     * returned for that half. Passing a provider with neither callback (or clearing it) disables the
     * native provider. Use {@link refreshData} to re-trigger the provider for a conversation.
     * @param {SalesIQConversationDataProvider} dataProvider Provider with optional
     *        `getSecretFields` / `getDisplayFields` async callbacks.
     *
     * @example
     * ZohoSalesIQ.Conversation.setDataProvider({
     *   getSecretFields: async (chat) => ({ token: "secret_123", chatId: chat.id }),
     *   getDisplayFields: async (chat) => ({ topic: "Support Request" }),
     * });
     */
    setDataProvider(dataProvider: SalesIQConversationDataProvider): void;
};
