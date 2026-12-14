import type { ChatStatus, SalesIQCallViewMode, SalesIQConversationAttributes } from "@zoho-corp/cordova-salesiq-mobilisten-core";
/**
 * Lifecycle / interaction events dispatched to listeners registered through
 * {@link addEventListener}. Each value is the event name string delivered to the callback.
 * The chat events (CHAT_OPENED, CHAT_CLOSED, CHAT_ATTENDED, CHAT_MISSED, CHAT_REOPENED,
 * CHAT_EXPIRED, CHAT_QUEUE_POSITION_CHANGED, FEEDBACK_RECEIVED, RATING_RECEIVED, and HANDLE_URL)
 * deliver the chat as a {@link SalesIQChat}.
 * @enum {string}
 */
export declare const EVENT: {
    /** Fired when the SDK UI is opened. */
    readonly SUPPORT_OPENED: "SUPPORT_OPENED";
    /** Fired when the SDK UI is closed. */
    readonly SUPPORT_CLOSED: "SUPPORT_CLOSED";
    /** Fired when the chat view is opened. */
    readonly CHATVIEW_OPENED: "CHATVIEW_OPENED";
    /** Fired when the chat view is closed. */
    readonly CHATVIEW_CLOSED: "CHATVIEW_CLOSED";
    /** Fired when a chat is opened. */
    readonly CHAT_OPENED: "CHAT_OPENED";
    /** Fired when the visitor's position in the chat queue changes. */
    readonly CHAT_QUEUE_POSITION_CHANGED: "CHAT_QUEUE_POSITION_CHANGED";
    /** Fired when a chat is closed (ended). */
    readonly CHAT_CLOSED: "CHAT_CLOSED";
    /** Fired when a chat is missed (no operator responded). */
    readonly CHAT_MISSED: "CHAT_MISSED";
    /** Fired when a chat is attended by an operator. */
    readonly CHAT_ATTENDED: "CHAT_ATTENDED";
    /** Fired when a previously closed chat is reopened. */
    readonly CHAT_REOPENED: "CHAT_REOPENED";
    /** Fired when a chat expires before an operator picks it up. */
    readonly CHAT_EXPIRED: "CHAT_EXPIRED";
    /** Fired when one or more operators come online. */
    readonly OPERATORS_ONLINE: "OPERATORS_ONLINE";
    /** Fired when all operators go offline. */
    readonly OPERATORS_OFFLINE: "OPERATORS_OFFLINE";
    /** Fired when the visitor's IP address is blocked. */
    readonly VISITOR_IPBLOCKED: "VISITOR_IPBLOCKED";
    /** Fired when the visitor submits post-chat feedback. */
    readonly FEEDBACK_RECEIVED: "FEEDBACK_RECEIVED";
    /** Fired when the visitor submits a post-chat rating. */
    readonly RATING_RECEIVED: "RATING_RECEIVED";
    /** Fired when a registered custom chat action must be performed by the app. */
    readonly PERFORM_CHATACTION: "PERFORM_CHATACTION";
    /** Fired when a custom trigger configured in the SalesIQ portal is invoked. */
    readonly CUSTOMTRIGGER: "CUSTOMTRIGGER";
    /** Fired when a bot trigger is invoked. */
    readonly BOT_TRIGGER: "BOT_TRIGGER";
    /** Fired when a URL tapped inside chat should be handled by the app. */
    readonly HANDLE_URL: "HANDLE_URL";
    /** Fired when a knowledge-base resource is opened. The body is a {@link KnowledgeBaseResourceEvent}. */
    readonly RESOURCE_OPENED: "RESOURCE_OPENED";
    /** Fired when a knowledge-base resource is closed. The body is a {@link KnowledgeBaseResourceEvent}. */
    readonly RESOURCE_CLOSED: "RESOURCE_CLOSED";
    /** Fired when a visitor likes a knowledge-base resource. The body is a {@link KnowledgeBaseResourceEvent}. */
    readonly RESOURCE_LIKED: "RESOURCE_LIKED";
    /** Fired when a visitor dislikes a knowledge-base resource. The body is a {@link KnowledgeBaseResourceEvent}. */
    readonly RESOURCE_DISLIKED: "RESOURCE_DISLIKED";
    /** Fired when the app should show or hide its custom launcher (see {@link Launcher.setVisibilityModeToCustomLauncher}). */
    readonly HANDLE_CUSTOM_LAUNCHER_VISIBILITY: "HANDLE_CUSTOM_LAUNCHER_VISIBILITY";
    /** Fired when visitor registration fails (e.g. due to data corruption or another failure). */
    readonly VISITOR_REGISTRATION_FAILURE: "VISITOR_REGISTRATION_FAILURE";
    /** Fired when a SalesIQ push notification is clicked. The body is a {@link SalesIQNotificationPayload}. */
    readonly NOTIFICATION_CLICKED: "NOTIFICATION_CLICKED";
    /**
     * Fired when the notification badge count, which is the number of unread messages, changes. The
     * body is the new count, as a number. Read the current count with {@link Notification.getBadgeCount}.
     */
    readonly NOTIFICATION_BADGE_COUNT_CHANGED: "NOTIFICATION_BADGE_COUNT_CHANGED";
    /**
     * Fired when the SDK needs the app to register its push token again (iOS only). Respond by
     * calling {@link Notification.registerPush} with the current device token.
     */
    readonly RE_REGISTER_PUSH: "RE_REGISTER_PUSH";
};
export type EVENT = (typeof EVENT)[keyof typeof EVENT];
/**
 * Knowledge-base resource types accepted by the KnowledgeBase APIs.
 * @enum {string}
 */
export declare const Resource: {
    /** The knowledge-base articles resource type. */
    readonly ARTICLES: "RESOURCE_ARTICLES";
    /** The knowledge-base FAQs resource type. */
    readonly FAQS: "RESOURCE_FAQS";
};
/** One of {@link Resource}. */
export type ResourceType = (typeof Resource)[keyof typeof Resource];
/**
 * Source of a notification action, passed to {@link Notification.setActionSource}.
 * @enum {string}
 */
export declare const ActionSource: {
    /** The notification action is handled by the host app. */
    readonly APP: "ACTION_SOURCE_APP";
    /** The notification action is handled by the SalesIQ SDK. */
    readonly SDK: "ACTION_SOURCE_SDK";
};
export type ActionSource = (typeof ActionSource)[keyof typeof ActionSource];
/**
 * Names of the SDK events the app can respond to (URL handling, chat-action completion,
 * visitor-registration failure) via {@link sendEvent}.
 * @enum {string}
 */
export declare const Event: {
    /** Opens the given URL when sent — pass the URL as the {@link sendEvent} value. */
    readonly OPEN_URL: "EVENT_OPEN_URL";
    /** Completes a pending chat action as a success or failure, with or without a message. */
    readonly COMPLETE_CHAT_ACTION: "EVENT_COMPLETE_CHAT_ACTION";
    /** Reports a visitor-registration failure back to the SDK. */
    readonly VISITOR_REGISTRATION_FAILURE: "EVENT_VISITOR_REGISTRATION_FAILURE";
};
export type Event = (typeof Event)[keyof typeof Event];
/**
 * The legacy chat status values, as the `status` of a {@link SalesIQChat}. A chat also reports
 * `TRIGGERED` and `PROACTIVE`. For the full set, see `ChatStatus` in mobilisten-core.
 * @enum {string}
 */
export declare const CHATTYPE: {
    /** The chat is open and active. */
    readonly OPEN: "OPEN";
    /** The chat is waiting in the queue for an operator to connect. */
    readonly WAITING: "WAITING";
    /** An operator is actively attending the chat. */
    readonly CONNECTED: "CONNECTED";
    /** The chat has ended. */
    readonly ENDED: "ENDED";
    /** The chat has been closed. */
    readonly CLOSED: "CLOSED";
    /** No operator responded and the chat was missed. */
    readonly MISSED: "MISSED";
};
export type CHATTYPE = (typeof CHATTYPE)[keyof typeof CHATTYPE];
/**
 * The chats that {@link Chat.getList} returns. Each value picks the chats with that status: `OPEN`
 * covers the waiting and connected chats, and `ENDED` covers the closed and missed chats.
 * @enum {string}
 */
export declare const ChatListFilter: {
    /** The waiting and connected chats. */
    readonly OPEN: "OPEN";
    /** The chats that are waiting in the queue for an operator. */
    readonly WAITING: "WAITING";
    /** The chats that an operator or a bot is attending. */
    readonly CONNECTED: "CONNECTED";
    /** The closed and missed chats. */
    readonly ENDED: "ENDED";
    /** The chats that were closed. */
    readonly CLOSED: "CLOSED";
    /** The chats that no operator answered. */
    readonly MISSED: "MISSED";
};
export type ChatListFilter = (typeof ChatListFilter)[keyof typeof ChatListFilter];
/**
 * A chat, as the chat events, {@link Chat.get}, and the {@link Chat.start} and
 * {@link Chat.startWithTrigger} overloads with a department deliver it. It matches the native
 * `VisitorChat` on Android and the React Native `SalesIQChat`. Fields without a value can be left
 * out. The overloads with conversation attributes return a `SalesIQChatConversation` instead.
 */
export interface SalesIQChat {
    /** The ID of the chat. */
    id: string;
    /** The first question of the visitor. */
    question?: string;
    /** The status of the chat. */
    status?: ChatStatus;
    /** The department that the chat was routed to. */
    departmentName?: string;
    /** The name of the operator or bot who attends the chat. */
    attenderName?: string;
    /** The email address of the operator who attends the chat. */
    attenderEmail?: string;
    /** The ID of the operator or bot who attends the chat. Pass it to {@link Chat.fetchAttenderImage}. */
    attenderID?: string;
    /** Whether a bot attends the chat. */
    isBotAttender?: boolean;
    /** The position of the visitor in the queue while they wait. */
    queuePosition?: number;
    /** The number of unread messages in the chat. */
    unreadCount?: number;
    /** The feedback message that the visitor left. */
    feedback?: string;
    /** The rating that the visitor gave, for example `"happy"`. */
    rating?: string;
    /** The text of the latest message. */
    lastMessage?: string;
    /** The display name of the sender of the latest message. */
    lastMessageSender?: string;
    /** The time of the latest message, in milliseconds since the Unix epoch, as a string. */
    lastMessageTime?: string;
    /** The latest message, with all its details. */
    recentMessage?: {
        /** The text of the message. */
        text?: string;
        /** The display name of the sender of the message. */
        sender?: string;
        /** The time when the message was sent, in milliseconds since the Unix epoch, as a string. */
        time?: string;
        /** Whether the message has been read. */
        is_read?: boolean;
        /** The file attached to the message, if there is one. */
        file?: {
            /** The name of the file. */
            name?: string;
            /** The MIME type of the file. */
            content_type?: string;
            /** The comment or caption of the file. */
            comment?: string;
            /** The size of the file, in bytes. */
            size?: number;
        };
    };
}
/** The options of the {@link Chat.start} and {@link Chat.startWithTrigger} overloads with attributes. */
export interface SalesIQChatStartOptions {
    /** A custom ID for the chat, for example an order ID. */
    customChatId?: string | null;
    /** The conversation attributes to attach to the chat: name, additional information, picture, and departments. */
    attributes?: Partial<SalesIQConversationAttributes> | null;
}
/** The configuration of {@link initialize}. */
export interface ZohoSalesIQConfiguration {
    /** The App Key of the app in the SalesIQ console. */
    appKey: string;
    /** The Access Key of the app in the SalesIQ console. */
    accessKey: string;
    /** Custom fonts for the SDK UI. Android only. */
    fonts?: SalesIQFonts;
    /** How an ongoing call is shown when the visitor leaves the call screen. Android only. */
    androidCallViewMode?: SalesIQCallViewMode;
}
/** Custom fonts for the SDK UI, as paths to font files in the app. Android only. */
export interface SalesIQFonts {
    /** The regular font. */
    regular?: {
        path: string;
    };
    /** The medium font. */
    medium?: {
        path: string;
    };
}
/** The properties of the floating launcher, for {@link setLauncherPropertiesForAndroid}. Android only. */
export interface LauncherProperties {
    /** The launcher mode: `Launcher.STATIC_MODE` or `Launcher.FLOATING_MODE`. */
    mode?: number;
    /** The horizontal position, in pixels. */
    x?: number;
    /** The distance from the bottom of the screen, in pixels. */
    yFromBottom?: number;
    /** The edge to place the launcher on: `Launcher.HORIZONTAL_LEFT` or `Launcher.HORIZONTAL_RIGHT`. */
    horizontalDirection?: string;
    /** The vertical position: `Launcher.VERTICAL_TOP` or `Launcher.VERTICAL_BOTTOM`. */
    verticalDirection?: string;
    /** The drawable resource name of the chat icon. `icon` is the older name of this key. */
    chatIcon?: string;
    /** The older name of `chatIcon`. */
    icon?: string;
    /** The drawable resource name of the call icon. */
    callIcon?: string;
    /** The drawable resource name of the icon that starts a new conversation. */
    createIcon?: string;
    /** The drawable resource name of the close icon. */
    closeIcon?: string;
}
/** A URI scheme that the SDK treats as an in-app link, for {@link setUriScheme}. Android only. */
export interface UriScheme {
    /** The scheme, for example `"zylker"`. */
    scheme: string;
    /** The hosts to match. */
    hosts?: string[];
    /** The paths to match. */
    paths?: Array<{
        type: "exact" | "prefix" | "suffix" | "pattern";
        value: string;
    }>;
}
/** Where the SDK takes its theme from, for {@link setThemeSource}. Android only. */
export type ThemeSource = "portal" | "sdk";
/** The fields that {@link refreshData} asks the data provider for again. */
export type RefreshDataType = "secretFields" | "displayFields";
/**
 * The configuration flags that {@link updateConfiguration} accepts. A flag that applies to one
 * platform only is ignored on the other one.
 * @enum {string}
 */
export declare const ConfigurationKey: {
    /** Shows two rating options instead of three, without the neutral one. */
    readonly NEUTRAL_RATING_DISABLED: "NeutralRatingDisabled";
    /** The orientation of the carousel cards of a bot: `"horizontal"` or `"vertical"`. */
    readonly CHAT_BOT_CAROUSEL_CARD_ORIENTATION: "ChatBotCarousalCardPropertiesOrientation";
    /** Whether the carousel cards of a bot show their images. */
    readonly CHAT_BOT_CAROUSEL_CARD_IMAGE_VISIBILITY: "ChatBotCarousalCardImageVisibility";
    /** Routes a reopened chat to the fallback departments when its department is offline. */
    readonly CHAT_FALLBACK_DEPARTMENTS_ON_REOPEN_IF_OFFLINE: "ChatFallbackDepartmentsOnReopenIfOffline";
    /** Hides the consent alert for masking credit card numbers. */
    readonly BYPASS_CREDIT_CARD_MASKING_CONSENT: "BypassCreditCardMaskingConsent";
    /** Includes the visitor information in the display fields of a conversation. */
    readonly INCLUDE_VISITOR_INFO_WITH_DISPLAY_FIELDS: "IncludeVisitorInfoWithDisplayFields";
    /** How long the SDK waits for the secret fields from the data provider, in milliseconds. */
    readonly SECRET_FIELDS_PROVIDER_TIMEOUT: "SecretFieldsProviderTimeout";
    /** How long the SDK waits for the display fields from the data provider, in milliseconds. */
    readonly DISPLAY_FIELDS_PROVIDER_TIMEOUT: "DisplayFieldsProviderTimeout";
    /** Keeps the homepage in the back stack when `Chat.start` or `Chat.startWithTrigger` opens a chat, so going back shows the homepage instead of closing the SDK. The default is `true`. */
    readonly ENABLE_HOME_PAGE_BACK_STACK_FOR_CHAT_INITIATION: "EnableHomePageBackStackForChatInitiation";
    /** How long the chat waits before it shows the "Connecting" banner, in milliseconds. Android only. */
    readonly CONNECTION_UI_DELAY_DURATION: "ConnectionUIDelayDuration";
    /** Stops the audio and video library from initializing. Android only. */
    readonly STOP_AV_LIBRARY_INITIALIZATION: "StopAVLibraryInitialization";
    /** How long feedback cards are kept before they are deleted, in milliseconds. It is meant for testing. Android only. */
    readonly FEEDBACK_CARDS_DELETION_EXPIRY_DURATION: "FeedbackCardsDeletionExpiryDuration";
    /** Whether visitors can reply to individual messages. Android only. */
    readonly REPLY_ENABLED: "ReplyEnabled";
    /** Whether the chats that the visitor starts inside the SDK go through the trigger flow. Android only. */
    readonly ALLOW_TRIGGERS_INSIDE_SDK_CHAT_WIDGET: "AllowTriggersInsideSDKChatWidget";
    /** Tracks the free storage space of the device. iOS only. */
    readonly TRACK_STORAGE_SPACE: "TrackStorageSpace";
    /** Tracks when the app was installed. iOS only. */
    readonly TRACK_APP_INSTALLED_TIME: "TrackAppInstalledTime";
    /** Tracks when the app was updated. iOS only. */
    readonly TRACK_APP_UPDATED_TIME: "TrackAppUpdatedTime";
    /** Shows the end session action in in-app notifications. iOS only. */
    readonly SHOW_END_SESSION_IN_IN_APP_NOTIFICATION: "ShowEndSessionInInAppNotification";
};
export type ConfigurationKey = (typeof ConfigurationKey)[keyof typeof ConfigurationKey];
/**
 * The parts of the chat window that you can show or hide with {@link Chat.setVisibility}.
 * @enum {string}
 */
export declare const ChatComponent: {
    /** The operator's profile image shown alongside their messages in the chat window. */
    readonly OPERATOR_IMAGE: "OPERATOR_IMAGE";
    /** The rating prompt that lets the visitor rate the chat. */
    readonly RATING: "RATING";
    /** The feedback card that lets the visitor leave feedback after a chat. */
    readonly FEEDBACK: "FEEDBACK";
    /** The screenshot-capture option in the attachment menu. */
    readonly SCREENSHOT: "SCREENSHOT";
    /** The pre-chat form shown to collect visitor details before the chat starts. */
    readonly PRE_CHAT_FORM: "PRE_CHAT_FORM";
    /** The visitor-name field within the pre-chat form. */
    readonly VISITOR_NAME: "VISITOR_NAME";
    /** The option to email the chat transcript to the visitor. */
    readonly EMAIL_TRANSCRIPT: "EMAIL_TRANSCRIPT";
    /** The file-sharing option in the attachment menu. */
    readonly FILE_SHARE: "FILE_SHARE";
    /**
     * The combined media-capture option (camera capture + media library) in the attachment menu.
     * @deprecated Use `ChatComponent.TAKE_PHOTO`, `ChatComponent.RECORD_VIDEO`, or `ChatComponent.MEDIA_LIBRARY` instead.
     */
    readonly MEDIA_CAPTURE: "MEDIA_CAPTURE";
    /** The take-photo (camera) option in the attachment menu. */
    readonly TAKE_PHOTO: "TAKE_PHOTO";
    /** The record-video option in the attachment menu. */
    readonly RECORD_VIDEO: "RECORD_VIDEO";
    /** The photo/video library (gallery) option in the attachment menu. */
    readonly MEDIA_LIBRARY: "MEDIA_LIBRARY";
    /** The control that lets the visitor end the chat. */
    readonly END: "END";
    /** The end-chat control while the chat is waiting in the queue. */
    readonly END_WHEN_IN_QUEUE: "END_WHEN_IN_QUEUE";
    /** The end-chat control while a bot is handling the chat. */
    readonly END_WHEN_BOT_CONNECTED: "END_WHEN_BOT_CONNECTED";
    /** The end-chat control while an operator is attending the chat. */
    readonly END_WHEN_OPERATOR_CONNECTED: "END_WHEN_OPERATOR_CONNECTED";
    /** The control that lets the visitor reopen a closed chat. */
    readonly REOPEN: "REOPEN";
    /** The audio/voice call option in the chat window. */
    readonly CALL: "CALL";
    /** The file-sharing option while a bot is handling the chat. */
    readonly FILE_SHARING_WHEN_BOT_CONNECTED: "FILE_SHARING_WHEN_BOT_CONNECTED";
    /** The voice-note recording option while a bot is handling the chat. */
    readonly VOICE_NOTE_WHEN_BOT_CONNECTED: "VOICE_NOTE_WHEN_BOT_CONNECTED";
};
export type ChatComponent = (typeof ChatComponent)[keyof typeof ChatComponent];
