import type {
  ChatStatus,
  SalesIQCallViewMode,
  SalesIQConversationAttributes
} from "@zoho-corp/cordova-salesiq-mobilisten-core";

// ─── Callback convention ───────────────────────────────────────────────────────
// Every public method is a thin cordova.exec() bridge and takes the standard Cordova
// (success, error) node-style callbacks as its final two parameters. Unless noted, the
// `success` callback is invoked with the native result (or with no argument for void
// APIs) and `error` is invoked with a { code, message } object on failure. Both are
// optional.

/**
 * Lifecycle / interaction events dispatched to listeners registered through
 * {@link addEventListener}. Each value is the event name string delivered to the callback.
 * The chat events (CHAT_OPENED, CHAT_CLOSED, CHAT_ATTENDED, CHAT_MISSED, CHAT_REOPENED,
 * CHAT_EXPIRED, CHAT_QUEUE_POSITION_CHANGED, FEEDBACK_RECEIVED, RATING_RECEIVED, and HANDLE_URL)
 * deliver the chat as a {@link SalesIQChat}.
 * @enum {string}
 */
export const EVENT = {
  /** Fired when the SDK UI is opened. */
  SUPPORT_OPENED: "SUPPORT_OPENED", // No I18N
  /** Fired when the SDK UI is closed. */
  SUPPORT_CLOSED: "SUPPORT_CLOSED", // No I18N
  /** Fired when the chat view is opened. */
  CHATVIEW_OPENED: "CHATVIEW_OPENED", // No I18N
  /** Fired when the chat view is closed. */
  CHATVIEW_CLOSED: "CHATVIEW_CLOSED", // No I18N
  /** Fired when a chat is opened. */
  CHAT_OPENED: "CHAT_OPENED", // No I18N
  /** Fired when the visitor's position in the chat queue changes. */
  CHAT_QUEUE_POSITION_CHANGED: "CHAT_QUEUE_POSITION_CHANGED", // No I18N
  /** Fired when a chat is closed (ended). */
  CHAT_CLOSED: "CHAT_CLOSED", // No I18N
  /** Fired when a chat is missed (no operator responded). */
  CHAT_MISSED: "CHAT_MISSED", // No I18N
  /** Fired when a chat is attended by an operator. */
  CHAT_ATTENDED: "CHAT_ATTENDED", // No I18N
  /** Fired when a previously closed chat is reopened. */
  CHAT_REOPENED: "CHAT_REOPENED", // No I18N
  /** Fired when a chat expires before an operator picks it up. */
  CHAT_EXPIRED: "CHAT_EXPIRED", // No I18N
  /** Fired when one or more operators come online. */
  OPERATORS_ONLINE: "OPERATORS_ONLINE", // No I18N
  /** Fired when all operators go offline. */
  OPERATORS_OFFLINE: "OPERATORS_OFFLINE", // No I18N
  /** Fired when the visitor's IP address is blocked. */
  VISITOR_IPBLOCKED: "VISITOR_IPBLOCKED", // No I18N
  /** Fired when the visitor submits post-chat feedback. */
  FEEDBACK_RECEIVED: "FEEDBACK_RECEIVED", // No I18N
  /** Fired when the visitor submits a post-chat rating. */
  RATING_RECEIVED: "RATING_RECEIVED", // No I18N
  /** Fired when a registered custom chat action must be performed by the app. */
  PERFORM_CHATACTION: "PERFORM_CHATACTION", // No I18N
  /** Fired when a custom trigger configured in the SalesIQ portal is invoked. */
  CUSTOMTRIGGER: "CUSTOMTRIGGER", // No I18N
  /** Fired when a bot trigger is invoked. */
  BOT_TRIGGER: "BOT_TRIGGER", // No I18N
  /** Fired when a URL tapped inside chat should be handled by the app. */
  HANDLE_URL: "HANDLE_URL", // No I18N
  /** Fired when a knowledge-base resource is opened. The body is a {@link KnowledgeBaseResourceEvent}. */
  RESOURCE_OPENED: "RESOURCE_OPENED", // No I18N
  /** Fired when a knowledge-base resource is closed. The body is a {@link KnowledgeBaseResourceEvent}. */
  RESOURCE_CLOSED: "RESOURCE_CLOSED", // No I18N
  /** Fired when a visitor likes a knowledge-base resource. The body is a {@link KnowledgeBaseResourceEvent}. */
  RESOURCE_LIKED: "RESOURCE_LIKED", // No I18N
  /** Fired when a visitor dislikes a knowledge-base resource. The body is a {@link KnowledgeBaseResourceEvent}. */
  RESOURCE_DISLIKED: "RESOURCE_DISLIKED", // No I18N
  /** Fired when the app should show or hide its custom launcher (see {@link Launcher.setVisibilityModeToCustomLauncher}). */
  HANDLE_CUSTOM_LAUNCHER_VISIBILITY: "HANDLE_CUSTOM_LAUNCHER_VISIBILITY", // No I18N
  /** Fired when visitor registration fails (e.g. due to data corruption or another failure). */
  VISITOR_REGISTRATION_FAILURE: "VISITOR_REGISTRATION_FAILURE", // No I18N
  /** Fired when a SalesIQ push notification is clicked. The body is a {@link SalesIQNotificationPayload}. */
  NOTIFICATION_CLICKED: "NOTIFICATION_CLICKED", // No I18N
  /**
   * Fired when the notification badge count, which is the number of unread messages, changes. The
   * body is the new count, as a number. Read the current count with {@link Notification.getBadgeCount}.
   */
  NOTIFICATION_BADGE_COUNT_CHANGED: "NOTIFICATION_BADGE_COUNT_CHANGED", // No I18N
  /**
   * Fired when the SDK needs the app to register its push token again (iOS only). Respond by
   * calling {@link Notification.registerPush} with the current device token.
   */
  RE_REGISTER_PUSH: "RE_REGISTER_PUSH" // No I18N
} as const;
export type EVENT = (typeof EVENT)[keyof typeof EVENT];

/**
 * Knowledge-base resource types accepted by the KnowledgeBase APIs.
 * @enum {string}
 */
export const Resource = {
  /** The knowledge-base articles resource type. */
  ARTICLES: "RESOURCE_ARTICLES", // No I18N
  /** The knowledge-base FAQs resource type. */
  FAQS: "RESOURCE_FAQS" // No I18N
} as const;
/** One of {@link Resource}. */
export type ResourceType = (typeof Resource)[keyof typeof Resource];

/**
 * Source of a notification action, passed to {@link Notification.setActionSource}.
 * @enum {string}
 */
export const ActionSource = {
  /** The notification action is handled by the host app. */
  APP: "ACTION_SOURCE_APP", // No I18N
  /** The notification action is handled by the SalesIQ SDK. */
  SDK: "ACTION_SOURCE_SDK" // No I18N
} as const;
export type ActionSource = (typeof ActionSource)[keyof typeof ActionSource];

/**
 * Names of the SDK events the app can respond to (URL handling, chat-action completion,
 * visitor-registration failure) via {@link sendEvent}.
 * @enum {string}
 */
export const Event = {
  /** Opens the given URL when sent — pass the URL as the {@link sendEvent} value. */
  OPEN_URL: "EVENT_OPEN_URL", // No I18N
  /** Completes a pending chat action as a success or failure, with or without a message. */
  COMPLETE_CHAT_ACTION: "EVENT_COMPLETE_CHAT_ACTION", // No I18N
  /** Reports a visitor-registration failure back to the SDK. */
  VISITOR_REGISTRATION_FAILURE: "EVENT_VISITOR_REGISTRATION_FAILURE" // No I18N
} as const;
export type Event = (typeof Event)[keyof typeof Event];

/**
 * The legacy chat status values, as the `status` of a {@link SalesIQChat}. A chat also reports
 * `TRIGGERED` and `PROACTIVE`. For the full set, see `ChatStatus` in mobilisten-core.
 * @enum {string}
 */
export const CHATTYPE = {
  /** The chat is open and active. */
  OPEN: "OPEN", // No I18N
  /** The chat is waiting in the queue for an operator to connect. */
  WAITING: "WAITING", // No I18N
  /** An operator is actively attending the chat. */
  CONNECTED: "CONNECTED", // No I18N
  /** The chat has ended. */
  ENDED: "ENDED", // No I18N
  /** The chat has been closed. */
  CLOSED: "CLOSED", // No I18N
  /** No operator responded and the chat was missed. */
  MISSED: "MISSED" // No I18N
} as const;
export type CHATTYPE = (typeof CHATTYPE)[keyof typeof CHATTYPE];

/**
 * The chats that {@link Chat.getList} returns. Each value picks the chats with that status: `OPEN`
 * covers the waiting and connected chats, and `ENDED` covers the closed and missed chats.
 * @enum {string}
 */
export const ChatListFilter = {
  /** The waiting and connected chats. */
  OPEN: "OPEN", // No I18N
  /** The chats that are waiting in the queue for an operator. */
  WAITING: "WAITING", // No I18N
  /** The chats that an operator or a bot is attending. */
  CONNECTED: "CONNECTED", // No I18N
  /** The closed and missed chats. */
  ENDED: "ENDED", // No I18N
  /** The chats that were closed. */
  CLOSED: "CLOSED", // No I18N
  /** The chats that no operator answered. */
  MISSED: "MISSED" // No I18N
} as const;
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
  regular?: { path: string };
  /** The medium font. */
  medium?: { path: string };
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
  paths?: Array<{ type: "exact" | "prefix" | "suffix" | "pattern"; value: string }>;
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
export const ConfigurationKey = {
  /** Shows two rating options instead of three, without the neutral one. */
  NEUTRAL_RATING_DISABLED: "NeutralRatingDisabled", // No I18N
  /** The orientation of the carousel cards of a bot: `"horizontal"` or `"vertical"`. */
  CHAT_BOT_CAROUSEL_CARD_ORIENTATION: "ChatBotCarousalCardPropertiesOrientation", // No I18N
  /** Whether the carousel cards of a bot show their images. */
  CHAT_BOT_CAROUSEL_CARD_IMAGE_VISIBILITY: "ChatBotCarousalCardImageVisibility", // No I18N
  /** Routes a reopened chat to the fallback departments when its department is offline. */
  CHAT_FALLBACK_DEPARTMENTS_ON_REOPEN_IF_OFFLINE: "ChatFallbackDepartmentsOnReopenIfOffline", // No I18N
  /** Hides the consent alert for masking credit card numbers. */
  BYPASS_CREDIT_CARD_MASKING_CONSENT: "BypassCreditCardMaskingConsent", // No I18N
  /** Includes the visitor information in the display fields of a conversation. */
  INCLUDE_VISITOR_INFO_WITH_DISPLAY_FIELDS: "IncludeVisitorInfoWithDisplayFields", // No I18N
  /** How long the SDK waits for the secret fields from the data provider, in milliseconds. */
  SECRET_FIELDS_PROVIDER_TIMEOUT: "SecretFieldsProviderTimeout", // No I18N
  /** How long the SDK waits for the display fields from the data provider, in milliseconds. */
  DISPLAY_FIELDS_PROVIDER_TIMEOUT: "DisplayFieldsProviderTimeout", // No I18N
  /** Keeps the homepage in the back stack when `Chat.start` or `Chat.startWithTrigger` opens a chat, so going back shows the homepage instead of closing the SDK. The default is `true`. */
  ENABLE_HOME_PAGE_BACK_STACK_FOR_CHAT_INITIATION: "EnableHomePageBackStackForChatInitiation", // No I18N
  /** How long the chat waits before it shows the "Connecting" banner, in milliseconds. Android only. */
  CONNECTION_UI_DELAY_DURATION: "ConnectionUIDelayDuration", // No I18N
  /** Stops the audio and video library from initializing. Android only. */
  STOP_AV_LIBRARY_INITIALIZATION: "StopAVLibraryInitialization", // No I18N
  /** How long feedback cards are kept before they are deleted, in milliseconds. It is meant for testing. Android only. */
  FEEDBACK_CARDS_DELETION_EXPIRY_DURATION: "FeedbackCardsDeletionExpiryDuration", // No I18N
  /** Whether visitors can reply to individual messages. Android only. */
  REPLY_ENABLED: "ReplyEnabled", // No I18N
  /** Whether the chats that the visitor starts inside the SDK go through the trigger flow. Android only. */
  ALLOW_TRIGGERS_INSIDE_SDK_CHAT_WIDGET: "AllowTriggersInsideSDKChatWidget", // No I18N
  /** Tracks the free storage space of the device. iOS only. */
  TRACK_STORAGE_SPACE: "TrackStorageSpace", // No I18N
  /** Tracks when the app was installed. iOS only. */
  TRACK_APP_INSTALLED_TIME: "TrackAppInstalledTime", // No I18N
  /** Tracks when the app was updated. iOS only. */
  TRACK_APP_UPDATED_TIME: "TrackAppUpdatedTime", // No I18N
  /** Shows the end session action in in-app notifications. iOS only. */
  SHOW_END_SESSION_IN_IN_APP_NOTIFICATION: "ShowEndSessionInInAppNotification" // No I18N
} as const;
export type ConfigurationKey = (typeof ConfigurationKey)[keyof typeof ConfigurationKey];

/**
 * The parts of the chat window that you can show or hide with {@link Chat.setVisibility}.
 * @enum {string}
 */
export const ChatComponent = {
  /** The operator's profile image shown alongside their messages in the chat window. */
  OPERATOR_IMAGE: "OPERATOR_IMAGE", // No I18N
  /** The rating prompt that lets the visitor rate the chat. */
  RATING: "RATING", // No I18N
  /** The feedback card that lets the visitor leave feedback after a chat. */
  FEEDBACK: "FEEDBACK", // No I18N
  /** The screenshot-capture option in the attachment menu. */
  SCREENSHOT: "SCREENSHOT", // No I18N
  /** The pre-chat form shown to collect visitor details before the chat starts. */
  PRE_CHAT_FORM: "PRE_CHAT_FORM", // No I18N
  /** The visitor-name field within the pre-chat form. */
  VISITOR_NAME: "VISITOR_NAME", // No I18N
  /** The option to email the chat transcript to the visitor. */
  EMAIL_TRANSCRIPT: "EMAIL_TRANSCRIPT", // No I18N
  /** The file-sharing option in the attachment menu. */
  FILE_SHARE: "FILE_SHARE", // No I18N
  /**
   * The combined media-capture option (camera capture + media library) in the attachment menu.
   * @deprecated Use `ChatComponent.TAKE_PHOTO`, `ChatComponent.RECORD_VIDEO`, or `ChatComponent.MEDIA_LIBRARY` instead.
   */
  MEDIA_CAPTURE: "MEDIA_CAPTURE", // No I18N
  /** The take-photo (camera) option in the attachment menu. */
  TAKE_PHOTO: "TAKE_PHOTO", // No I18N
  /** The record-video option in the attachment menu. */
  RECORD_VIDEO: "RECORD_VIDEO", // No I18N
  /** The photo/video library (gallery) option in the attachment menu. */
  MEDIA_LIBRARY: "MEDIA_LIBRARY", // No I18N
  /** The control that lets the visitor end the chat. */
  END: "END", // No I18N
  /** The end-chat control while the chat is waiting in the queue. */
  END_WHEN_IN_QUEUE: "END_WHEN_IN_QUEUE", // No I18N
  /** The end-chat control while a bot is handling the chat. */
  END_WHEN_BOT_CONNECTED: "END_WHEN_BOT_CONNECTED", // No I18N
  /** The end-chat control while an operator is attending the chat. */
  END_WHEN_OPERATOR_CONNECTED: "END_WHEN_OPERATOR_CONNECTED", // No I18N
  /** The control that lets the visitor reopen a closed chat. */
  REOPEN: "REOPEN", // No I18N
  /** The audio/voice call option in the chat window. */
  CALL: "CALL", // No I18N
  /** The file-sharing option while a bot is handling the chat. */
  FILE_SHARING_WHEN_BOT_CONNECTED: "FILE_SHARING_WHEN_BOT_CONNECTED", // No I18N
  /** The voice-note recording option while a bot is handling the chat. */
  VOICE_NOTE_WHEN_BOT_CONNECTED: "VOICE_NOTE_WHEN_BOT_CONNECTED" // No I18N
} as const;
export type ChatComponent = (typeof ChatComponent)[keyof typeof ChatComponent];
