class SIQArticleMessageTheme {
  cardTitleColor: any = null;
  articleTitleColor: any = null;
  authorTextColor: any = null;
  backgroundColor: any = null;
}

class SIQArticleTheme {
  Toolbar = new SIQFAQBottomBarTheme();
}

class SIQAttachmentSheetTheme {
  backgroundColor: any = null;
  overlayColor: any = null;
  tintColor: any = null;
  separatorColor: any = null;
}

class SIQAudioPlayerTheme {
  thumbColor: any = null;
  playButtonBackgroundColor: any = null;
  incomingTrackColor: any = null;
  outgoingTrackColor: any = null;
  incomingButtonIconColor: any = null;
  outgoingButtonIconColor: any = null;
  outgoingDurationTextColor: any = null;
  incomingDurationTextColor: any = null;
}

class SIQBannerColorTheme {
  backgroundColor: any = null;
  textColor: any = null;
}

class SIQBannerTheme {
  successTheme = new SIQBannerColorTheme();
  infoTheme = new SIQBannerColorTheme();
  failureTheme = new SIQBannerColorTheme();
}

class SIQButtonTheme {
  selectedColor: any = null;
  normalColor: any = null;
}

class SIQChatFormTheme {
  backgroundColor: any = null;
  textFieldBackgroundColor: any = null;
  textFieldTextColor: any = null;
  textFieldTintColor: any = null;
  textFieldPlaceholderColor: any = null;
  textFieldTitleColor: any = null;
  textFieldRequiredIndicatorColor: any = null;
  errorColor: any = null;
  submitButtonBackgroundColor: any = null;
  submitButtonTextColor: any = null;
  campaignOptInTextColor: any = null;
  checkboxCheckedColor: any = null;
  checkboxUncheckedColor: any = null;
}

class SIQChatInputTheme {
  backgroundColor: any = null;
  audioRecordHintBackgroundColor: any = null;
  audioRecordHintTextColor: any = null;
  textFieldBorderColor: any = null;
  textFieldTintColor: any = null;
  textFieldBackgroundColor: any = null;
  textFieldPlaceholderColor: any = null;
  textFieldTextColor: any = null;
  attachmentButtonBackgroundColor: any = null;
  recordButtonBackgroundColor: any = null;
  recordSoundPulseBackgroundColor: any = null;
  sendButtonBackgroundColor: any = null;
  buttonDisabledBackgroundColor: any = null;
  recordTimerBackgroundColor: any = null;
  recordTimerTextColor: any = null;
  recordTimerIndicatorColor: any = null;
  recordSlideTextColor: any = null;
  recordSlideIconColor: any = null;
  recordCancelTextColor: any = null;
  moreIconColor: any = null;
  sendIconColor: any = null;
  recordIconColor: any = null;
  Reply = new SIQReplyViewTheme();
  Edit = new SIQReplyViewTheme();
}

class SIQChatScrollButtonTheme {
  iconColor: any = null;
  backgroundColor: any = null;
  UnreadBadge = new SIQLauncherUnreadBadgeTheme();
}

class SIQChatWindowTheme {
  backgroundColor: any = null;
  Message = new SIQMessageTheme();
  HandOffBanner = new SIQHandOffBannerTheme();
  Banner = new SIQBannerTheme();
  QueueBanner = new SIQQueueBannerTheme();
  Input = new SIQChatInputTheme();
  AttachmentsSheet = new SIQAttachmentSheetTheme();
  ScrollButton = new SIQChatScrollButtonTheme();
  EmailTranscript = new SIQEmailTranscriptTheme();
  DebugLog = new SIQLogViewTheme();
}

class SIQConversationListItemTheme {
  backgroundColor: any = null;
  timerTextColor: any = null;
  timerIconColor: any = null;
  titleTextColor: any = null;
  subtitleTextColor: any = null;
  timeTextColor: any = null;
  openBadgeBackgroundColor: any = null;
  openBadgeBorderColor: any = null;
  openBadgeTextColor: any = null;
  UnreadBadge = new SIQLauncherUnreadBadgeTheme();
}

class SIQConversationTheme {
  backgroundColor: any = null;
  ListItem = new SIQConversationListItemTheme();
}

class SIQEmailTranscriptTheme {
  textFieldTintColor: any = null;
}

class SIQEmptyViewTheme {
  backgroundColor: any = null;
  chatButtonBackgroundColor: any = null;
  chatButtonTitleColor: any = null;
  textColor: any = null;
}

class SIQFAQBottomBarTheme {
  backgroundColor: any = null;
  LikeButton = new SIQButtonTheme();
  DislikeButton = new SIQButtonTheme();
}

class SIQFAQListItemTheme {
  backgroundColor: any = null;
  titleTextColor: any = null;
  subtitleTextColor: any = null;
  subtitlePartitionColor: any = null;
  likePendingColor: any = null;
  likedColor: any = null;
  separatorColor: any = null;
}

class SIQFAQTheme {
  headerTextColor: any = null;
  ListItem = new SIQFAQListItemTheme();
  Article = new SIQArticleTheme();
}

class SIQFeedbackTheme {
  backgroundColor: any = null;
  primaryTextColor: any = null;
  secondaryTextColor: any = null;
  skipButtonTextColor: any = null;
  submitButtonTextColor: any = null;
  submitButtonBackgroundColor: any = null;
  feedbackTextFieldTintColor: any = null;
  feedbackPlaceholderTextColor: any = null;
}

class SIQFileMessageTheme {
  incomingTitleColor: any = null;
  incomingSubTitleColor: any = null;
  outgoingTitleColor: any = null;
  outgoingSubTitleColor: any = null;
  incomingFileViewBackgroundColor: any = null;
  outgoingFileViewBackgroundColor: any = null;
  // The keys that the bundled iOS SDK (11.1.0) reads, so they are the ones sent to it.
  incomingCommentBackgoundColor: any = null;
  outgoingCommentBackgoundColor: any = null;

  /** The background color of the comment in an incoming file message. */
  get incomingCommentBackgroundColor(): any {
    return this.incomingCommentBackgoundColor;
  }
  set incomingCommentBackgroundColor(color: any) {
    this.incomingCommentBackgoundColor = color;
  }

  /** The background color of the comment in an outgoing file message. */
  get outgoingCommentBackgroundColor(): any {
    return this.outgoingCommentBackgoundColor;
  }
  set outgoingCommentBackgroundColor(color: any) {
    this.outgoingCommentBackgoundColor = color;
  }
}

class SIQHandOffBannerTheme {
  backgroundColor: any = null;
  textColor: any = null;
  buttonTitleColor: any = null;
}

class SIQInAppNotificationTheme {
  titleColor: any = null;
  subtitleColor: any = null;
  backgroundColor: any = null;
  imageBackgroundColor: any = null;
  cornerRadius: any = null; // Int
  imageCornerRadius: any = null; // Int
}

class SIQInfoMessageTheme {
  textColor: any = null;
  lineColor: any = null;
}

class SIQInputCardTheme {
  titleColor: any = null;
  textFieldTextColor: any = null;
  textFieldBackgroundColor: any = null;
  textFieldPlaceholderColor: any = null;
  sendButtonBackgroundColor: any = null;
  sendButtonIconColor: any = null;
  separatorColor: any = null;
}

class SIQLauncherTheme {
  backgroundColor: any = null;
  iconColor: any = null;
  UnreadBadge = new SIQLauncherUnreadBadgeTheme();
}

class SIQLauncherUnreadBadgeTheme {
  backgroundColor: any = null;
  textColor: any = null;
  borderColor: any = null;
  borderWidth: any = null;
}

class SIQLogViewTheme {
  backgroundColor: any = null;
  titleColor: any = null;
  textViewColor: any = null;
  textViewBackgroundColor: any = null;
  sendTitleColor: any = null;
  sendBackgroundColor: any = null;
  cancelTitleColor: any = null;
}

class SIQMessageCommonTheme {
  botTypingIndicatorStyle: any = null;
  messageSenderNameColor: any = null;
  outgoingBackgroundColor: any = null;
  outgoingTextColor: any = null;
  outgoingBorderColor: any = null;
  outgoingTimeTextColor: any = null;
  outgoingTimeIconColor: any = null;
  incomingBackgroundColor: any = null;
  incomingTextColor: any = null;
  incomingBorderColor: any = null;
  incomingTimeTextColor: any = null;
  incomingTimeIconColor: any = null;
  incomingTextTimeColor: any = null;
  outgoingTextTimeColor: any = null;
  messageStatusIconColor: any = null;
  incomingMessageEditedTagColor: any = null;
  outgoingMessageEditedTagColor: any = null;
  incomingMessageTimeStampColor: any = null;
  outgoingMessageTimeStampColor: any = null;
  incomingDeletedMessageColor: any = null;
  outgoingDeletedMessageColor: any = null;
  deletingMessageTitleColor: any = null;
  deliveryStatusIconColor: any = null;
  // The key that the bundled iOS SDK (11.1.0) reads, so it is the one sent to it.
  repliedMessageHighLightColor: any = null;
  incomingMessageReplyIconColor: any = null;
  outgoingMessageReplyIconColor: any = null;
  incomingProgressButton = new SIQProgressButtonTheme();
  outgoingProgressButton = new SIQProgressButtonTheme();
  outgoingRepliedMessage = new SIQReplyViewTheme();
  incomingRepliedMessage = new SIQReplyViewTheme();

  /** The highlight color of a replied message. */
  get repliedMessageHighlightColor(): any {
    return this.repliedMessageHighLightColor;
  }
  set repliedMessageHighlightColor(color: any) {
    this.repliedMessageHighLightColor = color;
  }
}

class SIQMessageTheme {
  Common = new SIQMessageCommonTheme();
  Suggestion = new SIQSuggestionTheme();
  SkipActionButton = new SIQSkipActionButtonTheme();
  CommandActionButton = new SIQSkipActionButtonTheme();
  AudioPlayer = new SIQAudioPlayerTheme();
  Selection = new SIQSelectionComponentTheme();
  InputCard = new SIQInputCardTheme();
  Slider = new SIQSliderCardTheme();
  InfoMessage = new SIQInfoMessageTheme();
  Article = new SIQArticleMessageTheme();
  File = new SIQFileMessageTheme();
}

class SIQNavigationTheme {
  backgroundColor: any = null;
  titleColor: any = null;
  tintColor: any = null;
}

class SIQNoNetworkBannerTheme {
  backgroundColor: any = null;
  textColor: any = null;
  loaderColor: any = null;
}

class SIQOfflineBannerTheme {
  textColor: any = null;
  backgroundColor: any = null;
}

class SIQProgressButtonTheme {
  backgroundColor: any = null;
  tintColor: any = null;
}

class SIQQueueBannerTheme {
  backgroundColor: any = null;
  titleColor: any = null;
  subtitleColor: any = null;
  subtitleTimeColor: any = null;
  positionTextColor: any = null;
  positionSubtitleColor: any = null;
  positionContainerBackgroundColor: any = null;
}

class SIQReplyViewTheme {
  backgroundColor: any = null;
  titleColor: any = null;
  subtitleColor: any = null;
  verticalLine: any = null;
  messageTypeIconColor: any = null;
  closeButton: any = null;
}

class SIQSelectionComponentTheme {
  textColor: any = null;
  accessoryColor: any = null;
  backgroundColor: any = null;
  selectionBackgroundColor: any = null;
  buttonTextColor: any = null;
  buttonBackgroundColor: any = null;
  linkTextColor: any = null;
}

class SIQSkipActionButtonTheme {
  textColor: any = null;
  borderColor: any = null;
  backgroundColor: any = null;
  cornerRadius: any = null;
}

class SIQSliderCardTheme {
  thumbBorderColor: any = null;
  selectedTrackColor: any = null;
  selectedValueTextColor: any = null;
  unSelectedTrackColor: any = null;
  thumbBackgroundColor: any = null;
  minRangeTextColor: any = null;
  maxRangeTextColor: any = null;
}

class SIQSuggestionTheme {
  textColor: any = null;
  borderColor: any = null;
  backgroundColor: any = null;
  cornerRadius: any = null;
  displayStyle: any = null;
}

class SIQTabBarTheme {
  backgroundColor: any = null;
  activeTabColor: any = null;
  inactiveTabColor: any = null;
}

/**
 * Aggregates the appearance customization options for the iOS SalesIQ SDK. Set a global
 * {@link SIQTheme.themeColor} and fine-tune each screen through its dedicated sub-theme, then
 * apply it via the SDK's theme API.
 */
class SIQTheme {
  /** The global accent/theme color applied across the SDK UI. */
  themeColor: any = null;
  /** Appearance customization for the chat launcher (the floating launcher button and its unread badge). */
  Launcher = new SIQLauncherTheme();
  /** Appearance customization for the tab bar (background and active/inactive tab colors). */
  TabBar = new SIQTabBarTheme();
  /** Appearance customization for the navigation bar (background, title, and tint colors). */
  Navigation = new SIQNavigationTheme();
  /** Appearance customization for the empty-state view (background, text, and start-chat button). */
  EmptyView = new SIQEmptyViewTheme();
  /** Appearance customization for the offline banner shown when the brand is offline. */
  OfflineBanner = new SIQOfflineBannerTheme();
  /** Appearance customization for the no-network / waiting-for-network banner. */
  NetworkWaitingBanner = new SIQNoNetworkBannerTheme();
  /** Appearance customization for the conversations list (background and list items). */
  Conversation = new SIQConversationTheme();
  /** Appearance customization for the FAQ / articles screens (header, list items, and article view). */
  FAQ = new SIQFAQTheme();
  /** Appearance customization for the chat window (messages, banners, input, attachments, etc.). */
  Chat = new SIQChatWindowTheme();
  /** Appearance customization for the pre-chat / offline form (fields, buttons, and checkboxes). */
  Form = new SIQChatFormTheme();
  /** Appearance customization for the feedback screen (text, skip/submit buttons, and input field). */
  Feedback = new SIQFeedbackTheme();
  /** Appearance customization for the in-app notification banner (title, subtitle, background, and corners). */
  InAppNotification = new SIQInAppNotificationTheme();
}

export = SIQTheme;
