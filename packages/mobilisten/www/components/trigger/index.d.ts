/**
 * The values of the `type` field of a {@link SalesIQTriggerSource}.
 * @enum {string}
 */
export declare const SalesIQTriggerSourceType: {
    /** The visitor opened the app. See {@link TriggerSourceLandedOnApp}. */
    readonly LANDED_ON_APP: "LANDED_ON_APP";
    /** The visitor opened a page or screen of the app. See {@link TriggerSourceAccessedPage}. */
    readonly ACCESSED_PAGE: "ACCESSED_PAGE";
    /** The visitor opened the chat. See {@link TriggerSourceClickedOnChatWidget}. */
    readonly CLICKED_ON_CHAT_WIDGET: "CLICKED_ON_CHAT_WIDGET";
    /** The visitor did a custom action that the app registered. See {@link TriggerSourcePerformedCustomAction}. */
    readonly PERFORMED_CUSTOM_ACTION: "PERFORMED_CUSTOM_ACTION";
};
export type SalesIQTriggerSourceType = (typeof SalesIQTriggerSourceType)[keyof typeof SalesIQTriggerSourceType];
/** The visitor opened the app. There are no extra details. */
export interface TriggerSourceLandedOnApp {
    /** Always `LANDED_ON_APP`. */
    type: "LANDED_ON_APP";
}
/** The visitor opened a particular page or screen of the app. */
export interface TriggerSourceAccessedPage {
    /** Always `ACCESSED_PAGE`. */
    type: "ACCESSED_PAGE";
    /**
     * The title of the page that the visitor opened. It is the title that your app set with
     * {@link Tracking.setPageTitle}. It can be left out.
     */
    pageTitle?: string;
}
/** The visitor opened the chat, for example by tapping the launcher. There are no extra details. */
export interface TriggerSourceClickedOnChatWidget {
    /** Always `CLICKED_ON_CHAT_WIDGET`. */
    type: "CLICKED_ON_CHAT_WIDGET";
}
/**
 * The visitor did a custom action that your app registered, through
 * {@link Visitor.performCustomAction}, or your app called {@link Chat.startWithTrigger} with a
 * custom action name.
 */
export interface TriggerSourcePerformedCustomAction {
    /** Always `PERFORMED_CUSTOM_ACTION`. */
    type: "PERFORMED_CUSTOM_ACTION";
    /** The name of the custom action. A custom action trigger always has a name. */
    actionName: string;
}
/**
 * What the visitor did that made the SDK start a trigger, as the `source` of a
 * {@link SalesIQTrigger}. Check its `type` to find out which one it is, and to read the details that
 * only that source has. It matches the native `SalesIQTriggerSource` sealed class on Android and enum
 * on iOS.
 */
export type SalesIQTriggerSource = TriggerSourceLandedOnApp | TriggerSourceAccessedPage | TriggerSourceClickedOnChatWidget | TriggerSourcePerformedCustomAction;
/**
 * The details of a trigger that the SDK passes to {@link SalesIQTriggerDataProvider.getDisplayFields}.
 * The SDK usually starts a trigger before any conversation exists. It matches `SalesIQTrigger` in the
 * native Android and iOS SDKs.
 */
export interface SalesIQTrigger {
    /** What the visitor did that made the SDK start this trigger. */
    source: SalesIQTriggerSource;
    /** The custom chat ID that the app passed to {@link Chat.startWithTrigger}, if any. */
    customChatId?: string;
}
/** A map of display field name to value, returned by {@link SalesIQTriggerDataProvider.getDisplayFields}. */
export interface TriggerDisplayFields {
    [key: string]: any;
}
/**
 * A trigger data provider, which supplies visitor display fields when the SDK starts a trigger. The
 * SDK merges the fields into the visitor information that the trigger's conditions check, and never
 * stores them. It matches `SalesIQTriggerDataProvider` on Android and `ZohoSalesIQTriggerDelegate` on
 * iOS.
 */
export interface SalesIQTriggerDataProvider {
    /**
     * Optional async callback to provide display fields for a trigger. Android receives every value
     * as a string.
     * @param trigger The trigger that the SDK needs the fields for.
     * @returns A promise resolving to the display fields object.
     */
    getDisplayFields?: (trigger: SalesIQTrigger) => Promise<TriggerDisplayFields>;
}
/**
 * Namespace for triggers, with the data provider that supplies visitor display fields when the SDK
 * starts a trigger.
 */
export declare const Trigger: {
    /**
     * Registers a trigger data provider. The SDK asks it for display fields each time it starts a
     * trigger: when the visitor opens the app, opens a page, opens the chat, or does a custom action.
     * The provider's async callback computes the fields and the wrapper replies to native. If it does
     * not answer in time, the SDK sends the trigger without them (see
     * {@link ConfigurationKey.DISPLAY_FIELDS_PROVIDER_TIMEOUT}). Register it before you call
     * {@link initialize}, so that it also covers the trigger that runs when the app starts. Passing
     * `null`, or a provider without `getDisplayFields`, removes the provider.
     * @param {SalesIQTriggerDataProvider | null} dataProvider Provider with an optional
     *        `getDisplayFields` async callback, or `null` to remove it.
     *
     * @example
     * ZohoSalesIQ.Trigger.setDataProvider({
     *   getDisplayFields: async (trigger) => {
     *     switch (trigger.source.type) {
     *       case ZohoSalesIQ.SalesIQTriggerSourceType.ACCESSED_PAGE:
     *         return { plan: "premium", screen: trigger.source.pageTitle ?? "" };
     *       case ZohoSalesIQ.SalesIQTriggerSourceType.PERFORMED_CUSTOM_ACTION:
     *         return { plan: "premium", action: trigger.source.actionName };
     *       default:
     *         return { plan: "premium" };
     *     }
     *   },
     * });
     */
    setDataProvider(dataProvider: SalesIQTriggerDataProvider | null): void;
};
