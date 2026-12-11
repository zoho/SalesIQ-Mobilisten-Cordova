// ─── Screen descriptors for present(screen, showHomepage) ──────────────────
// Mirrors @react-native-zohosalesiq/mobilisten's Screen.ts factories.

/**
 * Session kind for a conversation screen descriptor.
 * @enum {string}
 */
export const SIQSessionType = {
  /** A chat session. */
  CHAT: "chat", // No I18N
  /** A call session. */
  CALL: "call" // No I18N
} as const;
export type SIQSessionType =
  (typeof SIQSessionType)[keyof typeof SIQSessionType];

/**
 * Conversation kind used when building a conversation list filter.
 * @enum {string}
 */
export const SIQConversationType = {
  /** Show chat conversations only. */
  CHAT: "chat", // No I18N
  /** Show call conversations only. */
  CALL: "call", // No I18N
  /** Show both chat and call conversations. */
  ALL: "all", // No I18N
  /** Show no existing conversations. */
  NONE: "none" // No I18N
} as const;
export type SIQConversationType =
  (typeof SIQConversationType)[keyof typeof SIQConversationType];

/**
 * Status filter used when building a conversation list.
 * @enum {string}
 */
export const SIQConversationFilter = {
  /** Only ongoing (open) conversations. */
  ONGOING: "ongoing", // No I18N
  /** Only ended (closed) conversations. */
  ENDED: "ended", // No I18N
  /** All conversations regardless of status. */
  ALL: "all" // No I18N
} as const;
export type SIQConversationFilter =
  (typeof SIQConversationFilter)[keyof typeof SIQConversationFilter];

/**
 * How a session should be resumed or (re)started for a conversation screen.
 * @enum {string}
 */
export const SIQSessionBehaviorType = {
  /** Do not start a new session automatically — resume the existing one if any. */
  NONE: "none", // No I18N
  /** Always start a brand-new session. */
  ALWAYS_NEW: "alwaysNew", // No I18N
  /** Continue an existing session if available, otherwise start a new one. */
  CONTINUE_OR_NEW: "continueOrNew" // No I18N
} as const;
export type SIQSessionBehaviorType =
  (typeof SIQSessionBehaviorType)[keyof typeof SIQSessionBehaviorType];

/** A chat-only conversation list, built with {@link SIQConversationList.chat}. */
export interface SIQConversationListChat {
  /** Always `chat`. */
  type: "chat";
  /** Which chats the list shows. */
  filter: SIQConversationFilter;
}

/** A call-only conversation list, built with {@link SIQConversationList.call}. */
export interface SIQConversationListCall {
  /** Always `call`. */
  type: "call";
  /** Which calls the list shows. */
  filter: SIQConversationFilter;
}

/** A list of both chats and calls, built with {@link SIQConversationList.all}. */
export interface SIQConversationListAll {
  /** Always `all`. */
  type: "all";
  /** Which conversations the list shows. */
  filter: SIQConversationFilter;
}

/** No conversation list, built with {@link SIQConversationList.none}. It has no filter. */
export interface SIQConversationListNone {
  /** Always `none`. */
  type: "none";
}

/**
 * A conversation list, built with {@link SIQConversationList}. It matches the native
 * `PresentOptions.ConversationList` sealed class on Android: `chat`, `call`, and `all` carry a
 * filter, and `none` carries nothing.
 */
export type SIQConversationListValue =
  | SIQConversationListChat
  | SIQConversationListCall
  | SIQConversationListAll
  | SIQConversationListNone;

/** Resumes the existing session, if there is one, and starts none. Built with {@link SIQSessionBehavior.none}. */
export interface SIQSessionBehaviorNone {
  /** Always `none`. */
  type: "none";
}

/** Always starts a new session of the given type. Built with {@link SIQSessionBehavior.alwaysNew}. */
export interface SIQSessionBehaviorAlwaysNew {
  /** Always `alwaysNew`. */
  type: "alwaysNew";
  /** The type of session to start. */
  sessionType: SIQSessionType;
}

/** Continues the existing session of the given type, or starts a new one. Built with {@link SIQSessionBehavior.continueOrNew}. */
export interface SIQSessionBehaviorContinueOrNew {
  /** Always `continueOrNew`. */
  type: "continueOrNew";
  /** The type of session to continue or start. */
  sessionType: SIQSessionType;
}

/**
 * A session behavior, built with {@link SIQSessionBehavior}. It matches the native
 * `PresentOptions.Screen.Conversation.SessionBehavior` sealed class on Android: `alwaysNew` and
 * `continueOrNew` carry a session type, and `none` carries nothing.
 */
export type SIQSessionBehaviorValue =
  | SIQSessionBehaviorNone
  | SIQSessionBehaviorAlwaysNew
  | SIQSessionBehaviorContinueOrNew;

/** A conversation screen, built with {@link SIQConversationScreen}. */
export interface SIQConversationScreenValue {
  /** Always `"conversation"`. */
  screenType: "conversation";
  /** The ID of the chat or call to open directly. It is left out when the screen opens a list. */
  id?: string;
  /** The type of conversation list to show when the visitor goes back. */
  list: SIQConversationListValue;
  /** The kind of session to open: a chat or a call. It is left out when the session behavior is `none`. */
  sessionType?: SIQSessionType;
  /** Whether to create a new session or continue an existing one. It is `none` when the screen opens a particular item. */
  sessionBehavior: SIQSessionBehaviorValue;
}

/** A Knowledge Base screen, built with {@link SIQKnowledgeBaseScreen}. */
export interface SIQKnowledgeBaseScreenValue {
  /** Always `"knowledgeBase"`. */
  screenType: "knowledgeBase";
  /** The type of resource to show: `"articles"`, `"faqs"`, or `"both"`. */
  resourceType: "articles" | "faqs" | "both";
  /** The ID of a resource to open directly. It is left out when the screen opens the list. */
  id?: string;
}

/** A screen that {@link present} opens. */
export type SIQScreen = SIQConversationScreenValue | SIQKnowledgeBaseScreenValue;

/**
 * Factories for a conversation list, passed to {@link SIQConversationScreen.withList} and
 * {@link SIQConversationScreen.withId}. The defaults are the same as on Android.
 */
export const SIQConversationList = {
  /**
   * A chat-only conversation list.
   * @param {string} [filter] One of {@link SIQConversationFilter}. The default is ONGOING.
   * @returns {SIQConversationListChat}
   */
  chat: function (filter?: SIQConversationFilter): SIQConversationListChat {
    return {
      type: SIQConversationType.CHAT,
      filter: filter || SIQConversationFilter.ONGOING
    };
  },
  /**
   * A call-only conversation list.
   * @param {string} [filter] One of {@link SIQConversationFilter}. The default is ONGOING.
   * @returns {SIQConversationListCall}
   */
  call: function (filter?: SIQConversationFilter): SIQConversationListCall {
    return {
      type: SIQConversationType.CALL,
      filter: filter || SIQConversationFilter.ONGOING
    };
  },
  /**
   * A combined chat-and-call conversation list.
   * @param {string} [filter] One of {@link SIQConversationFilter}. The default is ALL.
   * @returns {SIQConversationListAll}
   */
  all: function (filter?: SIQConversationFilter): SIQConversationListAll {
    return {
      type: SIQConversationType.ALL,
      filter: filter || SIQConversationFilter.ALL
    };
  },
  /**
   * No conversation list. It takes no filter.
   * @returns {SIQConversationListNone}
   */
  none: function (): SIQConversationListNone {
    return { type: SIQConversationType.NONE };
  }
};

/**
 * Factories for a session behavior, passed to {@link SIQConversationScreen.withList}.
 */
export const SIQSessionBehavior = {
  /** Resumes the existing session, if there is one, and starts none. */
  none: {
    type: SIQSessionBehaviorType.NONE
  } as SIQSessionBehaviorNone,
  /**
   * Always start a brand-new session of the given type.
   * @param {string} sessionType One of {@link SIQSessionType}.
   * @returns {SIQSessionBehaviorAlwaysNew}
   */
  alwaysNew: function (sessionType: SIQSessionType): SIQSessionBehaviorAlwaysNew {
    return {
      type: SIQSessionBehaviorType.ALWAYS_NEW,
      sessionType: sessionType
    };
  },
  /**
   * Continue an existing session of the given type or start a new one.
   * @param {string} sessionType One of {@link SIQSessionType}.
   * @returns {SIQSessionBehaviorContinueOrNew}
   */
  continueOrNew: function (sessionType: SIQSessionType): SIQSessionBehaviorContinueOrNew {
    return {
      type: SIQSessionBehaviorType.CONTINUE_OR_NEW,
      sessionType: sessionType
    };
  }
};

/**
 * Factory for a conversation screen descriptor, for use with present(screen, showHomepage). The two
 * factories are the two constructors of the native `PresentOptions.Screen.Conversation` on Android.
 */
export const SIQConversationScreen = {
  /**
   * Open an existing conversation by its ID.
   * @param {string} id The conversation ID to open.
   * @param {string} sessionType One of {@link SIQSessionType}.
   * @param {Object} [list] A conversation list built with {@link SIQConversationList}. The default is
   *        {@link SIQConversationList.none}, the same as on Android.
   * @returns {Object} A screen descriptor for {@link present}.
   */
  withId: function (
    id: string,
    sessionType: SIQSessionType,
    list?: SIQConversationListValue
  ): SIQConversationScreenValue {
    return {
      screenType: "conversation", // No I18N
      id: id,
      list: list || SIQConversationList.none(),
      sessionType: sessionType,
      sessionBehavior: SIQSessionBehavior.none
    };
  },
  /**
   * Start or resume a conversation from a conversation list.
   * @param {Object} list A conversation list built with {@link SIQConversationList}.
   * @param {Object} [sessionBehavior] A behavior built with {@link SIQSessionBehavior}
   *        (defaults to none).
   * @returns {Object} A screen descriptor for {@link present}.
   */
  withList: function (
    list: SIQConversationListValue,
    sessionBehavior?: SIQSessionBehaviorValue
  ): SIQConversationScreenValue {
    const behavior = sessionBehavior || SIQSessionBehavior.none;
    const screen: SIQConversationScreenValue = {
      screenType: "conversation", // No I18N
      list: list,
      sessionBehavior: behavior
    };
    // As on Android, the screen's session type is the behavior's type, and none has no type.
    if (behavior.type !== SIQSessionBehaviorType.NONE) {
      screen.sessionType = behavior.sessionType;
    }
    return screen;
  }
};

/**
 * Factory for a knowledge-base screen descriptor, for use with present(screen, showHomepage).
 */
export const SIQKnowledgeBaseScreen = {
  /**
   * A knowledge-base articles screen, optionally opened at a specific article.
   * @param {string} [id] An article ID to open directly (omit for the articles list).
   * @returns {Object} A screen descriptor for {@link present}.
   */
  articles: function (id?: string): SIQKnowledgeBaseScreenValue {
    return { screenType: "knowledgeBase", resourceType: "articles", id: id }; // No I18N
  },
  /**
   * A knowledge-base FAQs screen, optionally opened at a specific FAQ.
   * @param {string} [id] An FAQ ID to open directly (omit for the FAQs list).
   * @returns {Object} A screen descriptor for {@link present}.
   */
  faqs: function (id?: string): SIQKnowledgeBaseScreenValue {
    return { screenType: "knowledgeBase", resourceType: "faqs", id: id }; // No I18N
  },
  /**
   * The combined articles and FAQs knowledge base. Android only for now: on iOS, present() rejects
   * this screen with -1006, because the iOS SDK opens one resource type at a time. The iOS SDK team
   * is adding the combined screen.
   * @param {string} [id] A resource ID to open directly.
   * @returns {Object} A screen descriptor for {@link present}.
   */
  both: function (id?: string): SIQKnowledgeBaseScreenValue {
    return { screenType: "knowledgeBase", resourceType: "both", id: id }; // No I18N
  }
};
