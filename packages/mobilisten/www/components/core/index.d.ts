/**
 * The native Cordova service (plugin) name every action is dispatched to. Shared by all
 * component modules so the `cordova.exec(success, error, serviceName, action, args)` contract
 * stays identical to the original single-file plugin.
 */
export declare const serviceName = "ZohoSalesIQPlugin";
/**
 * Normalizes a native error result to a `{ code, message }` object. Native errors that already
 * carry a numeric code pass through unchanged; anything else gets the -1000 fallback code.
 */
export declare function toSalesIQError(error: any): {
    code: number;
    message: string;
};
/**
 * Reports an error that an app callback threw. The error is thrown again on a later tick, so it
 * reaches the console and window.onerror with its stack, while the plugin keeps working.
 * @param {*} error The error that the callback threw.
 */
export declare function reportError(error: unknown): void;
/** Wraps a Cordova exec() call in a Promise (resolves with the native result, rejects on error). */
export declare function invoke<T = void>(action: string, args?: unknown[]): Promise<T>;
/** Whether a value is a function, such as an optional legacy callback. */
export declare function isFunction(value: unknown): value is (...args: any[]) => any;
/** Registers a plugin-owned event listener. Not part of the public API. */
export declare function addInternalEventListener(name: string, method: (body: any) => void): void;
/** Delivers an event to the plugin-owned listeners registered for it. */
export declare function dispatchInternalEvent(name: string, body: any): void;
/** A success callback invoked with the native result (or with no argument for void APIs). */
export type SuccessCallback = (result?: any) => void;
/** An error callback invoked with a `{ code, message }` object on failure. */
export type ErrorCallback = (error?: any) => void;
export declare function setPlatform(platform: string): void;
export declare function getPluginPlatform(): string;
export declare function parseResult(input: any): any;
