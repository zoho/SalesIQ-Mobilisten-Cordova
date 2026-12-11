declare class SIQArticleMessageTheme {
    cardTitleColor: any;
    articleTitleColor: any;
    authorTextColor: any;
    backgroundColor: any;
}
declare class SIQArticleTheme {
    Toolbar: SIQFAQBottomBarTheme;
}
declare class SIQAttachmentSheetTheme {
    backgroundColor: any;
    overlayColor: any;
    tintColor: any;
    separatorColor: any;
}
declare class SIQAudioPlayerTheme {
    thumbColor: any;
    playButtonBackgroundColor: any;
    incomingTrackColor: any;
    outgoingTrackColor: any;
    incomingButtonIconColor: any;
    outgoingButtonIconColor: any;
    outgoingDurationTextColor: any;
    incomingDurationTextColor: any;
}
declare class SIQBannerColorTheme {
    backgroundColor: any;
    textColor: any;
}
declare class SIQBannerTheme {
    successTheme: SIQBannerColorTheme;
    infoTheme: SIQBannerColorTheme;
    failureTheme: SIQBannerColorTheme;
}
declare class SIQButtonTheme {
    selectedColor: any;
    normalColor: any;
}
declare class SIQChatFormTheme {
    backgroundColor: any;
    textFieldBackgroundColor: any;
    textFieldTextColor: any;
    textFieldTintColor: any;
    textFieldPlaceholderColor: any;
    textFieldTitleColor: any;
    textFieldRequiredIndicatorColor: any;
    errorColor: any;
    submitButtonBackgroundColor: any;
    submitButtonTextColor: any;
    campaignOptInTextColor: any;
    checkboxCheckedColor: any;
    checkboxUncheckedColor: any;
}
declare class SIQChatInputTheme {
    backgroundColor: any;
    audioRecordHintBackgroundColor: any;
    audioRecordHintTextColor: any;
    textFieldBorderColor: any;
    textFieldTintColor: any;
    textFieldBackgroundColor: any;
    textFieldPlaceholderColor: any;
    textFieldTextColor: any;
    attachmentButtonBackgroundColor: any;
    recordButtonBackgroundColor: any;
    recordSoundPulseBackgroundColor: any;
    sendButtonBackgroundColor: any;
    buttonDisabledBackgroundColor: any;
    recordTimerBackgroundColor: any;
    recordTimerTextColor: any;
    recordTimerIndicatorColor: any;
    recordSlideTextColor: any;
    recordSlideIconColor: any;
    recordCancelTextColor: any;
    moreIconColor: any;
    sendIconColor: any;
    recordIconColor: any;
    Reply: SIQReplyViewTheme;
    Edit: SIQReplyViewTheme;
}
declare class SIQChatScrollButtonTheme {
    iconColor: any;
    backgroundColor: any;
    UnreadBadge: SIQLauncherUnreadBadgeTheme;
}
declare class SIQChatWindowTheme {
    backgroundColor: any;
    Message: SIQMessageTheme;
    HandOffBanner: SIQHandOffBannerTheme;
    Banner: SIQBannerTheme;
    QueueBanner: SIQQueueBannerTheme;
    Input: SIQChatInputTheme;
    AttachmentsSheet: SIQAttachmentSheetTheme;
    ScrollButton: SIQChatScrollButtonTheme;
    EmailTranscript: SIQEmailTranscriptTheme;
    DebugLog: SIQLogViewTheme;
}
declare class SIQConversationListItemTheme {
    backgroundColor: any;
    timerTextColor: any;
    timerIconColor: any;
    titleTextColor: any;
    subtitleTextColor: any;
    timeTextColor: any;
    openBadgeBackgroundColor: any;
    openBadgeBorderColor: any;
    openBadgeTextColor: any;
    UnreadBadge: SIQLauncherUnreadBadgeTheme;
}
declare class SIQConversationTheme {
    backgroundColor: any;
    ListItem: SIQConversationListItemTheme;
}
declare class SIQEmailTranscriptTheme {
    textFieldTintColor: any;
}
declare class SIQEmptyViewTheme {
    backgroundColor: any;
    chatButtonBackgroundColor: any;
    chatButtonTitleColor: any;
    textColor: any;
}
declare class SIQFAQBottomBarTheme {
    backgroundColor: any;
    LikeButton: SIQButtonTheme;
    DislikeButton: SIQButtonTheme;
}
declare class SIQFAQListItemTheme {
    backgroundColor: any;
    titleTextColor: any;
    subtitleTextColor: any;
    subtitlePartitionColor: any;
    likePendingColor: any;
    likedColor: any;
    separatorColor: any;
}
declare class SIQFAQTheme {
    headerTextColor: any;
    ListItem: SIQFAQListItemTheme;
    Article: SIQArticleTheme;
}
declare class SIQFeedbackTheme {
    backgroundColor: any;
    primaryTextColor: any;
    secondaryTextColor: any;
    skipButtonTextColor: any;
    submitButtonTextColor: any;
    submitButtonBackgroundColor: any;
    feedbackTextFieldTintColor: any;
    feedbackPlaceholderTextColor: any;
}
declare class SIQFileMessageTheme {
    incomingTitleColor: any;
    incomingSubTitleColor: any;
    outgoingTitleColor: any;
    outgoingSubTitleColor: any;
    incomingFileViewBackgroundColor: any;
    outgoingFileViewBackgroundColor: any;
    incomingCommentBackgoundColor: any;
    outgoingCommentBackgoundColor: any;
    /** The background color of the comment in an incoming file message. */
    get incomingCommentBackgroundColor(): any;
    set incomingCommentBackgroundColor(color: any);
    /** The background color of the comment in an outgoing file message. */
    get outgoingCommentBackgroundColor(): any;
    set outgoingCommentBackgroundColor(color: any);
}
declare class SIQHandOffBannerTheme {
    backgroundColor: any;
    textColor: any;
    buttonTitleColor: any;
}
declare class SIQInAppNotificationTheme {
    titleColor: any;
    subtitleColor: any;
    backgroundColor: any;
    imageBackgroundColor: any;
    cornerRadius: any;
    imageCornerRadius: any;
}
declare class SIQInfoMessageTheme {
    textColor: any;
    lineColor: any;
}
declare class SIQInputCardTheme {
    titleColor: any;
    textFieldTextColor: any;
    textFieldBackgroundColor: any;
    textFieldPlaceholderColor: any;
    sendButtonBackgroundColor: any;
    sendButtonIconColor: any;
    separatorColor: any;
}
declare class SIQLauncherTheme {
    backgroundColor: any;
    iconColor: any;
    UnreadBadge: SIQLauncherUnreadBadgeTheme;
}
declare class SIQLauncherUnreadBadgeTheme {
    backgroundColor: any;
    textColor: any;
    borderColor: any;
    borderWidth: any;
}
declare class SIQLogViewTheme {
    backgroundColor: any;
    titleColor: any;
    textViewColor: any;
    textViewBackgroundColor: any;
    sendTitleColor: any;
    sendBackgroundColor: any;
    cancelTitleColor: any;
}
declare class SIQMessageCommonTheme {
    botTypingIndicatorStyle: any;
    messageSenderNameColor: any;
    outgoingBackgroundColor: any;
    outgoingTextColor: any;
    outgoingBorderColor: any;
    outgoingTimeTextColor: any;
    outgoingTimeIconColor: any;
    incomingBackgroundColor: any;
    incomingTextColor: any;
    incomingBorderColor: any;
    incomingTimeTextColor: any;
    incomingTimeIconColor: any;
    incomingTextTimeColor: any;
    outgoingTextTimeColor: any;
    messageStatusIconColor: any;
    incomingMessageEditedTagColor: any;
    outgoingMessageEditedTagColor: any;
    incomingMessageTimeStampColor: any;
    outgoingMessageTimeStampColor: any;
    incomingDeletedMessageColor: any;
    outgoingDeletedMessageColor: any;
    deletingMessageTitleColor: any;
    deliveryStatusIconColor: any;
    repliedMessageHighLightColor: any;
    incomingMessageReplyIconColor: any;
    outgoingMessageReplyIconColor: any;
    incomingProgressButton: SIQProgressButtonTheme;
    outgoingProgressButton: SIQProgressButtonTheme;
    outgoingRepliedMessage: SIQReplyViewTheme;
    incomingRepliedMessage: SIQReplyViewTheme;
    /** The highlight color of a replied message. */
    get repliedMessageHighlightColor(): any;
    set repliedMessageHighlightColor(color: any);
}
declare class SIQMessageTheme {
    Common: SIQMessageCommonTheme;
    Suggestion: SIQSuggestionTheme;
    SkipActionButton: SIQSkipActionButtonTheme;
    CommandActionButton: SIQSkipActionButtonTheme;
    AudioPlayer: SIQAudioPlayerTheme;
    Selection: SIQSelectionComponentTheme;
    InputCard: SIQInputCardTheme;
    Slider: SIQSliderCardTheme;
    InfoMessage: SIQInfoMessageTheme;
    Article: SIQArticleMessageTheme;
    File: SIQFileMessageTheme;
}
declare class SIQNavigationTheme {
    backgroundColor: any;
    titleColor: any;
    tintColor: any;
}
declare class SIQNoNetworkBannerTheme {
    backgroundColor: any;
    textColor: any;
    loaderColor: any;
}
declare class SIQOfflineBannerTheme {
    textColor: any;
    backgroundColor: any;
}
declare class SIQProgressButtonTheme {
    backgroundColor: any;
    tintColor: any;
}
declare class SIQQueueBannerTheme {
    backgroundColor: any;
    titleColor: any;
    subtitleColor: any;
    subtitleTimeColor: any;
    positionTextColor: any;
    positionSubtitleColor: any;
    positionContainerBackgroundColor: any;
}
declare class SIQReplyViewTheme {
    backgroundColor: any;
    titleColor: any;
    subtitleColor: any;
    verticalLine: any;
    messageTypeIconColor: any;
    closeButton: any;
}
declare class SIQSelectionComponentTheme {
    textColor: any;
    accessoryColor: any;
    backgroundColor: any;
    selectionBackgroundColor: any;
    buttonTextColor: any;
    buttonBackgroundColor: any;
    linkTextColor: any;
}
declare class SIQSkipActionButtonTheme {
    textColor: any;
    borderColor: any;
    backgroundColor: any;
    cornerRadius: any;
}
declare class SIQSliderCardTheme {
    thumbBorderColor: any;
    selectedTrackColor: any;
    selectedValueTextColor: any;
    unSelectedTrackColor: any;
    thumbBackgroundColor: any;
    minRangeTextColor: any;
    maxRangeTextColor: any;
}
declare class SIQSuggestionTheme {
    textColor: any;
    borderColor: any;
    backgroundColor: any;
    cornerRadius: any;
    displayStyle: any;
}
declare class SIQTabBarTheme {
    backgroundColor: any;
    activeTabColor: any;
    inactiveTabColor: any;
}
/**
 * Aggregates the appearance customization options for the iOS SalesIQ SDK. Set a global
 * {@link SIQTheme.themeColor} and fine-tune each screen through its dedicated sub-theme, then
 * apply it via the SDK's theme API.
 */
declare class SIQTheme {
    /** The global accent/theme color applied across the SDK UI. */
    themeColor: any;
    /** Appearance customization for the chat launcher (the floating launcher button and its unread badge). */
    Launcher: SIQLauncherTheme;
    /** Appearance customization for the tab bar (background and active/inactive tab colors). */
    TabBar: SIQTabBarTheme;
    /** Appearance customization for the navigation bar (background, title, and tint colors). */
    Navigation: SIQNavigationTheme;
    /** Appearance customization for the empty-state view (background, text, and start-chat button). */
    EmptyView: SIQEmptyViewTheme;
    /** Appearance customization for the offline banner shown when the brand is offline. */
    OfflineBanner: SIQOfflineBannerTheme;
    /** Appearance customization for the no-network / waiting-for-network banner. */
    NetworkWaitingBanner: SIQNoNetworkBannerTheme;
    /** Appearance customization for the conversations list (background and list items). */
    Conversation: SIQConversationTheme;
    /** Appearance customization for the FAQ / articles screens (header, list items, and article view). */
    FAQ: SIQFAQTheme;
    /** Appearance customization for the chat window (messages, banners, input, attachments, etc.). */
    Chat: SIQChatWindowTheme;
    /** Appearance customization for the pre-chat / offline form (fields, buttons, and checkboxes). */
    Form: SIQChatFormTheme;
    /** Appearance customization for the feedback screen (text, skip/submit buttons, and input field). */
    Feedback: SIQFeedbackTheme;
    /** Appearance customization for the in-app notification banner (title, subtitle, background, and corners). */
    InAppNotification: SIQInAppNotificationTheme;
}
export = SIQTheme;
