/**
 * The SDK feature whose waiting time {@link setTimeout} changes. It matches `SalesIQTimeoutType` in
 * the native Android SDK.
 * @enum {string}
 */
export declare const SalesIQTimeoutType: {
    /**
     * How long the SDK waits for your provider to return the secret fields. If the provider has not
     * answered in that time, the SDK sends the request without secret fields. The default is 5000 ms on
     * Android.
     */
    readonly SECRET_FIELDS: "SECRET_FIELDS";
    /**
     * How long the SDK waits for your provider to return the display fields, for conversations and for
     * triggers. If the provider has not answered in that time, the SDK sends only the visitor
     * information that it already has. The default is 5000 ms on Android and 2 seconds on iOS.
     */
    readonly DISPLAY_FIELDS: "DISPLAY_FIELDS";
};
export type SalesIQTimeoutType = (typeof SalesIQTimeoutType)[keyof typeof SalesIQTimeoutType];
/**
 * Sets how long the SDK waits for the given feature. It matches `ZohoSalesIQ.setTimeout` in the native
 * Android SDK. On iOS, the time is converted to seconds and updates the matching configuration flag,
 * which takes effect only when the flag is listed under `FLAGS` in `MobilistenConfiguration.plist`.
 * @param {string} type One of {@link SalesIQTimeoutType}.
 * @param {number} millis The timeout, in milliseconds.
 */
export declare function setTimeout(type: SalesIQTimeoutType, millis: number): void;
