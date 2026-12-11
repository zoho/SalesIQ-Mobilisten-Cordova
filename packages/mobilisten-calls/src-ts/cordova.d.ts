// Ambient declaration for Cordova's runtime module loader. `cordova/exec` is provided by the
// Cordova framework at runtime; this tells TypeScript its shape so the plugin source is fully typed.
declare module "cordova/exec" {
  /**
   * Invokes a native plugin method.
   * @param success Callback invoked with the native result (or null to ignore).
   * @param error Callback invoked with the native error (or null to ignore).
   * @param service The native service (plugin) name.
   * @param action The native action to invoke.
   * @param args Positional arguments passed to the native action.
   */
  const exec: (
    success: ((result: any) => void) | null,
    error: ((error: any) => void) | null,
    service: string,
    action: string,
    args: any[],
  ) => void;
  export = exec;
}
