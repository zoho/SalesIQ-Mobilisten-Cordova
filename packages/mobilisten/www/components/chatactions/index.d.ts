import type { SuccessCallback, ErrorCallback } from "../core";
/**
 * @deprecated Use `ZohoSalesIQ.ChatActions.register(name)` instead. Kept as a flat alias.
 * @param {string} name The custom chat-action name to register.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function registerChatAction(name: string, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * @deprecated Use `ZohoSalesIQ.ChatActions.unregister(name)` instead. Kept as a flat alias.
 * @param {string} name The custom chat-action name to unregister.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function unregisterChatAction(name: string, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * @deprecated Use `ZohoSalesIQ.ChatActions.unregisterAll()` instead. Kept as a flat alias.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function unregisterAllChatActions(success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * @deprecated Use `ZohoSalesIQ.ChatActions.setTimeout(timeout)` instead. Kept as a flat alias.
 * @param {number} timeout The chat-action timeout in seconds.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function setChatActionTimeout(timeout: number, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Tells the SDK that a chat action has finished. Call it when your app handles a
 * {@link EVENT.PERFORM_CHATACTION} event.
 * @deprecated Use `ZohoSalesIQ.sendEvent(ZohoSalesIQ.Event.COMPLETE_CHAT_ACTION, actionuuid)` instead.
 * @param {string} actionuuid The UUID that came with the PERFORM_CHATACTION event.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function completeChatAction(actionuuid: string, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Tells the SDK that a chat action has finished, with its result and a message to show. Call it
 * when your app handles a {@link EVENT.PERFORM_CHATACTION} event.
 * @deprecated Use `ZohoSalesIQ.sendEvent(ZohoSalesIQ.Event.COMPLETE_CHAT_ACTION, actionuuid, successful, message)` instead.
 * @param {string} actionuuid The UUID that came with the PERFORM_CHATACTION event.
 * @param {boolean} successful Whether the action finished successfully.
 * @param {string} message The message to show for the finished action.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function completeChatActionWithMessage(actionuuid: string, successful: boolean, message: string, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Registers and manages custom chat actions, which a bot can ask your app to run. You register each
 * action by its name.
 */
export declare const ChatActions: {
    /**
     * Registers a custom chat action by name.
     * @param {string} name The custom chat-action name to register.
     */
    register(name: string): void;
    /**
     * Unregisters a previously registered custom chat action.
     * @param {string} name The custom chat-action name to unregister.
     */
    unregister(name: string): void;
    /**
     * Unregisters all custom chat actions.
     */
    unregisterAll(): void;
    /**
     * Sets the timeout (in seconds) after which a pending chat action is auto-completed.
     * @param {number} timeout The chat-action timeout in seconds.
     */
    setTimeout(timeout: number): void;
};
