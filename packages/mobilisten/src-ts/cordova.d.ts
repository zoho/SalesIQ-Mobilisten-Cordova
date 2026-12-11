// Ambient declaration for Cordova's runtime module loader. `cordova/exec` is provided by the
// Cordova framework at runtime; this tells TypeScript its shape so the plugin source is fully typed.
//
// NOTE: the success/error parameters accept `undefined` (in addition to a callback or `null`).
// The mobilisten bridge forwards its optional (success, error) callbacks to exec() directly,
// without the `|| null` coalescing the sibling packages use, so exec must tolerate `undefined`.
// This ambient file is dev-time only and is NOT emitted to www; widening it does not affect the
// compiled runtime output.
declare module "cordova/exec" {
  /**
   * Invokes a native plugin method.
   * @param success Callback invoked with the native result (or null/undefined to ignore).
   * @param error Callback invoked with the native error (or null/undefined to ignore).
   * @param service The native service (plugin) name.
   * @param action The native action to invoke.
   * @param args Positional arguments passed to the native action.
   */
  const exec: (
    success: ((result: any) => void) | null | undefined,
    error: ((error: any) => void) | null | undefined,
    service: string,
    action: string,
    args: any[],
  ) => void;
  export = exec;
}
