import exec = require("cordova/exec"); // No I18N

/**
 * The native Cordova service (plugin) name every action is dispatched to. Shared by all
 * component modules so the `cordova.exec(success, error, serviceName, action, args)` contract
 * stays identical to the original single-file plugin.
 */
export const serviceName = "ZohoSalesIQPlugin"; // No I18N

// Note: `exec` is intentionally NOT re-exported. Keeping it internal here (used only by the
// implementations below) means it is elided from core's emitted .d.ts, so the public type
// surface stays free of a "cordova/exec" reference — matching the original single-file plugin.
// Component modules that need callback-style exec() import "cordova/exec" directly.

/** The fallback code for plugin errors that carry no native code (see CONVENTIONS.md). */
const UNKNOWN_ERROR_CODE = -1000;

/**
 * Normalizes a native error result to a `{ code, message }` object. Native errors that already
 * carry a numeric code pass through unchanged; anything else gets the -1000 fallback code.
 */
export function toSalesIQError(error: any): { code: number; message: string } {
  if (error && typeof error === "object" && typeof error.code === "number") {
    return error;
  }
  if (error && typeof error === "object" && error.code !== undefined && !isNaN(Number(error.code))) {
    return { code: Number(error.code), message: String(error.message ?? "") };
  }
  const message = error && typeof error === "object" ? error.message : error; // No I18N
  return { code: UNKNOWN_ERROR_CODE, message: message == null ? "" : String(message) };
}

/**
 * Reports an error that an app callback threw. The error is thrown again on a later tick, so it
 * reaches the console and window.onerror with its stack, while the plugin keeps working.
 * @param {*} error The error that the callback threw.
 */
export function reportError(error: unknown): void {
  setTimeout(() => {
    throw error;
  }, 0);
}

/** Wraps a Cordova exec() call in a Promise (resolves with the native result, rejects on error). */
export function invoke<T = void>(action: string, args: unknown[] = []): Promise<T> {
  return new Promise<T>((resolve, reject) =>
    exec(
      (result: any) => resolve(result as T),
      (e: any) => reject(toSalesIQError(e)),
      serviceName,
      action,
      args
    )
  );
}

/** Whether a value is a function, such as an optional legacy callback. */
export function isFunction(value: unknown): value is (...args: any[]) => any {
  return typeof value === "function"; // No I18N
}

// Plugin-owned event listeners, such as the conversation data provider's request listeners. They
// are kept apart from the public listener map, so removeAllEventListeners() and
// removeEventListenersForEvent() never remove them.
const internalListeners: { [name: string]: Array<(body: any) => void> } = {};

/** Registers a plugin-owned event listener. Not part of the public API. */
export function addInternalEventListener(name: string, method: (body: any) => void): void {
  const list = internalListeners[name] || [];
  list.push(method);
  internalListeners[name] = list;
}

/** Delivers an event to the plugin-owned listeners registered for it. */
export function dispatchInternalEvent(name: string, body: any): void {
  const list = internalListeners[name];
  if (!list) {
    return;
  }
  for (let i = 0; i < list.length; i++) {
    list[i](body);
  }
}

/** A success callback invoked with the native result (or with no argument for void APIs). */
export type SuccessCallback = (result?: any) => void;
/** An error callback invoked with a `{ code, message }` object on failure. */
export type ErrorCallback = (error?: any) => void;

// ─── Callback convention ───────────────────────────────────────────────────────
// Every public method is a thin cordova.exec() bridge and takes the standard Cordova
// (success, error) node-style callbacks as its final two parameters. Unless noted, the
// `success` callback is invoked with the native result (or with no argument for void
// APIs) and `error` is invoked with a { code, message } object on failure. Both are
// optional.

export function setPlatform(platform: string): void {
  exec(null, null, serviceName, "setPlatform", [platform]); // No I18N
}

export function getPluginPlatform(): string {
  if ((window as any).Ionic) {
    return "Ionic"; // No I18N
  } else if ((window as any).PhoneGap || (window as any).phonegap) {
    return "PhoneGap"; // No I18N
  } else {
    return "Cordova"; // No I18N
  }
}

export function parseResult(input: any): any {
  if (typeof input === "string") {
    try {
      var json = JSON.parse(input);
      if (typeof json === "object") {
        return json;
      } else {
        return input;
      }
    } catch (e) {
      return input;
    }
  } else {
    return input;
  }
}
