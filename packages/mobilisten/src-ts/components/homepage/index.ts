import exec = require("cordova/exec"); // No I18N
import { serviceName } from "../core"; // No I18N

//HOMEPAGE APIS
const HomepageWidget = {
  /** The chat widget. */
  CHAT: "HOMEPAGE_WIDGET_CHAT", // No I18N
  /** The call widget. */
  CALL: "HOMEPAGE_WIDGET_CALL", // No I18N
  /** The articles widget. */
  ARTICLES: "HOMEPAGE_WIDGET_ARTICLES", // No I18N
  /** The FAQs widget. */
  FAQS: "HOMEPAGE_WIDGET_FAQS", // No I18N
  /** The widget that lists the previous conversations. */
  PREVIOUS_CONVERSATIONS: "HOMEPAGE_WIDGET_PREVIOUS_CONVERSATION", // No I18N
  /** The image card widget. */
  IMAGE_CARD: "HOMEPAGE_WIDGET_IMAGE_CARD", // No I18N
  /** The video card widget. */
  VIDEO_CARD: "HOMEPAGE_WIDGET_VIDEO_CARD" // No I18N
} as const;
/** One of {@link Homepage.Widget}. */
export type HomepageWidget = (typeof HomepageWidget)[keyof typeof HomepageWidget];

/**
 * Namespace for the SalesIQ Homepage — enabling it and controlling the visibility of its
 * individual widgets ({@link Homepage.Widget}).
 */
export const Homepage = {
  /**
   * Homepage widget identifiers, passed to {@link Homepage.setVisibility}.
   * @enum {string}
   */
  Widget: HomepageWidget,
  /**
   * Enables or disables the SDK homepage.
   * @param {boolean} enabled Whether the homepage is enabled.
   */
  setEnabled(enabled: boolean): void {
    exec(null, null, serviceName, "setHomepageEnabled", [!!enabled]); // No I18N
  },
  /**
   * Sets whether a specific homepage widget is visible.
   * @param {string} widget One of {@link Homepage.Widget}.
   * @param {boolean} visible Whether the widget is visible.
   */
  setVisibility(widget: HomepageWidget, visible: boolean): void {
    exec(null, null, serviceName, "setHomepageWidgetVisibility", [widget, !!visible]); // No I18N
  }
};
