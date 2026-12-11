declare const HomepageWidget: {
    /** The chat widget. */
    readonly CHAT: "HOMEPAGE_WIDGET_CHAT";
    /** The call widget. */
    readonly CALL: "HOMEPAGE_WIDGET_CALL";
    /** The articles widget. */
    readonly ARTICLES: "HOMEPAGE_WIDGET_ARTICLES";
    /** The FAQs widget. */
    readonly FAQS: "HOMEPAGE_WIDGET_FAQS";
    /** The widget that lists the previous conversations. */
    readonly PREVIOUS_CONVERSATIONS: "HOMEPAGE_WIDGET_PREVIOUS_CONVERSATION";
    /** The image card widget. */
    readonly IMAGE_CARD: "HOMEPAGE_WIDGET_IMAGE_CARD";
    /** The video card widget. */
    readonly VIDEO_CARD: "HOMEPAGE_WIDGET_VIDEO_CARD";
};
/** One of {@link Homepage.Widget}. */
export type HomepageWidget = (typeof HomepageWidget)[keyof typeof HomepageWidget];
/**
 * Namespace for the SalesIQ Homepage — enabling it and controlling the visibility of its
 * individual widgets ({@link Homepage.Widget}).
 */
export declare const Homepage: {
    /**
     * Homepage widget identifiers, passed to {@link Homepage.setVisibility}.
     * @enum {string}
     */
    Widget: {
        /** The chat widget. */
        readonly CHAT: "HOMEPAGE_WIDGET_CHAT";
        /** The call widget. */
        readonly CALL: "HOMEPAGE_WIDGET_CALL";
        /** The articles widget. */
        readonly ARTICLES: "HOMEPAGE_WIDGET_ARTICLES";
        /** The FAQs widget. */
        readonly FAQS: "HOMEPAGE_WIDGET_FAQS";
        /** The widget that lists the previous conversations. */
        readonly PREVIOUS_CONVERSATIONS: "HOMEPAGE_WIDGET_PREVIOUS_CONVERSATION";
        /** The image card widget. */
        readonly IMAGE_CARD: "HOMEPAGE_WIDGET_IMAGE_CARD";
        /** The video card widget. */
        readonly VIDEO_CARD: "HOMEPAGE_WIDGET_VIDEO_CARD";
    };
    /**
     * Enables or disables the SDK homepage.
     * @param {boolean} enabled Whether the homepage is enabled.
     */
    setEnabled(enabled: boolean): void;
    /**
     * Sets whether a specific homepage widget is visible.
     * @param {string} widget One of {@link Homepage.Widget}.
     * @param {boolean} visible Whether the widget is visible.
     */
    setVisibility(widget: HomepageWidget, visible: boolean): void;
};
export {};
