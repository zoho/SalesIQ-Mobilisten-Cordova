import type { SuccessCallback, ErrorCallback } from "../core";
/**
 * @deprecated Use `ZohoSalesIQ.Tracking.setPageTitle(title)` instead. Kept as a flat alias.
 * @param {string} title The current page/screen title to track.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function setPageTitle(title: string, success?: SuccessCallback, error?: ErrorCallback): void;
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
export declare function performCustomAction(actionName: string, shouldOpenChatWindow?: boolean, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Tracks the visitor's activity in your app, such as the screens that they open.
 */
export declare const Tracking: {
    /**
     * Sets the current page/screen title tracked by the SDK for the visitor's journey.
     * @param {string} title The current page/screen title.
     */
    setPageTitle(title: string): void;
};
