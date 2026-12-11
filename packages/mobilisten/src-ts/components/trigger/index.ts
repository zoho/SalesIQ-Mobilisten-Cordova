import exec = require("cordova/exec"); // No I18N
import { serviceName, addInternalEventListener, reportError } from "../core"; // No I18N
import { sendEvent } from "../../toplevel"; // No I18N

// ─── TRIGGER DATA PROVIDER ──────────────────────────────────────────────────────
/**
 * The values of the `type` field of a {@link SalesIQTriggerSource}.
 * @enum {string}
 */
export const SalesIQTriggerSourceType = {
  /** The visitor opened the app. See {@link TriggerSourceLandedOnApp}. */
  LANDED_ON_APP: "LANDED_ON_APP", // No I18N
  /** The visitor opened a page or screen of the app. See {@link TriggerSourceAccessedPage}. */
  ACCESSED_PAGE: "ACCESSED_PAGE", // No I18N
  /** The visitor opened the chat. See {@link TriggerSourceClickedOnChatWidget}. */
  CLICKED_ON_CHAT_WIDGET: "CLICKED_ON_CHAT_WIDGET", // No I18N
  /** The visitor did a custom action that the app registered. See {@link TriggerSourcePerformedCustomAction}. */
  PERFORMED_CUSTOM_ACTION: "PERFORMED_CUSTOM_ACTION" // No I18N
} as const;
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
export type SalesIQTriggerSource =
  | TriggerSourceLandedOnApp
  | TriggerSourceAccessedPage
  | TriggerSourceClickedOnChatWidget
  | TriggerSourcePerformedCustomAction;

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

// The native bridge sends a trigger as a flat map: { source, pageTitle, actionName, customChatId },
// where source is one of the SalesIQTriggerSourceType values. Returns null for a source that this
// plugin version does not know.
function toTrigger(raw: any): SalesIQTrigger | null {
  const customChatId = typeof raw?.customChatId === "string" ? raw.customChatId : undefined; // No I18N
  let source: SalesIQTriggerSource;
  switch (raw?.source) {
    case SalesIQTriggerSourceType.LANDED_ON_APP:
      source = { type: SalesIQTriggerSourceType.LANDED_ON_APP };
      break;
    case SalesIQTriggerSourceType.ACCESSED_PAGE:
      source = {
        type: SalesIQTriggerSourceType.ACCESSED_PAGE,
        pageTitle: typeof raw.pageTitle === "string" ? raw.pageTitle : undefined // No I18N
      };
      break;
    case SalesIQTriggerSourceType.CLICKED_ON_CHAT_WIDGET:
      source = { type: SalesIQTriggerSourceType.CLICKED_ON_CHAT_WIDGET };
      break;
    case SalesIQTriggerSourceType.PERFORMED_CUSTOM_ACTION:
      source = {
        type: SalesIQTriggerSourceType.PERFORMED_CUSTOM_ACTION,
        actionName: typeof raw.actionName === "string" ? raw.actionName : "" // No I18N
      };
      break;
    default:
      return null;
  }
  return customChatId !== undefined ? { source, customChatId } : { source };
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

// Event names shared with the native bridge. The native side fires the REQUEST event with
// { requestId, trigger }; JS replies with the RESPONSE event carrying { requestId, fields }.
const TriggerBridgeEvents = {
  DISPLAY_FIELDS_REQUEST: "triggerDisplayFieldsRequest", // No I18N
  DISPLAY_FIELDS_RESPONSE: "triggerDisplayFieldsResponse" // No I18N
} as const;

// The app-registered provider, stored globally so the native->JS request listener can reach it.
let triggerDataProvider: SalesIQTriggerDataProvider | null = null;

// Guard so the request listener is only registered once, no matter how many times
// setDataProvider is called.
let triggerListenersRegistered = false;

// Register the native->JS request listener. When native needs fields it fires a REQUEST event with
// { requestId, trigger }; we compute the fields via the app's provider and reply with the matching
// RESPONSE event { requestId, fields }. On any error we reply with an empty object, so the native
// pending callback is always fulfilled.
function setupTriggerEventListeners(): void {
  if (triggerListenersRegistered) {
    return;
  }
  triggerListenersRegistered = true;

  addInternalEventListener(
    TriggerBridgeEvents.DISPLAY_FIELDS_REQUEST,
    async (event: any) => {
      const requestId = event?.requestId;
      if (!triggerDataProvider || !requestId) {
        return;
      }
      try {
        // A source that this plugin version does not know gets no fields.
        const trigger = toTrigger(event.trigger);
        const fields = triggerDataProvider.getDisplayFields && trigger
          ? await triggerDataProvider.getDisplayFields(trigger)
          : {};
        sendEvent(TriggerBridgeEvents.DISPLAY_FIELDS_RESPONSE, {
          requestId,
          fields: fields ?? {}
        });
      } catch (error) {
        reportError(error);
        sendEvent(TriggerBridgeEvents.DISPLAY_FIELDS_RESPONSE, {
          requestId,
          fields: {}
        });
      }
    }
  );
}

/**
 * Namespace for triggers, with the data provider that supplies visitor display fields when the SDK
 * starts a trigger.
 */
export const Trigger = {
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
  setDataProvider(dataProvider: SalesIQTriggerDataProvider | null): void {
    triggerDataProvider = dataProvider || {};
    setupTriggerEventListeners();
    // Notify native with only a bridge-safe capability flag; native registers/clears the trigger
    // data provider based on it.
    const capabilities = {
      displayFieldsEnabled: !!triggerDataProvider.getDisplayFields
    };
    exec(null, null, serviceName, "setTriggerDataProvider", [capabilities]); // No I18N
  }
};
