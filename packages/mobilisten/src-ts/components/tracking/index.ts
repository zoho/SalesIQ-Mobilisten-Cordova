import exec = require("cordova/exec"); // No I18N
import { serviceName } from "../core"; // No I18N
import type { SuccessCallback, ErrorCallback } from "../core";

// ─── TRACKING APIS ─────────────────────────────────────────────────────────────
// Flat tracking members, re-exposed under the native-matching Tracking namespace below;
// the flat versions are kept as @deprecated aliases.

/**
 * @deprecated Use `ZohoSalesIQ.Tracking.setPageTitle(title)` instead. Kept as a flat alias.
 * @param {string} title The current page/screen title to track.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function setPageTitle(
  title: string,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "setPageTitle", [title]); // No I18N
}

/**
 * Performs a custom action for the visitor, so that the triggers that check for the action can run.
 * @deprecated Use `ZohoSalesIQ.Visitor.performCustomAction(actionName)` instead.
 * @param {string} actionName The name of the custom action.
 * @param {boolean} [shouldOpenChatWindow] Whether to open the chat window after the action is
 *   performed, as in 8.x. Defaults to false.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export function performCustomAction(
  actionName: string,
  shouldOpenChatWindow: boolean = false,
  success?: SuccessCallback,
  error?: ErrorCallback
): void {
  exec(success, error, serviceName, "performCustomAction", [actionName, !!shouldOpenChatWindow]); // No I18N
}

/**
 * Tracks the visitor's activity in your app, such as the screens that they open.
 */
export const Tracking = {
  /**
   * Sets the current page/screen title tracked by the SDK for the visitor's journey.
   * @param {string} title The current page/screen title.
   */
  setPageTitle(title: string): void {
    exec(null, null, serviceName, "setPageTitle", [title]); // No I18N
  }
};
