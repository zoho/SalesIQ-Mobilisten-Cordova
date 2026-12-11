import exec = require("cordova/exec"); // No I18N
import { serviceName } from "../core"; // No I18N
import type { SuccessCallback, ErrorCallback } from "../core";

// ─── CHAT ACTION APIS ──────────────────────────────────────────────────────────
// Flat registration by action-name string. These are re-exposed under the native-matching
// ChatActions namespace below; the flat versions are kept as @deprecated aliases.

/**
 * @deprecated Use `ZohoSalesIQ.ChatActions.register(name)` instead. Kept as a flat alias.
 * @param {string} name The custom chat-action name to register.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function registerChatAction(
  name: string,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "registerChatAction", [name]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.ChatActions.unregister(name)` instead. Kept as a flat alias.
 * @param {string} name The custom chat-action name to unregister.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function unregisterChatAction(
  name: string,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "unregisterChatAction", [name]); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.ChatActions.unregisterAll()` instead. Kept as a flat alias.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function unregisterAllChatActions(success?: SuccessCallback, error?: ErrorCallback): void {
  exec(success, error, serviceName, "unregisterAllChatActions", []); // No I18N
}

/**
 * @deprecated Use `ZohoSalesIQ.ChatActions.setTimeout(timeout)` instead. Kept as a flat alias.
 * @param {number} timeout The chat-action timeout in seconds.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setChatActionTimeout(
  timeout: number,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setChatActionTimeout", [timeout]); // No I18N
}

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
export function completeChatAction(
  actionuuid: string,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "completeChatAction", [actionuuid]); // No I18N
}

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
export function completeChatActionWithMessage(
  actionuuid: string,
  successful: boolean,
  message: string,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "completeChatActionWithMessage", // No I18N
    [actionuuid, successful, message]);
}

/**
 * Registers and manages custom chat actions, which a bot can ask your app to run. You register each
 * action by its name.
 */
export const ChatActions = {
  /**
   * Registers a custom chat action by name.
   * @param {string} name The custom chat-action name to register.
   */
  register(name: string): void {
    exec(null, null, serviceName, "registerChatAction", [name]); // No I18N
  },
  /**
   * Unregisters a previously registered custom chat action.
   * @param {string} name The custom chat-action name to unregister.
   */
  unregister(name: string): void {
    exec(null, null, serviceName, "unregisterChatAction", [name]); // No I18N
  },
  /**
   * Unregisters all custom chat actions.
   */
  unregisterAll(): void {
    exec(null, null, serviceName, "unregisterAllChatActions", []); // No I18N
  },
  /**
   * Sets the timeout (in seconds) after which a pending chat action is auto-completed.
   * @param {number} timeout The chat-action timeout in seconds.
   */
  setTimeout(timeout: number): void {
    exec(null, null, serviceName, "setChatActionTimeout", [timeout]); // No I18N
  }
};
