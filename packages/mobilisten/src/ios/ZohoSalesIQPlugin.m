/********* ZohoSalesIQPlugin.m Cordova Plugin Implementation *******/

#import <Cordova/CDV.h>
#import <Mobilisten/Mobilisten.h>
#import <MobilistenCore/MobilistenCore.h>

@interface ZohoSalesIQPlugin : CDVPlugin <ZohoSalesIQDelegate, ZohoSalesIQChatDelegate, ZohoSalesIQKnowledgeBaseDelegate, ZohoSalesIQConversationDelegate, ZohoSalesIQTriggerDelegate> {
    // Member variables go here.
}

@end

// The shared Swift helpers in the core plugin's ZohoSalesIQCorePlugin.swift. The class is found at
// runtime by its fixed Objective-C name, because the app's generated Swift header has an
// app-specific name.
@protocol ZohoSalesIQCoreBridging
+ (NSDictionary<NSString *, id> *)dictionaryFromVisitorChat:(SIQVisitorChat * _Nullable)chat;
+ (BOOL)refreshDataWithType:(NSString *)type conversationId:(NSString *)conversationId completion:(void (^)(NSNumber * _Nullable code, NSString * _Nullable message))completion;
+ (ZSIQScreen * _Nullable)knowledgeBaseScreenWithType:(NSString *)type id:(NSString * _Nullable)resourceId;
@end

// Plugin-created error codes. They are negative, so they never clash with the codes of the native
// SDK, and each failure has its own code. Keep them in sync with the Android plugin
// (ZohoSalesIQPlugin.java) and the Error codes table in docs-site/docs/troubleshooting.md.
static const NSInteger ERROR_APP_KEY_EMPTY = -1001;
static const NSInteger ERROR_INVALID_RESOURCE_TYPE = -1005;
static const NSInteger ERROR_UNKNOWN_SCREEN = -1006;
static const NSInteger ERROR_INVALID_ARGUMENTS = -1011;
static const NSInteger ERROR_VISITOR_REGISTRATION_FAILED = -1016;
static const NSInteger ERROR_VISITOR_UNREGISTRATION_FAILED = -1017;
static const NSInteger ERROR_PUSH_TOKEN_EMPTY = -1018;
static const NSInteger ERROR_NOT_SALESIQ_NOTIFICATION = -1020;
static const NSInteger ERROR_LOG_WRITE_FAILED = -1022;
static const NSInteger ERROR_INVALID_FILTER = -1024;
static NSString *INVALID_FILTER_TYPE = @"invalid filter type"; // No I18N
static const NSInteger ERROR_REFRESH_DATA_TYPE_MISSING = -1200;
static const NSInteger ERROR_REFRESH_DATA_ID_MISSING = -1201;
static const NSInteger ERROR_REFRESH_DATA_TYPE_UNSUPPORTED = -1202;
static const NSInteger ERROR_REFRESH_DATA_HELPER_MISSING = -1204;
// How long an unanswered conversation-fields request stays in the pending maps, in seconds.
static const NSTimeInterval PENDING_FIELDS_REQUEST_LIFETIME = 120;

@implementation ZohoSalesIQPlugin

//MARK:- CHAT ACTIONS STORE
static NSMutableDictionary<NSString *, SIQActionHandler *> *actionDictionary;

static NSString *OPERATORS_OFFLINE = @"OPERATORS_OFFLINE";
static NSString *OPERATORS_ONLINE = @"OPERATORS_ONLINE";
static NSString *CHATVIEW_CLOSED = @"CHATVIEW_CLOSED";
static NSString *CHATVIEW_OPENED = @"CHATVIEW_OPENED";
static NSString *HOMEVIEW_CLOSED = @"HOMEVIEW_CLOSED";
static NSString *HOMEVIEW_OPENED = @"HOMEVIEW_OPENED";
static NSString *SUPPORT_OPENED = @"SUPPORT_OPENED";
static NSString *SUPPORT_CLOSED = @"SUPPORT_CLOSED";

static NSString *CHAT_ATTENDED = @"CHAT_ATTENDED";
static NSString *CHAT_CLOSED = @"CHAT_CLOSED";
static NSString *FEEDBACK_RECEIVED = @"FEEDBACK_RECEIVED";
static NSString *CHAT_MISSED = @"CHAT_MISSED";
static NSString *CHAT_OPENED = @"CHAT_OPENED";
static NSString *CHAT_QUEUE_POSITION_CHANGED = @"CHAT_QUEUE_POSITION_CHANGED";
static NSString *RATING_RECEIVED = @"RATING_RECEIVED";
static NSString *CHAT_REOPENED = @"CHAT_REOPENED";
static NSString *CHAT_EXPIRED = @"CHAT_EXPIRED";
static NSString *RE_REGISTER_PUSH = @"RE_REGISTER_PUSH";
static NSString *PERFORM_CHATACTION = @"PERFORM_CHATACTION";
static NSString *CUSTOMTRIGGER = @"CUSTOMTRIGGER";
static NSString *BOT_TRIGGER = @"BOT_TRIGGER";

static NSString *NOTIFICATION_BADGE_COUNT_CHANGED = @"NOTIFICATION_BADGE_COUNT_CHANGED";
static NSString *VISITOR_IPBLOCKED = @"VISITOR_IPBLOCKED";

//MARK:- CHAT TYPES
static NSString *TYPE_OPEN = @"OPEN";
static NSString *TYPE_TRIGGERED = @"TRIGGERED";
static NSString *TYPE_PROACTIVE = @"PROACTIVE";
static NSString *TYPE_WAITING = @"WAITING";
static NSString *TYPE_CONNECTED = @"CONNECTED";
static NSString *TYPE_MISSED = @"MISSED";
static NSString *TYPE_CLOSED = @"CLOSED";
static NSString *TYPE_ENDED = @"ENDED";

static NSString *serviceName = @"ZohoSalesIQ";

static NSString *INFO_LOG = @"INFO";
static NSString *WARNING_LOG = @"WARNING";
static NSString *ERROR_LOG = @"ERROR";
static NSString *CONVERSATIONS = @"TAB_CONVERSATIONS";
static NSString *FAQ = @"TAB_FAQ";
static NSString *KNOWLEDGEBASE = @"TAB_KNOWLEDGE_BASE";
static NSString *HANDLE_URL = @"HANDLE_URL";
static NSString *EVENT_OPEN_URL = @"EVENT_OPEN_URL";
static NSString *EVENT_COMPLETE_CHAT_ACTION = @"EVENT_COMPLETE_CHAT_ACTION";
static NSString *RESOURCE_ARTICLES = @"RESOURCE_ARTICLES";
static NSString *RESOURCE_FAQS = @"RESOURCE_FAQS";

static NSString *RESOURCE_OPENED = @"RESOURCE_OPENED";
static NSString *RESOURCE_CLOSED = @"RESOURCE_CLOSED";
static NSString *RESOURCE_LIKED = @"RESOURCE_LIKED";
static NSString *RESOURCE_DISLIKED = @"RESOURCE_DISLIKED";

static NSString *LAUNCHER_VISIBILITY_MODE_ALWAYS = @"LAUNCHER_VISIBILITY_MODE_ALWAYS";
static NSString *LAUNCHER_VISIBILITY_MODE_NEVER = @"LAUNCHER_VISIBILITY_MODE_NEVER";
static NSString *LAUNCHER_VISIBILITY_MODE_WHEN_ACTIVE_CHAT = @"LAUNCHER_VISIBILITY_MODE_WHEN_ACTIVE_CHAT";

static NSString *HANDLE_CUSTOM_LAUNCHER_VISIBILITY = @"HANDLE_CUSTOM_LAUNCHER_VISIBILITY";

static NSString *ACTION_SOURCE_APP = @"ACTION_SOURCE_APP";
static NSString *ACTION_SOURCE_SDK = @"ACTION_SOURCE_SDK";
static NSString *NOTIFICATION_CLICKED = @"NOTIFICATION_CLICKED";
static NSString *PAYLOAD_CHAT = @"chat";
static NSString *PAYLOAD_END_CHAT = @"endChatDetails";
static NSString *PAYLOAD_VISITOR_HISTORY = @"visitorHistory";


static bool handleURI = YES;

//MARK:- CONVERSATION DATA PROVIDER
// Conversation data-provider round-trip events (native -> JS request, JS -> native response).
static NSString *CONVERSATION_SECRET_FIELDS_REQUEST = @"conversationSecretFieldsRequest";
static NSString *CONVERSATION_SECRET_FIELDS_RESPONSE = @"conversationSecretFieldsResponse";
static NSString *CONVERSATION_DISPLAY_FIELDS_REQUEST = @"conversationDisplayFieldsRequest";
static NSString *CONVERSATION_DISPLAY_FIELDS_RESPONSE = @"conversationDisplayFieldsResponse";

// requestId -> the SDK's pending completion block, kept until JS replies with the fields.
static NSMutableDictionary<NSString *, void (^)(NSDictionary<NSString *, id> * _Nonnull)> *pendingSecretFieldsCompletions;
static NSMutableDictionary<NSString *, void (^)(NSDictionary<NSString *, id> * _Nonnull)> *pendingDisplayFieldsCompletions;
static BOOL isSecretFieldsEnabled = NO;
static BOOL isDisplayFieldsEnabled = NO;

//MARK:- TRIGGER DATA PROVIDER
// Trigger data-provider round-trip events (native -> JS request, JS -> native response).
static NSString *TRIGGER_DISPLAY_FIELDS_REQUEST = @"triggerDisplayFieldsRequest";
static NSString *TRIGGER_DISPLAY_FIELDS_RESPONSE = @"triggerDisplayFieldsResponse";

// requestId -> the SDK's pending completion block, kept until JS replies with the fields.
static NSMutableDictionary<NSString *, void (^)(NSDictionary<NSString *, id> * _Nonnull)> *pendingTriggerDisplayFieldsCompletions;
static BOOL isTriggerDisplayFieldsEnabled = NO;
// YES once the SDK has initialised or shown its UI. Before that, ZohoSalesIQ.dismissUI() ends the
// app (the Mobilisten 11.x SDK builds its home screen without a theme), and there is no UI to dismiss.
static BOOL isSDKUIAvailable = NO;


// Runs when the plugin loads (onload in plugin.xml), so the SDK delegates are registered before the
// app initializes the SDK and no event is missed. The same as registerCallbacks on Android.
- (void)pluginInitialize {
    [super pluginInitialize];
    [self registerCallbacks];
}

- (void)registerCallbacks {
    if (actionDictionary == nil) {
        actionDictionary = [[NSMutableDictionary<NSString *, SIQActionHandler *> alloc] init];
    }
    ZohoSalesIQ.delegate = self;
    [ZohoSalesIQ Chat].delegate = self;
    [ZohoSalesIQ KnowledgeBase].delegate = self;
}

- (void)performAdditionalSetup{
    //MARK:- PERFORM ADDITIONAL SETUP HERE
    
    //Add calls to any native code/native Mobilisten API here.
    
}

- (void)init:(CDVInvokedUrlCommand*)command{
    NSString *appKey = [self stringArgument:command atIndex:0];
    NSString *accessKey = [self stringArgument:command atIndex:1];
    if (appKey.length == 0 || accessKey.length == 0) {
        [self sendError:command code:ERROR_APP_KEY_EMPTY message:@"App and access key must not be empty"];
        return;
    }
    [ZohoSalesIQ setPlatformWithPlatform:@"Cordova"];
    [ZohoSalesIQ initWithAppKey:appKey accessKey:accessKey authProvider:NULL completion:^(id<SIQError> _Nullable error) {
        CDVPluginResult* pluginResult = nil;
        if (error == nil) {
            isSDKUIAvailable = YES;
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:YES];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        } else {
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:[self getSIQErrorObject:error]];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
    
    [self registerCallbacks];
    [self performAdditionalSetup];
}

// auth/userId are intentionally NOT handled at initialize — a dedicated authentication API
// will handle registered-visitor identity (mirrors RN/Flutter and the Android plugin).
- (void)initialize:(CDVInvokedUrlCommand*)command{
    NSDictionary *configuration = [self dictionaryArgument:command atIndex:0];
    NSString *appKey = [self stringFromValue:configuration[@"appKey"]];
    NSString *accessKey = [self stringFromValue:configuration[@"accessKey"]];

    // Empty keys are rejected here, as on Android, instead of reaching the SDK.
    if (appKey.length == 0 || accessKey.length == 0) {
        [self sendError:command code:ERROR_APP_KEY_EMPTY message:@"App and access key must not be empty"];
        return;
    }

    // Note: fonts and androidCallViewMode have no equivalent configuration hook in the iOS
    // native SDK (fonts: no native API; androidCallViewMode: Android-only concept).

    [ZohoSalesIQ setPlatformWithPlatform:@"Cordova"];
    [ZohoSalesIQ initWithAppKey:appKey accessKey:accessKey authProvider:NULL completion:^(id<SIQError> _Nullable error) {
        CDVPluginResult* pluginResult = nil;
        if (error == nil) {
            isSDKUIAvailable = YES;
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:YES];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        } else {
            NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];

    [self registerCallbacks];
    [self performAdditionalSetup];
}

- (NSMutableDictionary *)getErrorDictionaryWithCode:(NSInteger)code message:(NSString *)message {
    NSMutableDictionary *errorDictionary = [NSMutableDictionary dictionary];
    [errorDictionary setObject:@(code) forKey:@"code"];
    [errorDictionary setObject:message forKey:@"message"];
    return errorDictionary;
}

- (void)setPlatform:(CDVInvokedUrlCommand*)command{
    NSString *platform = [self stringArgument:command atIndex:0];
    if(platform!=nil){
        [ZohoSalesIQ setPlatformWithPlatform:platform];
    }
}

- (void)enableScreenshotOption:(CDVInvokedUrlCommand*)command{
    [[ZohoSalesIQ Chat] setVisibility:ChatComponentScreenshotOption visible:YES];
}

- (void)disableScreenshotOption:(CDVInvokedUrlCommand*)command{
    [[ZohoSalesIQ Chat] setVisibility:ChatComponentScreenshotOption visible:NO];
}

- (void)enablePreChatForms:(CDVInvokedUrlCommand*)command{
    [[ZohoSalesIQ Chat] setVisibility:ChatComponentPreChatForm visible:YES];
}

- (void)disablePreChatForms:(CDVInvokedUrlCommand*)command{
    [[ZohoSalesIQ Chat] setVisibility:ChatComponentPreChatForm visible:NO];
}

- (void)setVisitorNameVisibility:(CDVInvokedUrlCommand*)command{
    BOOL visible = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Chat] setVisibility:ChatComponentVisitorName visible:visible];
}

//MARK:- CHAT APIS

- (void)setLanguage:(CDVInvokedUrlCommand*)command{
    NSString *language_code = [self stringArgument:command atIndex:0];
    if([language_code isEqualToString:@"en"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageEnglish];
    }else if([language_code isEqualToString:@"fr"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageFrench];
    }else if([language_code isEqualToString:@"de"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageGerman];
    }else if([language_code isEqualToString:@"es"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageSpanish];
    }else if([language_code isEqualToString:@"nl"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageDutch];
    }else if([language_code isEqualToString:@"no"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageNorwegian];
    }else if([language_code isEqualToString:@"tr"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageTurkish];
    }else if([language_code isEqualToString:@"ru"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageRussian];
    }else if([language_code isEqualToString:@"it"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageItalian];
    }else if([language_code isEqualToString:@"pt"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguagePortuguese];
    }else if([language_code isEqualToString:@"ko"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageKorean];
    }else if([language_code isEqualToString:@"ja"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageJapanese];
    }else if([language_code isEqualToString:@"da"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageDanish];
    }else if([language_code isEqualToString:@"pl"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguagePolish];
    }else if([language_code isEqualToString:@"ar"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageArabic];
    }else if([language_code isEqualToString:@"hu"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageHungarian];
    }else if([language_code isEqualToString:@"zh"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageChinese];
    }else if([language_code isEqualToString:@"he"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageHebrew];
    }else if([language_code isEqualToString:@"ga"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageIrish];
    }else if([language_code isEqualToString:@"ro"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageRomanian];
    }else if([language_code isEqualToString:@"th"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageThai];
    }else if([language_code isEqualToString:@"sv"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageSwedish];
    }else if([language_code isEqualToString:@"el"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageGreek];
    }else if([language_code isEqualToString:@"cs"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageCzech];
    }else if([language_code isEqualToString:@"sk"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageSlovak];
    }else if([language_code isEqualToString:@"sl"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageSlovenian];
    }else if([language_code isEqualToString:@"vi"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageVietnamese];
    }else if([language_code isEqualToString:@"fil"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageFilipino];
    }else if([language_code isEqualToString:@"fi"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageFinnish];
    }else if([language_code isEqualToString:@"zh_TW"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageChineseTraditional];
    }else if([language_code isEqualToString:@"hr"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageCroatian];
    }else if([language_code isEqualToString:@"zh_tw"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageChineseTraditional];
    }else if([language_code isEqualToString:@"bg"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageBulgarian];
    }else if([language_code isEqualToString:@"in"] || [language_code isEqualToString:@"id"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageIndonesian];
    }else if([language_code isEqualToString:@"ka"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageGeorgian];
    }else if([language_code isEqualToString:@"hy"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageArmenian];
    }else if([language_code isEqualToString:@"fa"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguagePersian];
    }else if([language_code isEqualToString:@"ta"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageTamil];
    }else if([language_code isEqualToString:@"kn"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageKannada];
    }else if([language_code isEqualToString:@"bn"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageBengali];
    }else if([language_code isEqualToString:@"hi"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageHindi];
    }else if([language_code isEqualToString:@"gu"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageGujarati];
    }else if([language_code isEqualToString:@"mr"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageMarathi];
    }else if([language_code isEqualToString:@"te"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageTelugu];
    }else if([language_code isEqualToString:@"pa"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguagePunjabi];
    }else if([language_code isEqualToString:@"or"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageOriya];
    }else if([language_code isEqualToString:@"ml"]){
        [[ZohoSalesIQ Chat] setLanguage:LanguageMalayalam];
    }else{
        [[ZohoSalesIQ Chat] setLanguage:LanguageEnglish];
    }
}

- (void)setDepartment:(CDVInvokedUrlCommand*)command{
    NSString *department = [self stringArgument:command atIndex:0];
    [[ZohoSalesIQ Chat] setDepartment:department];
}

- (void)setDepartments:(CDVInvokedUrlCommand*)command{
    // Keeps the string entries of the list. A null list clears the departments.
    NSArray<NSString *> *departments = [self stringArrayFromValue:[self argument:command atIndex:0]];
    [[ZohoSalesIQ Chat] setDepartments:departments];
}

- (void)setOperatorEmail:(CDVInvokedUrlCommand*)command{
    NSString *email = [self stringArgument:command atIndex:0];
    [[ZohoSalesIQ Chat] setAgentEmail:email];
}

- (void)showOperatorImageInLauncher:(CDVInvokedUrlCommand*)command{
    BOOL visible = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Chat] setVisibility:ChatComponentAttenderImageOnLauncher visible:visible];
}

- (void)setChatTitle:(CDVInvokedUrlCommand*)command{
    id titleArg = command.arguments.count > 0 ? [command.arguments objectAtIndex:0] : nil;
    NSString *title = [titleArg isKindOfClass:[NSString class]] ? titleArg : nil;
    NSString *offline = nil;
    BOOL hasOffline = command.arguments.count > 1;
    if (hasOffline) {
        id offlineArg = [command.arguments objectAtIndex:1];
        if ([offlineArg isKindOfClass:[NSString class]]) {
            offline = offlineArg;
        }
    }
    if (hasOffline) {
        [[ZohoSalesIQ Chat] setTitleWithOnline:title offline:offline];
    } else {
        [[ZohoSalesIQ Chat] setTitle:title];
    }
}

- (void)showOperatorImageInChat:(CDVInvokedUrlCommand*)command{
    BOOL visible = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Chat] setVisibility:ChatComponentAttenderImageInChat visible:visible];
}

- (void)setThemeColorforiOS:(CDVInvokedUrlCommand*)command{
    UIColor *themeColor = [self colorFromHexString:[self stringArgument:command atIndex:0]];
    if(themeColor!=nil){
        SIQTheme *theme = [SIQTheme new];
        [theme setThemeColor:themeColor];
        [[ZohoSalesIQ Theme] setThemeWithTheme:theme];
        [[ZohoSalesIQ Chat] setThemeColor: themeColor];
    }
}

// Returns the color of a "#RRGGBB", "#AARRGGBB", or "#RGB" hex string (the "#" and surrounding
// spaces are optional), and nil for anything else, so an empty or malformed color is ignored
// instead of throwing. The alpha of "#AARRGGBB", the Android form, is dropped, as in 8.3.0.
- (UIColor * _Nullable)colorFromHexString:(NSString * _Nullable)hex {
    NSString *trimmed = [hex stringByTrimmingCharactersInSet:[NSCharacterSet whitespaceAndNewlineCharacterSet]];
    NSString *digits = [trimmed hasPrefix:@"#"] ? [trimmed substringFromIndex:1] : trimmed;
    if (digits.length == 8) {
        digits = [digits substringFromIndex:2];
    } else if (digits.length == 3) {
        unichar r = [digits characterAtIndex:0], g = [digits characterAtIndex:1], b = [digits characterAtIndex:2];
        digits = [NSString stringWithFormat:@"%C%C%C%C%C%C", r, r, g, g, b, b];
    }
    if (digits.length != 6) {
        return nil;
    }
    unsigned long long rgbValue = 0;
    NSScanner *scanner = [NSScanner scannerWithString:digits];
    if (![scanner scanHexLongLong:&rgbValue] || !scanner.isAtEnd) {
        return nil;
    }
    return [UIColor colorWithRed:((rgbValue & 0xFF0000) >> 16)/255.0 green:((rgbValue & 0xFF00) >> 8)/255.0 blue:(rgbValue & 0xFF)/255.0 alpha:1.0];
}

- (void)setThemeForiOS:(CDVInvokedUrlCommand*)command {
    NSDictionary *colors = [self dictionaryArgument:command atIndex:0];
    SIQTheme *theme = [[SIQTheme alloc] initWithColors:colors];
    [[ZohoSalesIQ Theme] setThemeWithTheme:theme];
}

- (void)setThemeColorforAndroid:(CDVInvokedUrlCommand*)command{
    // No Implementation
}

- (void)setThemeForAndroid:(CDVInvokedUrlCommand*)command{
    // No Implementation
}

- (void)setLauncherPropertiesForAndroid:(CDVInvokedUrlCommand*)command{
    // No Implementation
}

- (void)syncThemeWithOSForAndroid:(CDVInvokedUrlCommand*)command{
    // No Implementation
}

- (void)isMultipleOpenChatRestricted:(CDVInvokedUrlCommand*)command{
    BOOL restricted = [[ZohoSalesIQ Chat] multipleOpenRestricted];
    CDVPluginResult* pluginResult = nil;
    pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:restricted];
    [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
}

- (void)endChat:(CDVInvokedUrlCommand*)command{
    NSString *chatId = [self stringArgument:command atIndex:0];
    if (chatId.length == 0) {
        [self sendError:command code:ERROR_INVALID_ARGUMENTS message:@"Invalid arguments for endChat: the chat ID is missing"];
        return;
    }
    [[ZohoSalesIQ Chat] endSessionWithReferenceID:chatId];
    [self sendOK:command];
}

- (void)showOfflineMessage:(CDVInvokedUrlCommand*)command{
    BOOL visible = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Chat] showOfflineMessage:visible];
}

- (void)setChatOfflineMessage:(CDVInvokedUrlCommand*)command{
    id message = command.arguments.count > 0 ? [command.arguments objectAtIndex:0] : nil;
    [[ZohoSalesIQ Chat] setOfflineMessage:[message isKindOfClass:[NSString class]] ? message : nil];
}

- (void)setFeedbackVisibility:(CDVInvokedUrlCommand*)command{
    BOOL visible = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Chat] setVisibility:ChatComponentFeedback visible:visible];
}

- (void)setRatingVisibility:(CDVInvokedUrlCommand*)command{
    BOOL visible = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Chat] setVisibility:ChatComponentRating visible:visible];
}

- (void)getChats:(CDVInvokedUrlCommand*)command{
    ChatStatus chatStatus = ChatStatusAll;
    [[ZohoSalesIQ Chat] getListWithFilter:chatStatus completion:^(NSError * _Nullable error, NSArray<SIQVisitorChat *> * _Nullable chats) {
        CDVPluginResult* pluginResult = nil;
        if(error != nil){
            NSMutableDictionary *errorDictionary = [self getErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }else{
            NSMutableArray *chatsArray = [self getConversationList:chats];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsArray:chatsArray];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

- (void)getChatsWithFilter:(CDVInvokedUrlCommand*)command{
    NSString *status = [self stringArgument:command atIndex:0];
    if(status == nil){
        [self sendError:command code:ERROR_INVALID_FILTER message:INVALID_FILTER_TYPE];
        return;
    }
    ChatStatus chatStatus = ChatStatusAll;
    if([status isEqual: TYPE_OPEN]){
        chatStatus = ChatStatusOpen;
    }else if ([status  isEqual: TYPE_CONNECTED]){
        chatStatus = ChatStatusConnected;
    }else if ([status  isEqual: TYPE_WAITING]){
        chatStatus = ChatStatusWaiting;
    }else if ([status  isEqual: TYPE_MISSED]){
        chatStatus = ChatStatusMissed;
    }else if ([status  isEqual: TYPE_CLOSED]){
        chatStatus = ChatStatusClosed;
    }else if ([status  isEqual: TYPE_ENDED]){
        chatStatus = ChatStatusEnded;
    }else if ([status isEqual: TYPE_TRIGGERED]){
        chatStatus = ChatStatusTriggered;
    }else if ([status isEqual: TYPE_PROACTIVE]){
        chatStatus = ChatStatusProactive;
    }else{
        [self sendError:command code:ERROR_INVALID_FILTER message:INVALID_FILTER_TYPE];
        return;
    }
    [[ZohoSalesIQ Chat] getListWithFilter:chatStatus completion:^(NSError * _Nullable error, NSArray<SIQVisitorChat *> * _Nullable chats) {
        CDVPluginResult* pluginResult = nil;
        if(error != nil){
            NSMutableDictionary *errorDictionary = [self getErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }else{
            NSMutableArray *chatsArray = [self getConversationList:chats];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsArray:chatsArray];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

- (void)getDepartments:(CDVInvokedUrlCommand*)command{
    [[ZohoSalesIQ Chat] getDepartmentsWithCompletion:^(NSError * _Nullable error, NSArray<SIQDepartment *> * _Nullable departments) {
        CDVPluginResult* pluginResult = nil;
        if(error != nil){
            NSMutableDictionary *errorDictionary = [self getErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }else{
            NSMutableArray *departmentsArray = [NSMutableArray array];
            departmentsArray = [self getDepartmentList:departments];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsArray:departmentsArray];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

// show: and openNewChat: removed — the corresponding Android APIs (ZohoSalesIQ.Chat.show() /
// openNewChat()) no longer exist as of the mobilisten 9.x/11.x major release, so these Cordova
// actions are removed for cross-platform consistency rather than reinvented. present()/Chat.start()
// are the new lower-level building blocks (no auto-migration — deliberate breaking removal).

- (void)fetchAttenderImage:(CDVInvokedUrlCommand*)command{
    NSString *attenderID = [self stringArgument:command atIndex:0];
    BOOL fetchDefault = [self boolArgument:command atIndex:1 fallback:NO];
    
    SIQVisitorChat *chat = [[SIQVisitorChat alloc] init];
    __block BOOL imageFetched = false;
    chat.attenderID = attenderID;
    [[ZohoSalesIQ Chat] fetchAttenderImageWithChat:chat fetchDefaultImage:fetchDefault completion:^(NSError * _Nullable error, UIImage * _Nullable image) {
        CDVPluginResult* pluginResult = nil;
        NSString *base64String = [UIImagePNGRepresentation(image) base64EncodedStringWithOptions:0];
        if(base64String == nil){ base64String = @""; }
        
        if(!imageFetched){
            imageFetched = true;
            if(error != nil){
                NSMutableDictionary *errorDictionary = [self getErrorObject:error];
                pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
                [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
            }else{
                pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsString:base64String];
                [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
            }
        }
    }];
    
}

- (void)setLoggerEnabled : (CDVInvokedUrlCommand*)enable{
    if ([enable.arguments count] > 0) {
        BOOL enableLog = [self boolArgument:enable atIndex:0 fallback:NO];
        [[ZohoSalesIQ Logger] setEnabled:enableLog];
    }
}
- (void)clearLogsForiOS : (CDVInvokedUrlCommand*)command{
    [[ZohoSalesIQ Logger] clear];
}

- (void)isLoggerEnabled: (CDVInvokedUrlCommand*)command {
    BOOL logEnabled = [[ZohoSalesIQ Logger] isEnabled];
    CDVPluginResult* pluginResult = nil;
    pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:logEnabled];
    [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
}


- (void)writeLogForiOS:(CDVInvokedUrlCommand*)command {
    if ([command.arguments count] > 1) {
        NSString *log = [self stringArgument:command atIndex:0];
        NSString *level = [self stringArgument:command atIndex:1];
        SIQDebugLogLevel debugLogLevel = SIQDebugLogLevelError;
        if([level isEqual: INFO_LOG]){
            debugLogLevel = SIQDebugLogLevelInfo;
        }else if ([level  isEqual: WARNING_LOG]){
            debugLogLevel = SIQDebugLogLevelWarning;
        }else if ([level  isEqual: ERROR_LOG]){
            debugLogLevel = SIQDebugLogLevelError;
        }
        [[ZohoSalesIQ Logger] write: log logLevel: debugLogLevel file:nil line:nil function:nil fileID:nil filePath:nil column:nil success:^(BOOL success) {
            CDVPluginResult* pluginResult = nil;
            if(success == true){
                pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:YES];
                [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
            }else{
                pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:[self getErrorDictionaryWithCode:ERROR_LOG_WRITE_FAILED message:@"The log could not be written"]];
                [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
            }
        }];
    }
}

- (void)setLoggerPathForiOS : (CDVInvokedUrlCommand*)command {
    if ([command.arguments count] > 0) {
        // A plain path becomes a file URL. The SDK's URL parameter must never receive nil, so an
        // empty or invalid path is ignored.
        NSURL *url = [self urlFromString:[self stringArgument:command atIndex:0]];
        if (url != nil) {
            [[ZohoSalesIQ Logger] setPath:url];
        }
    }
}
//MARK:- SHOULD OPEN APIs
- (void)shouldOpenUrl : (CDVInvokedUrlCommand*)enable {
    if ([enable.arguments count] > 0) {
        BOOL enableHandleURI = [self boolArgument:enable atIndex:0 fallback:NO];
        handleURI = enableHandleURI;
    }
}

- (BOOL)shouldOpenURL:(NSURL *)url in:(SIQVisitorChat * _Nullable)chat {
    NSMutableDictionary *chatDict = [NSMutableDictionary dictionary];
    chatDict = [self getChatObject:chat];
    [chatDict setObject: url.absoluteString  forKey: @"url"];
    [self sendEvent:HANDLE_URL body: chatDict];
    return handleURI;
}

//MARK:- CONVERSATION DATA PROVIDER APIs
// Bridges the native SDK's on-demand field requests to JS: generate a requestId, stash the SDK
// completion block, and fire a REQUEST event with { requestId, chat }. JS computes the fields and
// replies via the sendEvent RESPONSE handler, which drains the pending map and calls the block.
// Returning nil tells the SDK to wait for the asynchronous completion (mirrors RN iOS).
- (NSDictionary<NSString *, id> * _Nullable)getSecretFieldsWithChat:(SIQVisitorChat * _Nullable)chat completion:(void (^ _Nonnull)(NSDictionary<NSString *, id> * _Nonnull))completion {
    // Serialize access to the flag and the pending-completions dictionary on the main thread,
    // matching setDataProvider and the sendEvent response handler.
    dispatch_async(dispatch_get_main_queue(), ^{
        // The SDK asks for both halves when the delegate is set. A half that the app did not
        // provide answers right away with no fields, so the SDK does not wait for its timeout.
        if (!isSecretFieldsEnabled) {
            completion(@{});
            return;
        }
        if (pendingSecretFieldsCompletions == nil) {
            pendingSecretFieldsCompletions = [NSMutableDictionary dictionary];
        }
        NSString *requestId = [[NSUUID UUID] UUIDString];
        [pendingSecretFieldsCompletions setObject:[completion copy] forKey:requestId];
        [self dropFieldsRequestLater:requestId from:pendingSecretFieldsCompletions];
        NSMutableDictionary *chatDict = [NSMutableDictionary dictionary];
        if (chat != nil) {
            chatDict = [self getConversationObject:chat];
        }
        [self sendEvent:CONVERSATION_SECRET_FIELDS_REQUEST body:@{@"requestId": requestId, @"chat": chatDict}];
    });
    return nil;
}

- (NSDictionary<NSString *, id> * _Nullable)getDisplayFieldsWithChat:(SIQVisitorChat * _Nullable)chat completion:(void (^ _Nonnull)(NSDictionary<NSString *, id> * _Nonnull))completion {
    dispatch_async(dispatch_get_main_queue(), ^{
        if (!isDisplayFieldsEnabled) {
            completion(@{});
            return;
        }
        if (pendingDisplayFieldsCompletions == nil) {
            pendingDisplayFieldsCompletions = [NSMutableDictionary dictionary];
        }
        NSString *requestId = [[NSUUID UUID] UUIDString];
        [pendingDisplayFieldsCompletions setObject:[completion copy] forKey:requestId];
        [self dropFieldsRequestLater:requestId from:pendingDisplayFieldsCompletions];
        NSMutableDictionary *chatDict = [NSMutableDictionary dictionary];
        if (chat != nil) {
            chatDict = [self getConversationObject:chat];
        }
        [self sendEvent:CONVERSATION_DISPLAY_FIELDS_REQUEST body:@{@"requestId": requestId, @"chat": chatDict}];
    });
    return nil;
}

// Drops a fields request that JS never answered, for example after a page reload, so the pending
// map does not keep SDK blocks forever. The SDK stops waiting long before, after its own timeout,
// so the block is not called here. Runs on the main thread, like every access to the maps.
- (void)dropFieldsRequestLater:(NSString *)requestId from:(NSMutableDictionary *)pendingCompletions {
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (int64_t)(PENDING_FIELDS_REQUEST_LIFETIME * NSEC_PER_SEC)), dispatch_get_main_queue(), ^{
        [pendingCompletions removeObjectForKey:requestId];
    });
}

// Registers/clears the native conversation delegate based on the JS-supplied capability flags. When
// neither half is enabled, drains any pending completions with an empty map and unregisters.
- (void)setDataProvider:(CDVInvokedUrlCommand*)command {
    NSDictionary *config = [self dictionaryArgument:command atIndex:0];
    dispatch_async(dispatch_get_main_queue(), ^{
        isSecretFieldsEnabled = [config isKindOfClass:[NSDictionary class]] && [config[@"secretFieldsEnabled"] boolValue];
        isDisplayFieldsEnabled = [config isKindOfClass:[NSDictionary class]] && [config[@"displayFieldsEnabled"] boolValue];
        if (pendingSecretFieldsCompletions == nil) {
            pendingSecretFieldsCompletions = [NSMutableDictionary dictionary];
        }
        if (pendingDisplayFieldsCompletions == nil) {
            pendingDisplayFieldsCompletions = [NSMutableDictionary dictionary];
        }
        if (isSecretFieldsEnabled || isDisplayFieldsEnabled) {
            [ZohoSalesIQ Conversation].delegate = self;
        } else {
            NSArray *secretCompletions = [pendingSecretFieldsCompletions allValues];
            NSArray *displayCompletions = [pendingDisplayFieldsCompletions allValues];
            [pendingSecretFieldsCompletions removeAllObjects];
            [pendingDisplayFieldsCompletions removeAllObjects];
            for (void (^completion)(NSDictionary<NSString *, id> *) in secretCompletions) {
                completion(@{});
            }
            for (void (^completion)(NSDictionary<NSString *, id> *) in displayCompletions) {
                completion(@{});
            }
            [ZohoSalesIQ Conversation].delegate = nil;
        }
    });
}

//MARK:- TRIGGER DATA PROVIDER APIs
// Bridges the SDK's trigger display-field requests to JS, the same way as the conversation provider:
// stash the SDK completion block under a requestId, and fire a REQUEST event with
// { requestId, trigger }. JS replies via the sendEvent RESPONSE handler. Returning nil tells the SDK
// to wait for the asynchronous completion, up to its display-fields timeout.
- (NSDictionary<NSString *, id> * _Nullable)getDisplayFieldsWithTrigger:(SalesIQTrigger * _Nonnull)trigger completion:(void (^ _Nonnull)(NSDictionary<NSString *, id> * _Nonnull))completion {
    dispatch_async(dispatch_get_main_queue(), ^{
        if (!isTriggerDisplayFieldsEnabled) {
            completion(@{});
            return;
        }
        if (pendingTriggerDisplayFieldsCompletions == nil) {
            pendingTriggerDisplayFieldsCompletions = [NSMutableDictionary dictionary];
        }
        NSString *requestId = [[NSUUID UUID] UUIDString];
        [pendingTriggerDisplayFieldsCompletions setObject:[completion copy] forKey:requestId];
        [self dropFieldsRequestLater:requestId from:pendingTriggerDisplayFieldsCompletions];
        [self sendEvent:TRIGGER_DISPLAY_FIELDS_REQUEST body:@{@"requestId": requestId, @"trigger": [self getTriggerObject:trigger]}];
    });
    return nil;
}

// The JS SalesIQTrigger shape: the source, plus the page title, action name, and custom chat ID when
// they are set. The same as on Android.
- (NSDictionary *)getTriggerObject:(SalesIQTrigger *)trigger {
    NSMutableDictionary *triggerDictionary = [NSMutableDictionary dictionary];
    switch (trigger.sourceType) {
        case SalesIQTriggerSourceTypeLandedOnApp:
            triggerDictionary[@"source"] = @"LANDED_ON_APP";
            break;
        case SalesIQTriggerSourceTypeAccessedPage:
            triggerDictionary[@"source"] = @"ACCESSED_PAGE";
            break;
        case SalesIQTriggerSourceTypeClickedOnChatWidget:
            triggerDictionary[@"source"] = @"CLICKED_ON_CHAT_WIDGET";
            break;
        case SalesIQTriggerSourceTypePerformedCustomAction:
            triggerDictionary[@"source"] = @"PERFORMED_CUSTOM_ACTION";
            break;
    }
    triggerDictionary[@"pageTitle"] = trigger.pageTitle;
    triggerDictionary[@"actionName"] = trigger.customActionName;
    triggerDictionary[@"customChatId"] = trigger.customChatID;
    return triggerDictionary;
}

// Registers/clears the native trigger delegate based on the JS-supplied capability flag. When the
// provider is turned off, drains any pending completions with an empty map and unregisters.
- (void)setTriggerDataProvider:(CDVInvokedUrlCommand*)command {
    NSDictionary *config = [self dictionaryArgument:command atIndex:0];
    dispatch_async(dispatch_get_main_queue(), ^{
        isTriggerDisplayFieldsEnabled = [config[@"displayFieldsEnabled"] boolValue];
        if (pendingTriggerDisplayFieldsCompletions == nil) {
            pendingTriggerDisplayFieldsCompletions = [NSMutableDictionary dictionary];
        }
        if (isTriggerDisplayFieldsEnabled) {
            [ZohoSalesIQ Trigger].delegate = self;
        } else {
            NSArray *completions = [pendingTriggerDisplayFieldsCompletions allValues];
            [pendingTriggerDisplayFieldsCompletions removeAllObjects];
            for (void (^completion)(NSDictionary<NSString *, id> *) in completions) {
                completion(@{});
            }
            [ZohoSalesIQ Trigger].delegate = nil;
        }
    });
}

// Re-triggers the registered provider for a conversation's secret/display fields. The native
// ZohoSalesIQ.refreshData(SalesIQData) takes a Swift-only enum, so the call goes through the Swift
// helper. The error codes match the Android bridge (-1200 to -1204).
- (void)refreshData:(CDVInvokedUrlCommand*)command {
    id dataArg = command.arguments.count > 0 ? [command.arguments objectAtIndex:0] : nil;
    NSDictionary *data = [dataArg isKindOfClass:[NSDictionary class]] ? dataArg : @{};
    id type = data[@"type"];
    id conversationId = data[@"conversationId"] ?: data[@"id"];
    if (![type isKindOfClass:[NSString class]]) {
        [self sendError:command code:ERROR_REFRESH_DATA_TYPE_MISSING message:@"Missing refresh data type"];
        return;
    }
    if (![conversationId isKindOfClass:[NSString class]] || [conversationId length] == 0) {
        [self sendError:command code:ERROR_REFRESH_DATA_ID_MISSING message:@"Missing conversation identifier"];
        return;
    }
    Class<ZohoSalesIQCoreBridging> core = (Class<ZohoSalesIQCoreBridging>)NSClassFromString(@"ZohoSalesIQCorePlugin");
    // An older core plugin may lack the selector, and calling it would throw and end the app.
    if (core == nil || ![(id)core respondsToSelector:@selector(refreshDataWithType:conversationId:completion:)]) {
        [self sendError:command code:ERROR_REFRESH_DATA_HELPER_MISSING message:@"refreshData is not available: the core plugin's Swift helper is not in the app"];
        return;
    }
    BOOL started = [core refreshDataWithType:type conversationId:conversationId completion:^(NSNumber * _Nullable code, NSString * _Nullable message) {
        if (code != nil) {
            [self sendError:command code:code.integerValue message:message ?: @"Failed to refresh provider data"];
        } else {
            [self sendOK:command];
        }
    }];
    if (!started) {
        [self sendError:command code:ERROR_REFRESH_DATA_TYPE_UNSUPPORTED message:@"Unsupported refresh data type"];
    }
}

//MARK:- EVENT HANDLE APIs
- (void)sendEvent: (CDVInvokedUrlCommand*)command {
    if ([command.arguments count] > 0) {
        NSString *eventName = [self stringArgument:command atIndex:0];
        if ([eventName  isEqual: EVENT_OPEN_URL]) {
            // The SDK opens the first URL. Its URL parameter must never receive nil, so an
            // invalid or missing URL is ignored.
            NSArray *values = [self arrayArgument:command atIndex:1] ?: @[];
            NSURL *url = [self urlFromString:[self stringFromValue:values.firstObject]];
            if (handleURI == NO && url != nil) {
                [ZohoSalesIQ openURL: url];
            }
        } else if ([eventName  isEqual: EVENT_COMPLETE_CHAT_ACTION]) {
            NSArray *values = [self arrayArgument:command atIndex:1] ?: @[];
            id uuidArg = values.count > 0 ? values[0] : nil;
            NSString *uuid = [uuidArg isKindOfClass:[NSString class]] ? uuidArg : nil;
            BOOL complete = values.count > 1 ? [self boolFromArgument:values[1] fallback:YES] : YES;
            id messageArg = values.count > 2 ? values[2] : nil;
            NSString *message = [messageArg isKindOfClass:[NSString class]] && [messageArg length] > 0 ? messageArg : nil;
            SIQActionHandler *handler = uuid != nil ? [self actionHandlerForUUID:uuid] : nil;
            if (handler != nil) {
                if (complete) {
                    [handler successWithMessage:message];
                } else {
                    [handler faliureWithMessage:message];
                }
                [actionDictionary removeObjectForKey:uuid];
            }
        } else if ([eventName isEqual: CONVERSATION_SECRET_FIELDS_RESPONSE]) {
            NSArray *values = [self arrayArgument:command atIndex:1] ?: @[];
            id payload = values.firstObject;
            if ([payload isKindOfClass:[NSDictionary class]]) {
                NSString *requestId = payload[@"requestId"];
                NSDictionary *fields = payload[@"fields"];
                if (![fields isKindOfClass:[NSDictionary class]]) { fields = @{}; }
                dispatch_async(dispatch_get_main_queue(), ^{
                    if ([requestId isKindOfClass:[NSString class]]) {
                        void (^completion)(NSDictionary<NSString *, id> *) = pendingSecretFieldsCompletions[requestId];
                        if (completion != nil) {
                            [pendingSecretFieldsCompletions removeObjectForKey:requestId];
                            completion(fields);
                        }
                    }
                });
            }
        } else if ([eventName isEqual: CONVERSATION_DISPLAY_FIELDS_RESPONSE]) {
            NSArray *values = [self arrayArgument:command atIndex:1] ?: @[];
            id payload = values.firstObject;
            if ([payload isKindOfClass:[NSDictionary class]]) {
                NSString *requestId = payload[@"requestId"];
                NSDictionary *fields = payload[@"fields"];
                if (![fields isKindOfClass:[NSDictionary class]]) { fields = @{}; }
                dispatch_async(dispatch_get_main_queue(), ^{
                    if ([requestId isKindOfClass:[NSString class]]) {
                        void (^completion)(NSDictionary<NSString *, id> *) = pendingDisplayFieldsCompletions[requestId];
                        if (completion != nil) {
                            [pendingDisplayFieldsCompletions removeObjectForKey:requestId];
                            completion(fields);
                        }
                    }
                });
            }
        } else if ([eventName isEqual: TRIGGER_DISPLAY_FIELDS_RESPONSE]) {
            NSArray *values = [self arrayArgument:command atIndex:1] ?: @[];
            id payload = values.firstObject;
            if ([payload isKindOfClass:[NSDictionary class]]) {
                NSString *requestId = payload[@"requestId"];
                NSDictionary *fields = payload[@"fields"];
                if (![fields isKindOfClass:[NSDictionary class]]) { fields = @{}; }
                dispatch_async(dispatch_get_main_queue(), ^{
                    if ([requestId isKindOfClass:[NSString class]]) {
                        void (^completion)(NSDictionary<NSString *, id> *) = pendingTriggerDisplayFieldsCompletions[requestId];
                        if (completion != nil) {
                            [pendingTriggerDisplayFieldsCompletions removeObjectForKey:requestId];
                            completion(fields);
                        }
                    }
                });
            }
        }
    }
}

//MARK:- CHAT ACTION APIs
- (void)registerChatAction:(CDVInvokedUrlCommand*)command{
    NSString *actionName = [self stringArgument:command atIndex:0];
    if(actionName!=nil){
        SIQChatAction *chatAction = [[SIQChatAction alloc] initWithName:actionName action:^(SIQChatActionArguments * _Nonnull arguments, SIQActionHandler * _Nonnull handler) {
            NSString *uuid = [[NSUUID UUID] UUIDString];
            [actionDictionary setObject:handler forKey:uuid];
            NSMutableDictionary *actionDetailsDictionary = [self getChatActionArguments:arguments withID:uuid actionName:actionName];
            [self sendEvent:PERFORM_CHATACTION body:actionDetailsDictionary];
        }];
        
        [[ZohoSalesIQ ChatActions] registerWithAction:chatAction];
    }
}

- (void)unregisterChatAction:(CDVInvokedUrlCommand*)command{
    NSString *actionName = [self stringArgument:command atIndex:0];
    if(actionName!=nil){
        [[ZohoSalesIQ ChatActions] unregisterWithNameWithName:actionName];
    }
}

- (void)unregisterAllChatActions:(CDVInvokedUrlCommand*)command{
    [[ZohoSalesIQ ChatActions] unregisterAll];
}

- (void)setChatActionTimeout:(CDVInvokedUrlCommand*)command{
    NSNumber *timeoutDuration = [self numberArgument:command atIndex:0];
    [[ZohoSalesIQ ChatActions] setTimeout:timeoutDuration.doubleValue];
}

- (void)completeChatAction:(CDVInvokedUrlCommand*)command{
    NSString *actionUUID = [self stringArgument:command atIndex:0];
    if(actionUUID!=nil){
        if([self actionHandlerForUUID:actionUUID] != nil){
            SIQActionHandler *handler = [self actionHandlerForUUID:actionUUID];
            [handler successWithMessage:nil];
            [actionDictionary removeObjectForKey:actionUUID];
        }
    }
}

- (void)completeChatActionWithMessage:(CDVInvokedUrlCommand*)command{
    NSString *actionUUID = [self stringArgument:command atIndex:0];
    BOOL complete = [self boolArgument:command atIndex:1 fallback:NO];
    NSString *message = [self stringArgument:command atIndex:2];
    
    if(actionUUID != nil){
        if([self actionHandlerForUUID:actionUUID] != nil){
            SIQActionHandler *handler = [self actionHandlerForUUID:actionUUID];
            if(complete == true){
                [handler successWithMessage:message];
            }else{
                [handler faliureWithMessage:message];
            }
            [actionDictionary removeObjectForKey:actionUUID];
        }
    }
}


//MARK:- VISITOR APIs
- (void)setVisitorName:(CDVInvokedUrlCommand*)command{
    NSString *name = [self stringArgument:command atIndex:0];
    [[ZohoSalesIQ Visitor] setName:name];
}

- (void)setVisitorEmail:(CDVInvokedUrlCommand*)command{
    NSString *email = [self stringArgument:command atIndex:0];
    [[ZohoSalesIQ Visitor] setEmail:email];
}

- (void)setVisitorContactNumber:(CDVInvokedUrlCommand*)command{
    NSString *phone = [self stringArgument:command atIndex:0];
    [[ZohoSalesIQ Visitor] setContactNumber:phone];
}


- (void)setVisitorLocation:(CDVInvokedUrlCommand*)command{
    NSDictionary *location = [self dictionaryArgument:command atIndex:0];

    if(location!= nil){
        SIQVisitorLocation *visitorLocation = [SIQVisitorLocation new];

        // A coordinate may be a number or a numeric string. Strings are parsed with the POSIX
        // locale, so "12.97" reads the same on a device that uses a comma as decimal separator.
        NSNumber *latitude = [self numberFromValue:location[@"latitude"]];
        if (latitude != nil) {
            [visitorLocation setLatitude:latitude];
        }
        NSNumber *longitude = [self numberFromValue:location[@"longitude"]];
        if (longitude != nil) {
            [visitorLocation setLongitude:longitude];
        }

        if([location valueForKey:@"zipCode"]!=nil){
            if([[location valueForKey:@"zipCode"] isKindOfClass:[NSString class]]){
                [visitorLocation setZipCode:[location valueForKey:@"zipCode"]];
            }
        }

        if([location valueForKey:@"city"]!=nil){
            if([[location valueForKey:@"city"] isKindOfClass:[NSString class]]){
                [visitorLocation setCity:[location valueForKey:@"city"]];
            }
        }

        if([location valueForKey:@"state"]!=nil){
            if([[location valueForKey:@"state"] isKindOfClass:[NSString class]]){
                [visitorLocation setState:[location valueForKey:@"state"]];
            }
        }

        if([location valueForKey:@"country"]!=nil){
            if([[location valueForKey:@"country"] isKindOfClass:[NSString class]]){
                [visitorLocation setCountry:[location valueForKey:@"country"]];
            }
        }

        if([location valueForKey:@"countryCode"]!=nil){
            if([[location valueForKey:@"countryCode"] isKindOfClass:[NSString class]]){
                [visitorLocation setCountryCode:[location valueForKey:@"countryCode"]];
            }
        }

        [[ZohoSalesIQ Visitor] setLocation:visitorLocation];

    }
}

- (void)setVisitorAddInfo:(CDVInvokedUrlCommand*)command{
    NSString *key = [self stringArgument:command atIndex:0];
    NSString *value = [self stringArgument:command atIndex:1];
    if(key!=nil){
        if(value!=nil){
            [[ZohoSalesIQ Visitor] addInfo:key value:value];
        }
    }
}

- (void)setQuestion:(CDVInvokedUrlCommand*)command{
    NSString *question = [self stringArgument:command atIndex:0];
    if(question!=nil){
        [[ZohoSalesIQ Visitor] setQuestion:question];
    }
}

- (enum ZSIQConversationFilter)parseConversationFilter:(NSString *)value {
    if ([value isEqualToString:@"ongoing"]) return ZSIQConversationFilterOngoing;
    if ([value isEqualToString:@"ended"]) return ZSIQConversationFilterEnded;
    return ZSIQConversationFilterAll;
}

- (ZSIQConversationList *)parseConversationList:(NSDictionary *)list {
    NSString *type = [self stringFromValue:list[@"type"]];
    enum ZSIQConversationFilter filter = [self parseConversationFilter:[self stringFromValue:list[@"filter"]]];
    if ([type isEqualToString:@"chat"]) return [ZSIQConversationList chat:filter];
    if ([type isEqualToString:@"call"]) return [ZSIQConversationList call:filter];
    if ([type isEqualToString:@"none"]) return [ZSIQConversationList none:filter];
    return [ZSIQConversationList all:filter];
}

- (BOOL)parseSessionType:(NSString *)value outType:(enum ZSIQSessionType *)outType {
    if ([value isEqualToString:@"chat"]) { *outType = ZSIQSessionTypeChat; return YES; }
    if ([value isEqualToString:@"call"]) { *outType = ZSIQSessionTypeCall; return YES; }
    return NO;
}

- (ZSIQSessionBehavior *)parseSessionBehavior:(NSDictionary *)behavior {
    enum ZSIQSessionType sessionType = ZSIQSessionTypeChat;
    [self parseSessionType:[self stringFromValue:behavior[@"sessionType"]] outType:&sessionType];
    NSString *type = [self stringFromValue:behavior[@"type"]];
    if ([type isEqualToString:@"alwaysNew"]) return [ZSIQSessionBehavior alwaysNew:sessionType];
    if ([type isEqualToString:@"continueOrNew"]) return [ZSIQSessionBehavior continueOrNew:sessionType];
    return [ZSIQSessionBehavior none];
}

// The deprecated show(): the native show() was removed in Mobilisten 11.x, and present() with no
// screen opens the same UI.
- (void)show:(CDVInvokedUrlCommand*)command {
    [self presentSDK:command];
}

- (void)presentSDK:(CDVInvokedUrlCommand*)command {
    NSDictionary *screen = [self dictionaryArgument:command atIndex:0] ?: @{};
    NSString *screenType = [self stringFromValue:screen[@"screenType"]];

    if (screenType == nil) {
        // No screen provided: open the SDK the way a launcher tap does, as Android's present(null)
        // does. An omitted showHomepage arrives as NSNull and keeps the SDK default, which shows the
        // homepage first when it is enabled.
        BOOL showHomepage = [self boolArgument:command atIndex:1 fallback:YES];
        [ZohoSalesIQ present:nil showHomepage:showHomepage completion:^(id<SIQError> _Nullable error, BOOL success) {
            [self sendPresentResult:command error:error];
        }];
        return;
    }

    // showHomepage is optional in JS; an omitted value arrives as NSNull, which has no boolValue.
    BOOL showHomepage = [self boolArgument:command atIndex:1 fallback:NO];

    if ([screenType isEqualToString:@"knowledgeBase"]) {
        NSString *resourceType = [self stringFromValue:screen[@"resourceType"]];
        NSString *resourceId = [self stringFromValue:screen[@"id"]];
        if ([resourceType isEqualToString:@"both"]) {
            // The iOS SDK opens one resource type at a time, so the combined Articles and FAQs screen
            // is Android only for now. The iOS SDK team is adding it: map "both" to the native screen
            // when it ships.
            [self sendError:command code:ERROR_UNKNOWN_SCREEN message:@"The combined Knowledge Base screen (both) is not available on iOS yet. Open articles or faqs instead."];
            return;
        }
        // Any other value opens articles, as on Android.
        NSString *nativeType = [resourceType isEqualToString:@"faqs"] ? @"faqs" : @"articles";
        // ZSIQKnowledgeBase(type:id:) is not visible to Objective-C, so the Swift helper in the core
        // plugin builds the screen. An older core plugin may lack the selector.
        Class<ZohoSalesIQCoreBridging> core = (Class<ZohoSalesIQCoreBridging>)NSClassFromString(@"ZohoSalesIQCorePlugin");
        ZSIQScreen *knowledgeBaseScreen = nil;
        if (core != nil && [(id)core respondsToSelector:@selector(knowledgeBaseScreenWithType:id:)]) {
            knowledgeBaseScreen = [core knowledgeBaseScreenWithType:nativeType id:resourceId.length > 0 ? resourceId : nil];
        }
        if (knowledgeBaseScreen == nil) {
            [self sendError:command code:ERROR_UNKNOWN_SCREEN message:@"The Knowledge Base screen is not available: the core plugin's Swift helper is not in the app"];
            return;
        }
        [ZohoSalesIQ present:knowledgeBaseScreen showHomepage:showHomepage completion:^(id<SIQError> _Nullable error, BOOL success) {
            [self sendPresentResult:command error:error];
        }];
        return;
    }

    if ([screenType isEqualToString:@"conversation"]) {
        // Each field is read by its class: a numeric ID becomes a string, and a field of the wrong
        // type falls back to its default.
        NSString *screenId = [self stringFromValue:screen[@"id"]];
        id listArg = screen[@"list"];
        NSDictionary *listMap = [listArg isKindOfClass:[NSDictionary class]] ? listArg : @{};
        id sessionBehaviorArg = screen[@"sessionBehavior"];
        NSDictionary *sessionBehaviorMap = [sessionBehaviorArg isKindOfClass:[NSDictionary class]] ? sessionBehaviorArg : @{};

        ZSIQConversationList *conversationList = [self parseConversationList:listMap];
        ZSIQConversation *conversationScreen = nil;

        if (screenId.length > 0) {
            enum ZSIQSessionType sessionType = ZSIQSessionTypeChat;
            [self parseSessionType:[self stringFromValue:screen[@"sessionType"]] outType:&sessionType];
            conversationScreen = [[ZSIQConversation alloc] initWithId:screenId sessionType:sessionType list:conversationList];
        } else {
            ZSIQSessionBehavior *sessionBehavior = [self parseSessionBehavior:sessionBehaviorMap];
            conversationScreen = [[ZSIQConversation alloc] initWithList:conversationList sessionBehavior:sessionBehavior];
        }

        [ZohoSalesIQ present:conversationScreen showHomepage:showHomepage completion:^(id<SIQError> _Nullable error, BOOL success) {
            [self sendPresentResult:command error:error];
        }];
    } else {
        [self sendError:command code:ERROR_UNKNOWN_SCREEN message:[NSString stringWithFormat:@"Unknown screenType: %@", screenType]];
    }
}

// Resolves present() with true, or rejects it with the SDK error.
- (void)sendPresentResult:(CDVInvokedUrlCommand*)command error:(id<SIQError> _Nullable)error {
    CDVPluginResult* pluginResult = nil;
    if (error != nil) {
        NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
        pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
    } else {
        pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:YES];
    }
    [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
}

- (void)startNewChat:(CDVInvokedUrlCommand*)command {
    NSString *question = [self stringArgument:command atIndex:0] ?: @"";
    NSString *customChatId = [self stringArgument:command atIndex:1];
    NSString *departmentId = [self stringArgument:command atIndex:2];

    [[ZohoSalesIQ Chat] startWithQuestion:question chatID:customChatId department:departmentId secretFields:NULL completion:^(id<SIQError> _Nullable error, SIQVisitorChat * _Nullable chat) {
        CDVPluginResult* pluginResult = nil;
        if(error != nil){
            NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }else{
            NSMutableDictionary *chatDict = [NSMutableDictionary dictionary];
            chatDict = [self getChatObject:chat];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsDictionary:chatDict];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

- (void)startNewChatWithTrigger:(CDVInvokedUrlCommand*)command {
    NSString *customChatId = [self stringArgument:command atIndex:0];
    NSString *departmentId = [self stringArgument:command atIndex:1];

    [[ZohoSalesIQ Chat] startWithTriggerWithChatID:customChatId department:departmentId completion:^(id<SIQError> _Nullable error, SIQVisitorChat * _Nullable chat) {
        CDVPluginResult* pluginResult = nil;
        if(error != nil){
            NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }else{
            NSMutableDictionary *chatDict = [NSMutableDictionary dictionary];
            chatDict = [self getChatObject:chat];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsDictionary:chatDict];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

- (void)setChatWaitingTime:(CDVInvokedUrlCommand*)command {
    NSInteger time = [[self numberArgument:command atIndex:0] integerValue];
    [[ZohoSalesIQ Chat] setWaitingTimeWithUpTo:time];
}

- (void)getChat:(CDVInvokedUrlCommand*)command {
    NSString *chatId = [self stringArgument:command atIndex:0];
    if (chatId.length == 0) {
        [self sendError:command code:ERROR_INVALID_ARGUMENTS message:@"Invalid arguments for getChat: the chat ID is missing"];
        return;
    }
    [[ZohoSalesIQ Chat] getWithChatID:chatId completion:^(id<SIQError> _Nullable error, SIQVisitorChat * _Nullable chat) {
        CDVPluginResult* pluginResult = nil;
        if(error != nil){
            NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }else{
            NSMutableDictionary *chatDict = [NSMutableDictionary dictionary];
            chatDict = [self getChatObject:chat];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsDictionary:chatDict];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

- (void)openChat:(CDVInvokedUrlCommand*)command {
    NSDictionary *payload = [self dictionaryArgument:command atIndex:0];
    NSString *type = [self stringFromValue:payload[@"type"]];
    id payloadArg = payload[@"payload"];
    NSDictionary *payloadData = [payloadArg isKindOfClass:[NSDictionary class]] ? payloadArg : nil;
    
    if ([type isEqualToString: PAYLOAD_CHAT]) {
        SalesIQChatNotificationPayload *chatObject = [[SalesIQChatNotificationPayload alloc] initWithDictionary:payloadData];
        [[ZohoSalesIQ Chat] openWith:chatObject];
    } else if ([type isEqualToString: PAYLOAD_END_CHAT]) {
        SalesIQEndChatNotificationPayload *endChatObject = [[SalesIQEndChatNotificationPayload alloc] initWithDictionary:payloadData];
        [[ZohoSalesIQ Chat] openWith:endChatObject];
    }
}

- (void)registerVisitor:(CDVInvokedUrlCommand*)command{
    NSString *visitorID = [self stringArgument:command atIndex:0];
    if(visitorID!=nil){
        [ZohoSalesIQ registerVisitor:visitorID completion:^(BOOL success) {
            CDVPluginResult* pluginResult = nil;
            if(success == true){
                pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:YES];
                [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
            }else{
                pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:[self getErrorDictionaryWithCode:ERROR_VISITOR_REGISTRATION_FAILED message:@"The visitor could not be registered"]];
                [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
            }
        }];
    } else {
        [self sendError:command code:ERROR_INVALID_ARGUMENTS message:@"Invalid arguments for registerVisitor: the visitor ID is missing"];
    }
}

- (void)unregisterVisitor:(CDVInvokedUrlCommand*)command{
    [ZohoSalesIQ unregisterVisitorWithCompletion:^(BOOL success) {
        CDVPluginResult* pluginResult = nil;
        if(success == true){
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:YES];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }else{
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:[self getErrorDictionaryWithCode:ERROR_VISITOR_UNREGISTRATION_FAILED message:@"The visitor could not be unregistered"]];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

- (void)updateProfile:(CDVInvokedUrlCommand*)command{
    // Every field is read by its class, so a null, a number, or a nested value of the wrong type is
    // skipped or converted instead of reaching the SDK's Swift properties, where it would crash.
    NSDictionary *profileMap = [self dictionaryArgument:command atIndex:0];
    SalesIQVisitorProfile *profile = [SalesIQVisitorProfile new];

    NSString *salutation = [self stringFromValue:profileMap[@"salutation"]];
    if (salutation != nil) profile.salutation = salutation;
    NSString *firstName = [self stringFromValue:profileMap[@"firstName"]];
    if (firstName != nil) profile.firstName = firstName;
    NSString *lastName = [self stringFromValue:profileMap[@"lastName"]];
    if (lastName != nil) profile.lastName = lastName;
    NSString *emailID = [self stringFromValue:profileMap[@"emailID"]];
    if (emailID != nil) profile.emailID = emailID;
    NSString *userID = [self stringFromValue:profileMap[@"userID"]];
    if (userID != nil) profile.userID = userID;

    id phoneArg = profileMap[@"phone"];
    if ([phoneArg isKindOfClass:[NSDictionary class]]) {
        NSDictionary *phoneMap = phoneArg;
        SIQVisitorContact *contact = [SIQVisitorContact new];
        NSString *code = [self stringFromValue:phoneMap[@"code"]];
        if (code != nil) contact.code = code;
        NSString *number = [self stringFromValue:phoneMap[@"number"]];
        if (number != nil) contact.number = number;
        profile.phone = contact;
    }

    // The SDK takes string values only. Numbers and booleans are converted, as on Android, and
    // null values and non-string keys are skipped.
    id customInfoArg = profileMap[@"customInfo"];
    if ([customInfoArg isKindOfClass:[NSDictionary class]]) {
        NSMutableDictionary<NSString *, NSString *> *customInfo = [NSMutableDictionary dictionary];
        [(NSDictionary *)customInfoArg enumerateKeysAndObjectsUsingBlock:^(id key, id value, BOOL *stop) {
            NSString *stringValue = [self stringFromValue:value];
            if ([key isKindOfClass:[NSString class]] && stringValue != nil) {
                customInfo[key] = stringValue;
            }
        }];
        profile.customInfo = customInfo;
    }

    id locationArg = profileMap[@"location"];
    if ([locationArg isKindOfClass:[NSDictionary class]]) {
        NSDictionary *locationMap = locationArg;
        SIQVisitorLocation *location = [SIQVisitorLocation new];
        NSString *countryCode = [self stringFromValue:locationMap[@"countryCode"]];
        if (countryCode != nil) [location setCountryCode:countryCode];
        NSString *city = [self stringFromValue:locationMap[@"city"]];
        if (city != nil) [location setCity:city];
        NSString *zipCode = [self stringFromValue:locationMap[@"zipCode"]];
        if (zipCode != nil) [location setZipCode:zipCode];
        NSString *state = [self stringFromValue:locationMap[@"state"]];
        if (state != nil) [location setState:state];
        NSString *country = [self stringFromValue:locationMap[@"country"]];
        if (country != nil) [location setCountry:country];
        NSNumber *latitude = [self numberFromValue:locationMap[@"latitude"]];
        if (latitude != nil) [location setLatitude:latitude];
        NSNumber *longitude = [self numberFromValue:locationMap[@"longitude"]];
        if (longitude != nil) [location setLongitude:longitude];
        profile.location = location;
    }

    [[ZohoSalesIQ Visitor] updateProfile:profile];
}

//MARK:- VISITOR TRACKING APIS
- (void)setPageTitle:(CDVInvokedUrlCommand*)command{
    NSString *pageTitle = [self stringArgument:command atIndex:0];
    if(pageTitle!=nil){
        [[ZohoSalesIQ Tracking] setPageTitle:pageTitle];
    }
}

- (void)performCustomAction:(CDVInvokedUrlCommand*)command{
    NSString *customActionName = [self stringArgument:command atIndex:0];

    // shouldOpenChatWindow is passed only by the deprecated flat performCustomAction(actionName,
    // shouldOpenChatWindow), kept from 8.x; Visitor.performCustomAction(actionName) leaves it out.
    BOOL shouldOpenChatWindow = [self boolArgument:command atIndex:1 fallback:NO];
    if (customActionName.length > 0) {
        [[ZohoSalesIQ Visitor] performCustomAction:customActionName shouldOpenChatWindow:shouldOpenChatWindow];
    }
}

// Runtime no-op on iOS (parity with the RN iOS bridge, whose setCustomFont is also empty). The iOS
// SDK has no custom-font API, and initialize() ignores its `fonts` option on iOS. This handler exists
// so the cordova.exec("setCustomFont") action has a matching selector and does not log "no handler".
- (void)setCustomFont:(CDVInvokedUrlCommand*)command{
}



//MARK:- IN-APP-NOTIFICATIONS APIS
- (void)enableInAppNotification:(CDVInvokedUrlCommand*)command{
    BOOL enabled = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Chat] setVisibility:ChatComponentInAppNotifications visible:enabled];
}

//MARK:- CONVERSATION APIS
- (void)setConversationListTitle:(CDVInvokedUrlCommand*)command{
    NSString *listTitle = [self stringArgument:command atIndex:0];
    if(listTitle!=nil){
        [[ZohoSalesIQ Conversation] setTitle:listTitle];
    }
}

- (void)setConversationVisibility:(CDVInvokedUrlCommand*)command{
    BOOL visible = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Conversation] setVisibility:visible];
}

// Returns the JavaScript CommunicationMode name of a department mode, or nil when it has no mode.
- (NSString *)communicationModeName:(enum SIQCommunicationMode)mode {
    switch (mode) {
        case SIQCommunicationModeChat: return @"CHAT";
        case SIQCommunicationModeCall: return @"CALL";
        case SIQCommunicationModeChatAndCall: return @"CHAT_AND_CALL";
        default: return nil;
    }
}

- (enum SIQCommunicationMode)parseCommunicationMode:(NSString *)mode {
    if ([mode isEqualToString:@"CALL"]) return SIQCommunicationModeCall;
    if ([mode isEqualToString:@"CHAT_AND_CALL"]) return SIQCommunicationModeChatAndCall;
    if ([mode isEqualToString:@"NONE"]) return SIQCommunicationModeNone;
    return SIQCommunicationModeChat;
}

// iOS has no single bulk "setAttributes(object)" API like Android's builder-lambda
// (ZohoSalesIQ.Conversation.setAttributes); instead it exposes one setter per field
// (setName:/setDisplayPicture:/setAdditionalInfo:/setDepartment:). This flattens the same
// attrs payload onto those individual setters — same data, no invented behavior.
- (void)setAttributes:(CDVInvokedUrlCommand*)command{
    id attributesArg = command.arguments.count > 0 ? [command.arguments objectAtIndex:0] : nil;
    [self applyConversationAttributes:attributesArg];
}

// Sets { name, additionalInfo, displayPicture, departments } on the native Conversation. Each
// department is a department name or a { id, name, communicationMode } object.
- (void)applyConversationAttributes:(id)attributesArg {
    if (![attributesArg isKindOfClass:[NSDictionary class]]) {
        return;
    }
    NSDictionary *attributes = attributesArg;

    NSString *name = [self stringFromValue:attributes[@"name"]];
    if (name != nil) {
        [[ZohoSalesIQ Conversation] setName:name];
    }
    NSString *additionalInfo = [self stringFromValue:attributes[@"additionalInfo"]];
    if (additionalInfo != nil) {
        [[ZohoSalesIQ Conversation] setAdditionalInfo:additionalInfo];
    }
    NSString *displayPicture = [self stringFromValue:attributes[@"displayPicture"]];
    if (displayPicture != nil) {
        [[ZohoSalesIQ Conversation] setDisplayPicture:displayPicture];
    }
    id departmentsArg = attributes[@"departments"];
    if ([departmentsArg isKindOfClass:[NSArray class]]) {
        NSArray *departmentsArray = departmentsArg;
        NSMutableArray<SIQDepartment *> *departments = [NSMutableArray array];
        // Each entry is a department name or a { id, name, communicationMode } object.
        for (id entry in departmentsArray) {
            if ([entry isKindOfClass:[NSString class]]) {
                if ([entry length] > 0) {
                    [departments addObject:[[SIQDepartment alloc] initWithId:nil name:entry mode:SIQCommunicationModeChat]];
                }
                continue;
            }
            if (![entry isKindOfClass:[NSDictionary class]]) {
                continue;
            }
            NSDictionary *departmentDictionary = entry;
            id departmentId = departmentDictionary[@"id"];
            id departmentName = departmentDictionary[@"name"];
            id modeStr = departmentDictionary[@"communicationMode"];
            enum SIQCommunicationMode mode = [modeStr isKindOfClass:[NSString class]] ? [self parseCommunicationMode:modeStr] : SIQCommunicationModeChat;
            SIQDepartment *department = [[SIQDepartment alloc] initWithId:[self stringFromValue:departmentId]
                                                                       name:[self stringFromValue:departmentName]
                                                                       mode:mode];
            [departments addObject:department];
        }
        [[ZohoSalesIQ Conversation] setDepartment:departments];
    }
}

- (void)fetchDepartments:(CDVInvokedUrlCommand*)command{
    [[ZohoSalesIQ Conversation] getDepartments:^(id<SIQError> _Nullable error, NSArray<SIQDepartment *> * _Nonnull departments) {
        CDVPluginResult* pluginResult = nil;
        if (error != nil) {
            NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
        } else {
            NSMutableArray *departmentsArray = [self getDepartmentList:departments];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsArray:departmentsArray];
        }
        [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
    }];
}

//MARK:- HOMEPAGE APIs
- (void)setHomepageEnabled:(CDVInvokedUrlCommand*)command{
    BOOL enabled = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Homepage] setEnabled:enabled];
}

- (void)setHomepageWidgetVisibility:(CDVInvokedUrlCommand*)command{
    NSString *widget = [self stringArgument:command atIndex:0];
    BOOL visible = [self boolArgument:command atIndex:1 fallback:NO];
    enum SIQWidget widgetType = SIQWidgetChat;
    BOOL isValid = YES;
    if ([widget isEqualToString:@"HOMEPAGE_WIDGET_CHAT"]) widgetType = SIQWidgetChat;
    else if ([widget isEqualToString:@"HOMEPAGE_WIDGET_CALL"]) widgetType = SIQWidgetCall;
    else if ([widget isEqualToString:@"HOMEPAGE_WIDGET_ARTICLES"]) widgetType = SIQWidgetArticles;
    else if ([widget isEqualToString:@"HOMEPAGE_WIDGET_FAQS"]) widgetType = SIQWidgetFaq;
    else if ([widget isEqualToString:@"HOMEPAGE_WIDGET_PREVIOUS_CONVERSATION"]) widgetType = SIQWidgetPreviousConversation;
    else if ([widget isEqualToString:@"HOMEPAGE_WIDGET_IMAGE_CARD"]) widgetType = SIQWidgetImageCard;
    else if ([widget isEqualToString:@"HOMEPAGE_WIDGET_VIDEO_CARD"]) widgetType = SIQWidgetVideoCard;
    else isValid = NO;
    if (isValid) {
        [[ZohoSalesIQ Homepage] setVisibility:widgetType visible:visible];
    }
}

//MARK:- HELPCENTER APIs
- (void)helpCenterAsk:(CDVInvokedUrlCommand*)command{
    NSString *question = [self stringArgument:command atIndex:0];
    [[ZohoSalesIQ HelpCenter] ask:question completion:^(id<SIQError> _Nullable error, BOOL success) {
        CDVPluginResult* pluginResult = nil;
        if (error != nil) {
            NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
        } else {
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:success];
        }
        [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
    }];
}

//MARK:- STATUS GETTERS
- (void)getCommunicationMode:(CDVInvokedUrlCommand*)command{
    enum SIQCommunicationMode mode = [ZohoSalesIQ getCommunicationMode];
    NSString *modeString;
    switch (mode) {
        case SIQCommunicationModeCall: modeString = @"CALL"; break;
        case SIQCommunicationModeChatAndCall: modeString = @"CHAT_AND_CALL"; break;
        case SIQCommunicationModeNone: modeString = @"NONE"; break;
        case SIQCommunicationModeChat:
        default: modeString = @"CHAT"; break;
    }
    CDVPluginResult* pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsString:modeString];
    [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
}

//MARK:- MISC CONFIGURATION APIs
- (void)setThemeSource:(CDVInvokedUrlCommand*)command{
    // Android only — the iOS native SDK does not expose a setThemeSource API.
}

- (void)setUriScheme:(CDVInvokedUrlCommand*)command{
    // Android only: models an Android intent-filter <data> element. There is no equivalent
    // API in the iOS native SDK.
}

- (void)setSessionId:(CDVInvokedUrlCommand*)command{
    // A null session ID clears it. The SDK parameter is non-optional, so it gets an empty string.
    NSString *sessionId = [self stringArgument:command atIndex:0];
    [[ZohoSalesIQ Chat] setUserSessionID:sessionId ?: @""];
}

// iOS exposes configuration flags via a typed enum (updateConfigurationFlag(_:value:)),
// unlike Android's free-form System.setProperty(key, value) surface. The flag names and their
// MobilistenFlag values are the same as in the React Native iOS bridge. The Android-only keys
// are accepted and do nothing here (ADR-013), and an unknown key is logged and skipped. A flag
// takes effect only when it is under FLAGS in MobilistenConfiguration.plist.
- (void)updateConfiguration:(CDVInvokedUrlCommand*)command{
    NSString *key = [self stringArgument:command atIndex:0];
    NSDictionary *config = [self dictionaryArgument:command atIndex:1];
    id value = [config isKindOfClass:[NSDictionary class]] ? config[@"value"] : nil;
    if (value == nil || [value isKindOfClass:[NSNull class]]) {
        return;
    }

    enum MobilistenFlag flag = MobilistenFlagNeutralRatingDisabled;
    BOOL isValid = YES;
    if ([key isEqualToString:@"NeutralRatingDisabled"]) flag = MobilistenFlagNeutralRatingDisabled;
    else if ([key isEqualToString:@"TrackStorageSpace"]) flag = MobilistenFlagTrackStorageSpace;
    else if ([key isEqualToString:@"TrackAppInstalledTime"]) flag = MobilistenFlagTrackAppInstalledTime;
    else if ([key isEqualToString:@"TrackAppUpdatedTime"]) flag = MobilistenFlagTrackAppUpdatedTime;
    else if ([key isEqualToString:@"ShowEndSessionInInAppNotification"]) flag = MobilistenFlagShowEndSessionInAppNotification;
    else if ([key isEqualToString:@"ChatBotCarousalCardPropertiesOrientation"]) flag = MobilistenFlagInputCarouselCardOrientation;
    else if ([key isEqualToString:@"ChatBotCarousalCardImageVisibility"]) flag = MobilistenFlagShowInputCarouselCardImage;
    else if ([key isEqualToString:@"ChatFallbackDepartmentsOnReopenIfOffline"]) flag = MobilistenFlagFallbackDepartmentsOnReopenIfOffline;
    else if ([key isEqualToString:@"BypassCreditCardMaskingConsent"]) flag = MobilistenFlagHideCreditCardMaskingConsentAlert;
    else if ([key isEqualToString:@"IncludeVisitorInfoWithDisplayFields"]) flag = MobilistenFlagIncludeVisitorInfoInDisplayFields;
    else if ([key isEqualToString:@"SecretFieldsProviderTimeout"]) flag = MobilistenFlagGetSecretFieldsTimeout;
    else if ([key isEqualToString:@"DisplayFieldsProviderTimeout"]) flag = MobilistenFlagGetDisplayFieldsTimeout;
    else if ([key isEqualToString:@"EnableHomePageBackStackForChatInitiation"]) flag = MobilistenFlagDontNeedHomePageInStartFlow;
    else isValid = NO;

    if (isValid) {
        // The provider timeouts are in milliseconds, as on Android, and the iOS flags take seconds.
        if ((flag == MobilistenFlagGetSecretFieldsTimeout || flag == MobilistenFlagGetDisplayFieldsTimeout)
            && [value isKindOfClass:[NSNumber class]]) {
            value = @([value doubleValue] / 1000.0);
        }
        // The iOS flag is the inverse of the Android name: it leaves the homepage out of the start flow.
        if (flag == MobilistenFlagDontNeedHomePageInStartFlow && [value isKindOfClass:[NSNumber class]]) {
            value = @(![value boolValue]);
        }
        [ZohoSalesIQ updateConfigurationFlag:flag value:value];
    } else if ([@[@"ConnectionUIDelayDuration", @"StopAVLibraryInitialization",
                  @"FeedbackCardsDeletionExpiryDuration", @"ReplyEnabled", @"AllowTriggersInsideSDKChatWidget"] containsObject:key ?: @""]) {
        NSLog(@"ZohoSalesIQPlugin - %@ is supported only on Android", key);
    } else {
        NSLog(@"ZohoSalesIQPlugin - %@ is not a known configuration key", key);
    }
}

// Sets a provider timeout. JS passes milliseconds, as on Android, and the iOS flags take seconds.
- (void)setTimeout:(CDVInvokedUrlCommand*)command {
    NSString *type = [self stringArgument:command atIndex:0];
    NSNumber *millis = [self numberArgument:command atIndex:1];
    if (millis == nil) {
        return;
    }
    NSNumber *seconds = @([millis doubleValue] / 1000.0);
    if ([type isEqualToString:@"SECRET_FIELDS"]) {
        [ZohoSalesIQ updateConfigurationFlag:MobilistenFlagGetSecretFieldsTimeout value:seconds];
    } else if ([type isEqualToString:@"DISPLAY_FIELDS"]) {
        [ZohoSalesIQ updateConfigurationFlag:MobilistenFlagGetDisplayFieldsTimeout value:seconds];
    }
}

- (void)disablePush:(CDVInvokedUrlCommand*)command{
    // No Objective-C-visible ZohoSalesIQ.Notification.disablePush API was found on this
    // native SDK release's generated header for iOS (mirrors RN's iOS TODO stub for this
    // exact API). Documented no-op rather than a guess.
}

// Handles a delivered notification. From Mobilisten 11.1.0 this never opens the chat: a tap goes
// through handlePushNotificationAction.
- (void)processNotificationMessage:(CDVInvokedUrlCommand*)command{
    NSDictionary *extras = [self dictionaryArgument:command atIndex:0];
    if (extras != nil) {
        [ZohoSalesIQ processNotificationWithInfo:extras];
    }
}

// Handles the visitor's response to a notification: a tap (a nil or default action identifier) opens
// the chat, and Reply, Accept, and Decline run the matching SDK action. The SDK method must run on
// the main thread. Resolves when the SDK calls its completion.
- (void)handlePushNotificationAction:(CDVInvokedUrlCommand*)command{
    NSString *actionIdentifier = [self stringArgument:command atIndex:0];
    NSDictionary *userInfo = [self dictionaryArgument:command atIndex:1] ?: @{};
    NSString *responseText = [self stringArgument:command atIndex:2];
    dispatch_async(dispatch_get_main_queue(), ^{
        [ZohoSalesIQ handlePushNotificationActionWithActionIdentifier:actionIdentifier userInfo:userInfo responseText:responseText completion:^{
            [self sendOK:command];
        }];
    });
}

// Re-registers the device for push notifications. Maps to the native
// ZohoSalesIQ.reregisterPushNotification() (iOS-only; Android has no equivalent). Mirrors the
// Flutter/RN wrappers. Fire-and-forget (no plugin result is sent back).
- (void)reRegisterPush:(CDVInvokedUrlCommand*)command{
    [ZohoSalesIQ reregisterPushNotification];
}

// Registers this device's APNs push token so it receives SalesIQ chat push. Mirrors the
// Flutter/RN wrappers: a test device registers with the sandbox APNs environment, and any other
// device with production.
- (void)registerPush:(CDVInvokedUrlCommand*)command{
    id tokenArg = [self argument:command atIndex:0];
    NSString *token = [tokenArg isKindOfClass:[NSString class]] ? tokenArg : nil;
    if (token.length == 0) {
        [self sendError:command code:ERROR_PUSH_TOKEN_EMPTY message:@"The push token is empty"];
        return;
    }
    BOOL isTestDevice = [self boolArgument:command atIndex:1 fallback:NO];
    APNSMode mode = isTestDevice ? APNSModeSandbox : APNSModeProduction;
    [ZohoSalesIQ enablePush:token isTestDevice:isTestDevice mode:mode];
    [self sendOK:command];
}

- (void)getBadgeCount:(CDVInvokedUrlCommand*)command{
    // iOS has no separate badge count API. The unread message count is the same value, as in the
    // React Native wrapper.
    NSInteger unreadCount = [[ZohoSalesIQ Chat] getUnreadMessageCount];
    CDVPluginResult* pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsNSInteger:unreadCount];
    [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
}

//MARK:- CHAT ADDITIONS (setVisibility / initiateWithTrigger)
- (enum ChatComponent)getChatComponentByName:(NSString *)name isValid:(BOOL *)isValid {
    *isValid = YES;
    if ([name isEqualToString:@"OPERATOR_IMAGE"]) return ChatComponentAttenderImageInChat;
    if ([name isEqualToString:@"RATING"]) return ChatComponentRating;
    if ([name isEqualToString:@"FEEDBACK"]) return ChatComponentFeedback;
    if ([name isEqualToString:@"SCREENSHOT"]) return ChatComponentScreenshotOption;
    if ([name isEqualToString:@"PRE_CHAT_FORM"]) return ChatComponentPreChatForm;
    if ([name isEqualToString:@"VISITOR_NAME"]) return ChatComponentVisitorName;
    if ([name isEqualToString:@"EMAIL_TRANSCRIPT"]) return ChatComponentEmailTranscript;
    if ([name isEqualToString:@"FILE_SHARE"]) return ChatComponentFileSharing;
    if ([name isEqualToString:@"MEDIA_CAPTURE"]) return ChatComponentMediaCapture;
    if ([name isEqualToString:@"TAKE_PHOTO"]) return ChatComponentTakePhoto;
    if ([name isEqualToString:@"RECORD_VIDEO"]) return ChatComponentRecordVideo;
    if ([name isEqualToString:@"MEDIA_LIBRARY"]) return ChatComponentPhotoLibrary;
    if ([name isEqualToString:@"END"]) return ChatComponentEnd;
    if ([name isEqualToString:@"END_WHEN_IN_QUEUE"]) return ChatComponentEndWhenInQueue;
    if ([name isEqualToString:@"END_WHEN_BOT_CONNECTED"]) return ChatComponentEndWhenBotConnected;
    if ([name isEqualToString:@"END_WHEN_OPERATOR_CONNECTED"]) return ChatComponentEndWhenOperatorConnected;
    if ([name isEqualToString:@"REOPEN"]) return ChatComponentReopen;
    if ([name isEqualToString:@"CALL"]) return ChatComponentCallIcon;
    if ([name isEqualToString:@"FILE_SHARING_WHEN_BOT_CONNECTED"]) return ChatComponentAttachmentIconWhenBotConnected;
    if ([name isEqualToString:@"VOICE_NOTE_WHEN_BOT_CONNECTED"]) return ChatComponentVoiceNoteIconWhenBotConnected;
    *isValid = NO;
    return ChatComponentPreChatForm;
}

- (void)setChatComponentVisibility:(CDVInvokedUrlCommand*)command{
    NSString *componentName = [self stringArgument:command atIndex:0];
    BOOL visible = [self boolArgument:command atIndex:1 fallback:NO];
    BOOL isValid = NO;
    enum ChatComponent component = [self getChatComponentByName:componentName isValid:&isValid];
    if (isValid) {
        [[ZohoSalesIQ Chat] setVisibility:component visible:visible];
    }
}

// Chat.start(question, { customChatId, attributes }).
- (void)startNewChatWithAttributes:(CDVInvokedUrlCommand*)command{
    NSString *question = [self stringArgument:command atIndex:0];
    NSString *chatId = [self stringArgument:command atIndex:1];
    [self applyConversationAttributes:command.arguments.count > 2 ? [command.arguments objectAtIndex:2] : nil];
    [[ZohoSalesIQ Chat] startWithQuestion:question ?: @"" chatID:chatId department:nil secretFields:nil completion:^(id<SIQError> _Nullable error, SIQVisitorChat * _Nullable chat) {
        [self sendConversationResult:command error:error chat:chat];
    }];
}

// Chat.startWithTrigger(actionName, { customChatId, attributes }).
- (void)startNewChatWithTriggerAttributes:(CDVInvokedUrlCommand*)command{
    NSString *actionName = [self stringArgument:command atIndex:0];
    NSString *chatId = [self stringArgument:command atIndex:1];
    [self applyConversationAttributes:command.arguments.count > 2 ? [command.arguments objectAtIndex:2] : nil];
    [[ZohoSalesIQ Chat] startWithTriggerWithActionName:actionName ?: @"" chatID:chatId department:nil secretFields:nil completion:^(id<SIQError> _Nullable error, SIQVisitorChat * _Nullable chat) {
        [self sendConversationResult:command error:error chat:chat];
    }];
}

// Resolves with the chat as a SalesIQChatConversation, or with no value when the SDK returns none.
- (void)sendConversationResult:(CDVInvokedUrlCommand*)command error:(id<SIQError> _Nullable)error chat:(SIQVisitorChat * _Nullable)chat {
    CDVPluginResult *pluginResult = nil;
    if (error != nil) {
        pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:[self getSIQErrorObject:error]];
    } else if (chat != nil) {
        pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsDictionary:[self getConversationObject:chat]];
    } else {
        pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK];
    }
    [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
}

// Returns the stored handler of a chat action, or nil. objectForKey: is used instead of
// valueForKey:, which treats a key that starts with "@" as a collection operator.
- (SIQActionHandler * _Nullable)actionHandlerForUUID:(NSString * _Nullable)uuid {
    id handler = uuid != nil ? [actionDictionary objectForKey:uuid] : nil;
    return [handler isKindOfClass:[SIQActionHandler class]] ? handler : nil;
}

// MARK:- Argument helpers
// cordova.js sends the arguments as JSON, so a JS null or undefined arrives as NSNull and a JS
// number as NSNumber. Cordova does not catch an exception that an action throws, so an action
// that assumes the class of an argument crashes the app. Every action reads its arguments through
// these helpers instead.

// Returns the argument at the index, or nil when it is missing or null.
- (id _Nullable)argument:(CDVInvokedUrlCommand*)command atIndex:(NSUInteger)index {
    id argument = command.arguments.count > index ? [command.arguments objectAtIndex:index] : nil;
    return argument == [NSNull null] ? nil : argument;
}

// Returns a string for a string, or for a number in the form that JS toString() gives (as the
// Android bridge does), and nil for anything else.
- (NSString * _Nullable)stringFromValue:(id _Nullable)value {
    if ([value isKindOfClass:[NSString class]]) {
        return value;
    }
    if ([value isKindOfClass:[NSNumber class]]) {
        if (CFGetTypeID((__bridge CFTypeRef)value) == CFBooleanGetTypeID()) {
            return [value boolValue] ? @"true" : @"false";
        }
        return [value stringValue];
    }
    return nil;
}

// Returns a number for a number or a numeric string, and nil for anything else. Strings are parsed
// with the POSIX locale, so "12.5" reads the same on every device locale.
- (NSNumber * _Nullable)numberFromValue:(id _Nullable)value {
    if ([value isKindOfClass:[NSNumber class]]) {
        return value;
    }
    if ([value isKindOfClass:[NSString class]]) {
        NSNumberFormatter *formatter = [[NSNumberFormatter alloc] init];
        formatter.locale = [NSLocale localeWithLocaleIdentifier:@"en_US_POSIX"];
        formatter.numberStyle = NSNumberFormatterDecimalStyle;
        return [formatter numberFromString:value];
    }
    return nil;
}

// Returns the string entries of an array, or nil when the value is not an array.
- (NSArray<NSString *> * _Nullable)stringArrayFromValue:(id _Nullable)value {
    if (![value isKindOfClass:[NSArray class]]) {
        return nil;
    }
    NSMutableArray<NSString *> *strings = [NSMutableArray array];
    for (id entry in (NSArray *)value) {
        NSString *string = [self stringFromValue:entry];
        if (string != nil) {
            [strings addObject:string];
        }
    }
    return strings;
}

// Returns the argument as a string (see stringFromValue:), or nil.
- (NSString * _Nullable)stringArgument:(CDVInvokedUrlCommand*)command atIndex:(NSUInteger)index {
    return [self stringFromValue:[self argument:command atIndex:index]];
}

// Returns the argument as a BOOL, or the fallback when it is missing, null, or not a boolean.
- (BOOL)boolArgument:(CDVInvokedUrlCommand*)command atIndex:(NSUInteger)index fallback:(BOOL)fallback {
    return [self boolFromArgument:[self argument:command atIndex:index] fallback:fallback];
}

// Returns the argument as a number (see numberFromValue:), or nil.
- (NSNumber * _Nullable)numberArgument:(CDVInvokedUrlCommand*)command atIndex:(NSUInteger)index {
    return [self numberFromValue:[self argument:command atIndex:index]];
}

// Returns the argument when it is a dictionary, and nil otherwise.
- (NSDictionary * _Nullable)dictionaryArgument:(CDVInvokedUrlCommand*)command atIndex:(NSUInteger)index {
    id argument = [self argument:command atIndex:index];
    return [argument isKindOfClass:[NSDictionary class]] ? argument : nil;
}

// Returns the argument when it is an array, and nil otherwise.
- (NSArray * _Nullable)arrayArgument:(CDVInvokedUrlCommand*)command atIndex:(NSUInteger)index {
    id argument = [self argument:command atIndex:index];
    return [argument isKindOfClass:[NSArray class]] ? argument : nil;
}

// Returns a URL for a string: a file URL for a plain path, and a parsed URL otherwise. Returns nil
// for an empty or invalid string, because the SDK's URL parameters must never receive nil.
- (NSURL * _Nullable)urlFromString:(NSString * _Nullable)string {
    if (string.length == 0) {
        return nil;
    }
    if ([string hasPrefix:@"/"]) {
        return [NSURL fileURLWithPath:string];
    }
    NSURL *url = [NSURL URLWithString:string];
    if (url == nil) {
        // Before iOS 17, URLWithString: rejects unescaped characters such as spaces.
        NSString *escaped = [string stringByAddingPercentEncodingWithAllowedCharacters:[NSCharacterSet URLFragmentAllowedCharacterSet]];
        url = escaped != nil ? [NSURL URLWithString:escaped] : nil;
    }
    return url;
}

- (void)dismissUI:(CDVInvokedUrlCommand*)command{
    if (!isSDKUIAvailable) {
        return;
    }
    [ZohoSalesIQ dismissUI];
}

- (void)hideChatQueueTime:(CDVInvokedUrlCommand*)command {
    BOOL hide = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Chat] hideQueueTime:hide];
}

- (void)setLauncherMinimumPressDuration:(CDVInvokedUrlCommand*)command {
    NSInteger duration = [[self numberArgument:command atIndex:0] integerValue];
    if (duration >= 0) {
        CGFloat seconds = (CGFloat)duration / 1000.0;
        [[ZohoSalesIQ Launcher] minimumPressDuration:seconds];
    }
}

- (void)refreshLauncher:(CDVInvokedUrlCommand*)command {
    [ZohoSalesIQ refreshLauncher];
}

- (void)registerLocalizationFile:(CDVInvokedUrlCommand*)command {
    NSString *fileName = [self stringArgument:command atIndex:0];
    if(fileName != nil){
        [ZohoSalesIQ registerLocalizationFileWith:fileName];
    }
}

- (void)setNotificationActionSource:(CDVInvokedUrlCommand*)command {
    NSString *action = [self stringArgument:command atIndex:0];
    if([action isEqual: ACTION_SOURCE_APP]){
        [[ZohoSalesIQ Notification] setActionWith: ActionSourceApp];
    }else if ([action  isEqual: ACTION_SOURCE_SDK]){
        [[ZohoSalesIQ Notification] setActionWith: ActionSourceSdk];
    }
}

- (void)isSDKMessage:(CDVInvokedUrlCommand*)command {
    NSDictionary *payload = [self dictionaryArgument:command atIndex:0];
    CDVPluginResult* pluginResult = nil;
    if ([ZohoSalesIQ isMobilistenNotification: payload]) {
        pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:YES];
        [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
    } else {
        pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:NO];
        [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
    }
}

- (void)getNotificationPayload:(CDVInvokedUrlCommand*)command {
    NSDictionary *payload = [self dictionaryArgument:command atIndex:0];
    [[ZohoSalesIQ Notification] getPayload:payload completion:^(SalesIQNotificationPayload * _Nullable completionObject) {
        NSMutableDictionary *resultMap = [NSMutableDictionary dictionary];
        CDVPluginResult* pluginResult = nil;
        if (completionObject != nil) {
            if ([completionObject isKindOfClass:[SalesIQChatNotificationPayload class]]) {
                SalesIQChatNotificationPayload *chatPayload = (SalesIQChatNotificationPayload *)completionObject;
                resultMap[@"type"] = PAYLOAD_CHAT;
                resultMap[@"payload"] = [chatPayload toDictionary];
            } else if ([completionObject isKindOfClass:[SalesIQEndChatNotificationPayload class]]) {
                SalesIQEndChatNotificationPayload *endChatPayload = (SalesIQEndChatNotificationPayload *)completionObject;
                resultMap[@"type"] = PAYLOAD_END_CHAT;
                resultMap[@"payload"] = [endChatPayload toDictionary];
            } else if ([completionObject isKindOfClass:[SalesIQVisitorHistoryNotificationPayload class]]) {
                SalesIQVisitorHistoryNotificationPayload *visitorHistoryPayload = (SalesIQVisitorHistoryNotificationPayload *)completionObject;
                resultMap[@"type"] = PAYLOAD_VISITOR_HISTORY;
                resultMap[@"payload"] = [visitorHistoryPayload toDictionary];
            }
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsDictionary:resultMap];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        } else {
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:[self getErrorDictionaryWithCode:ERROR_NOT_SALESIQ_NOTIFICATION message:@"Not a SalesIQ notification payload"]];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

//MARK:- KNOWLEGEBASE APIs
// Maps a JS resource type to the native one. Returns NO for an unknown or missing type.
- (BOOL)resourceTypeFromString:(NSString * _Nullable)type resourceType:(enum SIQResourceType *)resourceType {
    if ([type isEqualToString:RESOURCE_ARTICLES]) {
        *resourceType = SIQResourceTypeArticles;
        return YES;
    }
    if ([type isEqualToString:RESOURCE_FAQS]) {
        *resourceType = SIQResourceTypeFaqs;
        return YES;
    }
    return NO;
}

// The same error as on Android for a resource type that is not RESOURCE_ARTICLES or RESOURCE_FAQS.
- (void)sendInvalidResourceTypeError:(CDVInvokedUrlCommand*)command {
    [self sendError:command code:ERROR_INVALID_RESOURCE_TYPE message:@"Invalid resource type"];
}

- (void)isKnowledgeBaseEnabled: (CDVInvokedUrlCommand*)command {
    NSString *type = [self stringArgument:command atIndex:0];
    enum SIQResourceType resourceType;
    if (![self resourceTypeFromString:type resourceType:&resourceType]) {
        [self sendInvalidResourceTypeError:command];
        return;
    }
    BOOL knowledgebaseEnabled = [[ZohoSalesIQ KnowledgeBase] isEnabled:resourceType];
    CDVPluginResult* pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:knowledgebaseEnabled];
    [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
}

- (void)setKnowledgeBaseRecentlyViewedCount:(CDVInvokedUrlCommand*)command{
    NSInteger limit = [[self numberArgument:command atIndex:0] integerValue];
    [[ZohoSalesIQ KnowledgeBase] setRecentShowLimit:limit];
}

- (void)setKnowledgeBaseVisibility:(CDVInvokedUrlCommand*)command{
    NSString *type = [self stringArgument:command atIndex:0];
    BOOL enable = [self boolArgument:command atIndex:1 fallback:NO];
    enum SIQResourceType resourceType;
    if ([self resourceTypeFromString:type resourceType:&resourceType]) {
        [[ZohoSalesIQ KnowledgeBase] setVisibility:resourceType enable: enable];
    }
}

- (void)categorizeKnowledgeBase:(CDVInvokedUrlCommand*)command{
    NSString *type = [self stringArgument:command atIndex:0];
    BOOL enable = [self boolArgument:command atIndex:1 fallback:NO];
    enum SIQResourceType resourceType;
    if ([self resourceTypeFromString:type resourceType:&resourceType]) {
        [[ZohoSalesIQ KnowledgeBase] categorize:resourceType enable:enable];
    }
}

- (void)combineKnowledgeBaseDepartments:(CDVInvokedUrlCommand*)command{
    NSString *type = [self stringArgument:command atIndex:0];
    BOOL enable = [self boolArgument:command atIndex:1 fallback:NO];
    enum SIQResourceType resourceType;
    if ([self resourceTypeFromString:type resourceType:&resourceType]) {
        [[ZohoSalesIQ KnowledgeBase] combineDepartments:resourceType enable:enable];
    }
}

- (void)getKnowledgeBaseResourceDepartments:(CDVInvokedUrlCommand*)command{
    [[ZohoSalesIQ KnowledgeBase] getResourceDepartmentsWithCompletion:^(id<SIQError> _Nullable error, NSArray<SIQResourceDepartment *> * _Nullable departments) {
        CDVPluginResult* pluginResult = nil;
        if (departments != nil) {
            NSMutableArray *departmentsArray = [NSMutableArray array];
            for (SIQResourceDepartment *department in departments) {
                NSMutableDictionary *departmentDict = [NSMutableDictionary dictionary];
                departmentDict[@"id"] = department.id;
                departmentDict[@"name"] = department.name;
                [departmentsArray addObject:departmentDict];
            }
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsArray:departmentsArray];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        } else {
            NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

- (void)openKnowledgeBase:(CDVInvokedUrlCommand*)command{
    NSString *type = [self stringArgument:command atIndex:0];
    NSString *articleID = [self stringArgument:command atIndex:1];

    if (articleID.length == 0) {
        [self sendError:command code:ERROR_INVALID_ARGUMENTS message:@"Invalid arguments for openKnowledgeBase: the resource ID is missing"];
        return;
    }
    enum SIQResourceType resourceType;
    if (![self resourceTypeFromString:type resourceType:&resourceType]) {
        [self sendInvalidResourceTypeError:command];
        return;
    }
    [[ZohoSalesIQ KnowledgeBase] open:resourceType id:articleID completion:^(BOOL success, id<SIQError> _Nullable error) {
        if (error != nil) {
            NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
            CDVPluginResult* pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        } else {
            CDVPluginResult* pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:YES];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

- (void)getKnowledgeBaseSingleResource:(CDVInvokedUrlCommand*)command{
    NSString *type = [self stringArgument:command atIndex:0];
    NSString *articleID = [self stringArgument:command atIndex:1];

    if (articleID.length == 0) {
        [self sendError:command code:ERROR_INVALID_ARGUMENTS message:@"Invalid arguments for getKnowledgeBaseSingleResource: the resource ID is missing"];
        return;
    }
    enum SIQResourceType resourceType;
    if (![self resourceTypeFromString:type resourceType:&resourceType]) {
        [self sendInvalidResourceTypeError:command];
        return;
    }
    [[ZohoSalesIQ KnowledgeBase] getSingleResource:resourceType id:articleID completion:^(BOOL success, id<SIQError> _Nullable error, SIQKnowledgeBaseResource * _Nullable resource) {
        CDVPluginResult* pluginResult = nil;
        if (error != nil) {
            NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        } else {
            NSMutableDictionary *resourceObject = [self getResourceObject:resource type:resourceType];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsDictionary:resourceObject];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

- (void)getKnowledgeBaseResources:(CDVInvokedUrlCommand*)command{
    NSString *type = [self stringArgument:command atIndex:0];
    NSString *departmentId = [self stringArgument:command atIndex:1];
    NSString *parentCategoryId = [self stringArgument:command atIndex:2];
    // A null page or limit falls back to the JS defaults.
    NSNumber *pageArgument = [self numberArgument:command atIndex:3];
    NSNumber *limitArgument = [self numberArgument:command atIndex:4];
    int page = pageArgument != nil ? [pageArgument intValue] : 1;
    int limit = limitArgument != nil ? [limitArgument intValue] : 99;
    NSString *searchKey = [self stringArgument:command atIndex:5];

    enum SIQResourceType resourceType;
    if (![self resourceTypeFromString:type resourceType:&resourceType]) {
        [self sendInvalidResourceTypeError:command];
        return;
    }
    [[ZohoSalesIQ KnowledgeBase] getResources:resourceType departmentId:departmentId parentCategoryId:parentCategoryId searchKey:searchKey page:page limit:limit completion:^(BOOL success, id<SIQError> _Nullable error, NSArray<SIQKnowledgeBaseResource *> * _Nullable resources, BOOL moreDataAvailable) {
        CDVPluginResult* pluginResult = nil;
        NSNumber *available = [NSNumber numberWithBool:moreDataAvailable];
        if (error != nil) {
            NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        } else {
            NSMutableArray *resourceObject = [self getResourceList:resources type:resourceType];
            NSDictionary *resultDict = @{@"resources": resourceObject, @"moreDataAvailable": available};
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsDictionary:resultDict];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

- (void)getKnowledgeBaseCategories:(CDVInvokedUrlCommand*)command {
    NSString *type = [self stringArgument:command atIndex:0];
    NSString *departmentId = [self stringArgument:command atIndex:1];
    NSString *parentCategoryId = [self stringArgument:command atIndex:2];

    enum SIQResourceType resourceType;
    if (![self resourceTypeFromString:type resourceType:&resourceType]) {
        [self sendInvalidResourceTypeError:command];
        return;
    }
    [[ZohoSalesIQ KnowledgeBase] getCategories:resourceType departmentId:departmentId parentCategoryId:parentCategoryId completion:^(BOOL success, id<SIQError> _Nullable error, NSArray<SIQKnowledgeBaseCategory *> * _Nullable categories) {
        CDVPluginResult* pluginResult = nil;
        if (error != nil) {
            NSMutableDictionary *errorDictionary = [self getSIQErrorObject:error];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:errorDictionary];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        } else {
            NSMutableArray *resourceObject = [self getCategoryList:categories];
            pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsArray:resourceObject];
            [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
        }
    }];
}

//MARK:- Feedback APIs
- (void)showChatFeedbackAfterSkip:(CDVInvokedUrlCommand*)command{
    BOOL skip = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Chat] showFeedbackAfterSkip:skip];
}

- (void)showChatFeedbackUpTo:(CDVInvokedUrlCommand*)command{
    NSInteger duration = [[self numberArgument:command atIndex:0] integerValue];
    [[ZohoSalesIQ Chat] showFeedbackWithUptoDuration: duration];
}

- (void)isChatEnabled:(CDVInvokedUrlCommand*)command{
    BOOL chatEnabled = [[ZohoSalesIQ Chat] isEnabled];
    CDVPluginResult* pluginResult = nil;
    pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK messageAsBool:chatEnabled];
    [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
}

//MARK:- Launcher APIs
- (void)setLauncherVisibilityMode:(CDVInvokedUrlCommand*)command{
    NSString *mode = [self stringArgument:command atIndex:0];
    if ([mode isEqualToString: LAUNCHER_VISIBILITY_MODE_ALWAYS]) {
        [[ZohoSalesIQ Launcher] show:VisibilityModeAlways];
    } else if ([mode isEqualToString: LAUNCHER_VISIBILITY_MODE_NEVER]) {
        [[ZohoSalesIQ Launcher] show:VisibilityModeNever];
    } else if ([mode isEqualToString: LAUNCHER_VISIBILITY_MODE_WHEN_ACTIVE_CHAT]) {
        [[ZohoSalesIQ Launcher] show:VisibilityModeWhenActiveChat];
    }
}

- (void)setVisibilityModeToCustomLauncher:(CDVInvokedUrlCommand*)command{
    NSString *mode = [self stringArgument:command atIndex:0];
    if ([mode isEqualToString: LAUNCHER_VISIBILITY_MODE_ALWAYS]) {
        [[ZohoSalesIQ Launcher] setVisibilityModeToCustomLauncher:VisibilityModeAlways];
    } else if ([mode isEqualToString: LAUNCHER_VISIBILITY_MODE_NEVER]) {
        [[ZohoSalesIQ Launcher] setVisibilityModeToCustomLauncher:VisibilityModeNever];
    } else if ([mode isEqualToString: LAUNCHER_VISIBILITY_MODE_WHEN_ACTIVE_CHAT]) {
        [[ZohoSalesIQ Launcher] setVisibilityModeToCustomLauncher:VisibilityModeWhenActiveChat];
    }
}

- (void)enableLauncherDragToDismiss:(CDVInvokedUrlCommand*)command{
    BOOL enable = [self boolArgument:command atIndex:0 fallback:NO];
    [[ZohoSalesIQ Launcher] enableDragToDismiss:enable];
}


//MARK:- INTERNAL HELPER METHODS

// Resolves a JS call that has no result value. Every action settles its callback exactly once, so
// the JavaScript Promise (or success callback) never stays pending.
- (void)sendOK:(CDVInvokedUrlCommand*)command {
    CDVPluginResult *pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_OK];
    [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
}

// Rejects a JS call with the { code, message } shape every other error uses.
- (void)sendError:(CDVInvokedUrlCommand*)command code:(NSInteger)code message:(NSString *)message {
    CDVPluginResult *pluginResult = [CDVPluginResult resultWithStatus:CDVCommandStatus_ERROR messageAsDictionary:[self getErrorDictionaryWithCode:code message:message]];
    [[self commandDelegate] sendPluginResult:pluginResult callbackId:command.callbackId];
}

// A JS null or an omitted argument arrives as NSNull, which does not respond to boolValue.
- (BOOL)boolFromArgument:(id)argument fallback:(BOOL)fallback {
    if ([argument isKindOfClass:[NSNumber class]] || [argument isKindOfClass:[NSString class]]) {
        return [argument boolValue];
    }
    return fallback;
}

- (void)stringByEvaluatingJavaScriptFromString:(NSString *)script {
    // The SDK may fire events (e.g. agentsOnline) from a background or concurrent queue. Cordova's
    // evalJs: runs the script through the app's web view engine on the main thread, so the plugin
    // never touches a web view class itself (no UIWebView reference, and no WebKit main-thread
    // assertion when an event arrives off the main thread).
    [self.commandDelegate evalJs:script];
}

- (void)sendEvent:(NSString*)name body:(id)body {
    // The arguments travel as a JSON array, so quotes, new lines, backticks and "${...}" in chat text
    // reach JS unchanged and are never evaluated as code. Dictionaries and arrays are sent as JSON
    // strings, which the JS side parses (parseResult).
    id payload = body;
    if ([name isEqualToString:HANDLE_CUSTOM_LAUNCHER_VISIBILITY]) {
        payload = @([body boolValue]);
    } else if ([body isKindOfClass:[NSDictionary class]] || [body isKindOfClass:[NSArray class]]) {
        NSData *bodyData = [NSJSONSerialization isValidJSONObject:body] ? [NSJSONSerialization dataWithJSONObject:body options:0 error:NULL] : nil;
        payload = bodyData != nil ? [[NSString alloc] initWithData:bodyData encoding:NSUTF8StringEncoding] : nil;
    } else if (body != nil && ![body isKindOfClass:[NSString class]] && ![body isKindOfClass:[NSNumber class]]) {
        payload = [body description];
    }
    NSArray *arguments = payload != nil ? @[name ?: @"", payload] : @[name ?: @""];
    NSData *argumentsData = [NSJSONSerialization dataWithJSONObject:arguments options:0 error:NULL];
    if (argumentsData == nil) {
        return;
    }
    NSString *argumentsJSON = [[NSString alloc] initWithData:argumentsData encoding:NSUTF8StringEncoding];
    NSString *script = [NSString stringWithFormat:@"%@.sendEventToJs.apply(null, %@)", serviceName, argumentsJSON];
    [self stringByEvaluatingJavaScriptFromString:script];
}

- (NSMutableDictionary *)getChatActionArguments: (SIQChatActionArguments*)arguments withID:(NSString*)actionID actionName:(NSString*)actionName
{
    NSMutableDictionary *argumentsDict = [NSMutableDictionary dictionary];
    if([arguments elementID] != nil){
        NSString *elementID = [arguments elementID];
        [argumentsDict setObject:elementID forKey:@"elementID"];
    }
    [argumentsDict setObject:actionName forKey:@"clientActionName"];
    if([arguments identifier] != nil){
        NSString *identifier = [arguments identifier];
        [argumentsDict setObject:identifier forKey:@"name"];
    }
    if([arguments label] != nil){
        NSString *label = [arguments label];
        [argumentsDict setObject:label forKey:@"label"];
    }
    [argumentsDict setObject:actionID forKey:@"uuid"];
    return argumentsDict;
}

- (NSMutableDictionary *)getErrorObject: (NSError*) error{
    NSMutableDictionary *errorDict = [NSMutableDictionary dictionary];
    NSInteger code = [error code];
    NSString* message = [error localizedDescription];
    [errorDict setObject: @(code)  forKey: @"code"];
    [errorDict setObject: message  forKey: @"message"];
    return errorDict;
}

- (NSMutableDictionary *)getSIQErrorObject:(id<SIQError>)siqError {
    NSMutableDictionary *errorDictionary = [NSMutableDictionary dictionary];
    [errorDictionary setObject:@(siqError.code) forKey:@"code"];
    [errorDictionary setObject:siqError.message forKey:@"message"];
    return errorDictionary;
}

- (NSMutableDictionary *)prepareResourceInformation:(enum SIQResourceType)type resource:(SIQKnowledgeBaseResource * _Nullable)resource {
    NSMutableDictionary *resourceInformation = [NSMutableDictionary dictionary];
    NSMutableDictionary *resourceObject = [self getResourceObject:resource type:type];
    
    if (resourceObject != nil) {
        [resourceInformation setObject:resourceObject forKey:@"resource"];
    }
    
    if (type == SIQResourceTypeArticles) {
        [resourceInformation setObject:RESOURCE_ARTICLES forKey:@"type"];
    } else if (type == SIQResourceTypeFaqs) {
        [resourceInformation setObject:RESOURCE_FAQS forKey:@"type"];
    }
    
    return resourceInformation;
}

- (NSMutableArray *)getResourceList: (NSArray<SIQKnowledgeBaseResource *> *) resources type:(enum SIQResourceType)type {
    NSMutableArray *resourceArray = [NSMutableArray array];
    
    NSInteger i = 0;
    for (SIQKnowledgeBaseResource *resource in resources){
        NSMutableDictionary *resourceDict = [NSMutableDictionary dictionary];
        resourceDict = [self getResourceObject:resource type:type];
        [resourceArray insertObject:resourceDict atIndex:i];
        i = i + 1;
    }
    return resourceArray;
}

- (NSMutableArray *)getCategoryList: (NSArray<SIQKnowledgeBaseCategory *> *) categories
{
    NSMutableArray *categoryArray = [NSMutableArray array];
    
    NSInteger i = 0;
    for (SIQKnowledgeBaseCategory *category in categories){
        NSMutableDictionary *categoryDict = [NSMutableDictionary dictionary];
        categoryDict = [self getCategoryObject:category];
        [categoryArray insertObject:categoryDict atIndex:i];
        i = i + 1;
    }
    return categoryArray;
}

- (NSMutableDictionary *)getCategoryObject: (SIQKnowledgeBaseCategory*)category {
    NSMutableDictionary *categoryDictionary = [NSMutableDictionary dictionary];
    if([category id] != nil) {
        NSString *categoryID = [category id];
        [categoryDictionary setObject: categoryID  forKey: @"id"];
        
        if ([category name] != nil) {
            [categoryDictionary setObject: [category name]  forKey: @"name"];
        }
        if ([category departmentId] != nil) {
            [categoryDictionary setObject: [category departmentId]  forKey: @"departmentId"];
        }
        // As in Android's ResourceCategory, a count, children count, or order that is not available is -1.
        [categoryDictionary setObject: [category count] ?: @(-1)  forKey: @"count"];
        [categoryDictionary setObject: [category childrenCount] ?: @(-1)  forKey: @"childrenCount"];
        [categoryDictionary setObject: [category order] ?: @(-1)  forKey: @"order"];
        if ([category parentCategoryId] != nil) {
            [categoryDictionary setObject: [category parentCategoryId]  forKey: @"parentCategoryId"];
        }
        if ([category resourceModifiedTime] != nil) {
            [categoryDictionary setObject: [self millisecondsFromDate:[category resourceModifiedTime]] forKey: @"resourceModifiedTime"];
        }
    }
    return categoryDictionary;
}

// Times are sent in milliseconds since the epoch, the same as on Android.
- (NSNumber *)millisecondsFromDate:(NSDate *)date {
    return @((long long)llround([date timeIntervalSince1970] * 1000));
}

// A Knowledge Base resource in the shape of Android's Resource sealed class: an ARTICLE with title and
// content, or an FAQ with title, defaultQuestion, and answer. iOS gives an FAQ's question in title and
// its answer in content, and has no other wordings of the question (Android's questions).
- (NSMutableDictionary *)getResourceObject: (SIQKnowledgeBaseResource*)resource type:(enum SIQResourceType)type {
    NSMutableDictionary *resourceDictionary = [NSMutableDictionary dictionary];
    if([resource id] != nil){
        BOOL isFaq = type == SIQResourceTypeFaqs;
        [resourceDictionary setObject: isFaq ? @"FAQ" : @"ARTICLE" forKey: @"type"];
        [resourceDictionary setObject: [resource id]  forKey: @"id"];
        
        if ([resource category] != nil) {
            NSMutableDictionary *resourceCategory = [NSMutableDictionary dictionary];
            if ([[resource category] id] != nil) {
                [resourceCategory setObject: [[resource category] id]  forKey: @"id"];
            }
            if ([[resource category] name] != nil) {
                [resourceCategory setObject: [[resource category] name]  forKey: @"name"];
            }
            [resourceDictionary setObject: resourceCategory  forKey: @"category"];
        }
        
        if ([resource title] != nil) {
            [resourceDictionary setObject: [resource title]  forKey: @"title"];
            if (isFaq) {
                [resourceDictionary setObject: [resource title]  forKey: @"defaultQuestion"];
            }
        }
        
        if ([resource departmentId] != nil) {
            [resourceDictionary setObject: [resource departmentId]  forKey: @"departmentId"];
        }
        
        if ([resource language] != nil) {
            NSMutableDictionary *resourceLanguage = [NSMutableDictionary dictionary];
            if ([[resource language] id] != nil) {
                [resourceLanguage setObject: [[resource language] id]  forKey: @"id"];
            }
            if ([[resource language] code] != nil) {
                [resourceLanguage setObject: [[resource language] code]  forKey: @"code"];
            }
            [resourceDictionary setObject: resourceLanguage  forKey: @"language"];
        }
        
        if ([resource creator] != nil) {
            [resourceDictionary setObject: [self getResourceUserObject:[resource creator]]  forKey: @"creator"];
        }
        
        if ([resource modifier] != nil) {
            [resourceDictionary setObject: [self getResourceUserObject:[resource modifier]]  forKey: @"modifier"];
        }
        
        if ([resource createdTime] != nil) {
            [resourceDictionary setObject: [self millisecondsFromDate:[resource createdTime]] forKey: @"createdTime"];
        }
        
        if ([resource modifiedTime] != nil) {
            [resourceDictionary setObject: [self millisecondsFromDate:[resource modifiedTime]] forKey: @"modifiedTime"];
        }
        
        if ([resource publicUrl] != nil) {
            [resourceDictionary setObject: [resource publicUrl]  forKey: @"publicUrl"];
        }
        
        if ([resource stats] != nil) {
            // As in Android's Resource.Stats, a count that is not available is -1.
            NSMutableDictionary *resourceStats = [NSMutableDictionary dictionary];
            [resourceStats setObject: [[resource stats] liked] ?: @(-1)  forKey: @"liked"];
            [resourceStats setObject: [[resource stats] disliked] ?: @(-1)  forKey: @"disliked"];
            [resourceStats setObject: [[resource stats] used] ?: @(-1)  forKey: @"used"];
            [resourceStats setObject: [[resource stats] viewed] ?: @(-1)  forKey: @"viewed"];
            [resourceDictionary setObject: resourceStats  forKey: @"stats"];
        }
        
        if ([resource content] != nil) {
            [resourceDictionary setObject: [resource content]  forKey: isFaq ? @"answer" : @"content"];
        }
        
        SIQArticleRatedType ratedType = [resource ratedType];
        if (ratedType == SIQArticleRatedTypeLiked) {
            [resourceDictionary setObject: @"liked" forKey:@"ratedType"];
        }
        if (ratedType == SIQArticleRatedTypeDisliked) {
            [resourceDictionary setObject: @"disliked" forKey:@"ratedType"];
        }
        
    }
    return resourceDictionary;
}

// A person linked to a resource, in the shape of Android's Resource.User.
- (NSMutableDictionary *)getResourceUserObject:(SIQArticleUser *)user {
    NSMutableDictionary *userDictionary = [NSMutableDictionary dictionary];
    if ([user id] != nil) {
        [userDictionary setObject: [user id]  forKey: @"id"];
    }
    if ([user name] != nil) {
        [userDictionary setObject: [user name]  forKey: @"name"];
    }
    if ([user email] != nil) {
        [userDictionary setObject: [user email]  forKey: @"email"];
    }
    if ([user displayName] != nil) {
        [userDictionary setObject: [user displayName]  forKey: @"displayName"];
    }
    if ([user imageUrl] != nil) {
        [userDictionary setObject: [user imageUrl]  forKey: @"imageUrl"];
    }
    return userDictionary;
}

// The legacy chat object that chat events, Chat.get(), and the Chat.start overloads with a
// department deliver to JS. It matches the Android bridge and the React Native SalesIQChat.
- (NSMutableDictionary *)getChatObject: (SIQVisitorChat*) chat
{
    NSMutableDictionary *chatDict = [NSMutableDictionary dictionary];
    if([chat referenceID] != nil){
        
        NSString *id = [chat referenceID];
        [chatDict setObject: id  forKey: @"id"];
        
        if([chat attenderEmail] != nil){
            [chatDict setObject: [chat attenderEmail]  forKey: @"attenderEmail"];
        }
        if([chat attenderID] != nil){
            [chatDict setObject: [chat attenderID]  forKey: @"attenderID"];
        }
        if([chat attenderName] != nil){
            [chatDict setObject: [chat attenderName]  forKey: @"attenderName"];
        }
        if([chat departmentName] != nil){
            [chatDict setObject: [chat departmentName]  forKey: @"departmentName"];
        }
        
        [chatDict setObject: [NSNumber numberWithBool: [chat isBotAttender]]   forKey: @"isBotAttender"];
        
        if ([[chat lastMessage] text] != nil) {
            [chatDict setObject: [[chat lastMessage] text]  forKey: @"lastMessage"];
        }
        NSMutableDictionary *recentMessageDict = [NSMutableDictionary dictionary];
        NSMutableDictionary *fileMessageDict = [NSMutableDictionary dictionary];
        if ([chat lastMessage] != nil){
            if ([[chat lastMessage] file] != nil){
                NSString *fileContent = [[[chat lastMessage] file] contentType];
                NSString *comment = [[[chat lastMessage] file] comment];
                NSString *fileName = [[[chat lastMessage] file] name];
                NSInteger fileSize = [[[chat lastMessage] file] size];
                
                if (fileName != nil) {
                    [fileMessageDict setObject: fileName  forKey: @"name"];
                }
                if (fileContent != nil) {
                    [fileMessageDict setObject: fileContent  forKey: @"content_type"];
                }
                if (comment != nil) {
                    [fileMessageDict setObject: comment  forKey: @"comment"];
                }
                if (fileSize > 0) {
                    [fileMessageDict setObject: @(fileSize)   forKey: @"size"];
                }
                
                if (fileContent != nil){
                    if (comment != nil){
                        [chatDict setObject:[NSString stringWithFormat:@"%@:%@",fileContent,comment]  forKey: @"lastMessage"];
                    }else{
                        [chatDict setObject:fileContent  forKey: @"lastMessage"];
                    }
                }
            } else if ([[chat lastMessage] text] != nil){
                NSString *text = [[chat lastMessage] text];
                [chatDict setObject: text  forKey: @"lastMessage"];
                [recentMessageDict setObject: text  forKey: @"text"];
            }
            [recentMessageDict setObject: fileMessageDict  forKey: @"file"];
            NSString *sender = [[chat lastMessage] sender];
            if( sender != nil){
                [chatDict setObject: sender  forKey: @"lastMessageSender"];
                [recentMessageDict setObject: sender  forKey: @"sender"];
            }
            
            NSDate *messageTime = [[chat lastMessage] time];
            if (messageTime != nil){
                // A string of milliseconds, the same as on Android.
                NSString *time = [[self millisecondsFromDate:messageTime] stringValue];
                [chatDict setObject: time forKey: @"lastMessageTime"];
                [recentMessageDict setObject: time  forKey: @"time"];
            }
            [chatDict setObject: recentMessageDict  forKey: @"recentMessage"];
        }
        if([chat question] != nil){
            [chatDict setObject: [chat question]  forKey: @"question"];
        }
        
        if([chat feedback] != nil){
            [chatDict setObject:[chat feedback] forKey:@"feedback"];
        }
        
        if([chat rating] != nil){
            [chatDict setObject:[chat rating] forKey:@"rating"];
        }
        
        ChatStatus status = [chat status];
        
        // The SDK reports a stored open chat as connected, so an open status is CONNECTED, and an ended
        // chat is CLOSED, the same as the core plugin's helper and Android.
        if (status == ChatStatusTriggered){
            [chatDict setObject: TYPE_TRIGGERED  forKey: @"status"];
        }else if (status == ChatStatusProactive){
            [chatDict setObject: TYPE_PROACTIVE  forKey: @"status"];
        }else if (status == ChatStatusConnected || status == ChatStatusOpen){
            [chatDict setObject: TYPE_CONNECTED  forKey: @"status"];
        }else if (status == ChatStatusWaiting){
            [chatDict setObject: TYPE_WAITING  forKey: @"status"];
        }else if (status == ChatStatusMissed){
            [chatDict setObject: TYPE_MISSED  forKey: @"status"];
        }else if (status == ChatStatusClosed || status == ChatStatusEnded){
            [chatDict setObject: TYPE_CLOSED  forKey: @"status"];
        }
        
        [chatDict setObject: @([chat unreadCount])  forKey: @"unreadCount"];
        
        NSInteger queuePosition = [chat queuePosition];
        if(queuePosition > 0) {
            [chatDict setObject: @(queuePosition)  forKey: @"queuePosition"];
        }
        
    }
    return chatDict;
}

// A SalesIQChatConversation, which the Chat.start overloads with conversation attributes and the
// data provider deliver to JS. The shared Swift helper in the core plugin serializes it.
- (NSMutableDictionary *)getConversationObject:(SIQVisitorChat * _Nullable)chat
{
    Class<ZohoSalesIQCoreBridging> core = (Class<ZohoSalesIQCoreBridging>)NSClassFromString(@"ZohoSalesIQCorePlugin");
    BOOL helperAvailable = core != nil && [(id)core respondsToSelector:@selector(dictionaryFromVisitorChat:)];
    NSDictionary *conversationDictionary = helperAvailable ? [core dictionaryFromVisitorChat:chat] : nil;
    return conversationDictionary != nil ? [conversationDictionary mutableCopy] : [NSMutableDictionary dictionary];
}

- (NSMutableDictionary *)getVisitorObject: (SIQVisitor*)arguments {
    
    NSMutableDictionary *visitorDict = [NSMutableDictionary dictionary];
    
    if([arguments name] != nil){
        NSString *name = [arguments name];
        [visitorDict setObject:name forKey:@"name"];
    }
    
    if([arguments browser] != nil){
        NSString *browser = [arguments browser];
        [visitorDict setObject:browser forKey:@"browser"];
    }
    
    if([arguments city] != nil){
        NSString *city = [arguments city];
        [visitorDict setObject:city forKey:@"city"];
    }
    
    if([arguments countryCode] != nil){
        NSString *countryCode = [arguments countryCode];
        [visitorDict setObject:countryCode forKey:@"countryCode"];
    }
    
    if([arguments state] != nil){
        NSString *state = [arguments state];
        [visitorDict setObject:state forKey:@"state"];
    }
    
    if([arguments email] != nil){
        NSString *email = [arguments email];
        [visitorDict setObject:email forKey:@"email"];
    }
    
    if([arguments lastVisitTime] != nil){
        NSDate *lastVisitTime = [arguments lastVisitTime];
        [visitorDict setObject: [[self millisecondsFromDate:lastVisitTime] stringValue] forKey: @"lastVisitTime"];
    }
    
    if([arguments ip] != nil){
        NSString *ip = [arguments ip];
        [visitorDict setObject:ip forKey:@"ip"];
    }
    
    if([arguments firstVisitTime] != nil){
        NSDate *firstVisitTime = [arguments firstVisitTime];
        [visitorDict setObject: [[self millisecondsFromDate:firstVisitTime] stringValue] forKey: @"firstVisitTime"];
    }
    
    if([arguments name] != nil){
        NSString *name = [arguments name];
        [visitorDict setObject:name forKey:@"name"];
    }
    
    if([arguments noOfDaysVisited] != nil){
        NSNumber *noOfDaysVisited = [arguments noOfDaysVisited];
        [visitorDict setObject:noOfDaysVisited forKey:@"noOfDaysVisited"];
    }
    
    if([arguments numberOfChats] != nil){
        NSNumber *numberOfChats = [arguments numberOfChats];
        [visitorDict setObject:numberOfChats forKey:@"numberOfChats"];
    }
    
    if([arguments numberOfVisits] != nil){
        NSNumber *numberOfVisits = [arguments numberOfVisits];
        [visitorDict setObject:numberOfVisits forKey:@"numberOfVisits"];
    }
    
    if([arguments totalTimeSpent] != nil){
        NSNumber *totalTimeSpent = [arguments totalTimeSpent];
        [visitorDict setObject:totalTimeSpent forKey:@"totalTimeSpent"];
    }
    
    if([arguments os] != nil){
        NSString *os = [arguments os];
        [visitorDict setObject:os forKey:@"os"];
    }else{
        [visitorDict setObject:@"iOS" forKey:@"os"];
    }
    
    if([arguments phone] != nil){
        NSString *phone = [arguments phone];
        [visitorDict setObject:phone forKey:@"phone"];
    }
    
    if([arguments region] != nil){
        NSString *region = [arguments region];
        [visitorDict setObject:region forKey:@"region"];
    }
    
    if([arguments searchEngine] != nil){
        NSString *searchEngine = [arguments searchEngine];
        [visitorDict setObject:searchEngine forKey:@"searchEngine"];
    }
    
    if([arguments searchQuery] != nil){
        NSString *searchQuery = [arguments searchQuery];
        [visitorDict setObject:searchQuery forKey:@"searchQuery"];
    }
    
    return visitorDict;
}

- (NSMutableDictionary *)getDepartmentObject: (SIQDepartment*)argument {
    
    NSMutableDictionary *departmentDictionary = [NSMutableDictionary dictionary];
    
    NSString *departmentName = [argument name];
    NSString *departmentID = [argument id];
    BOOL departmentAvailable = [argument available];
    
    if(departmentID != nil){
        [departmentDictionary setObject:departmentID forKey:@"id"];
    }
    
    if(departmentName != nil){
        [departmentDictionary setObject:departmentName forKey:@"name"];
    }
    
    [departmentDictionary setObject: [NSNumber numberWithBool: departmentAvailable]   forKey: @"available"];

    NSString *communicationMode = [self communicationModeName:[argument mode]];
    if (communicationMode != nil) {
        [departmentDictionary setObject:communicationMode forKey:@"communicationMode"];
    }

    return departmentDictionary;
    
}


// The chats that Chat.getList() resolves with, as SalesIQConversation dictionaries. It converts each
// SIQVisitorChat with the core plugin's dictionaryFromVisitorChat helper, and exists only because the
// native Chat getList returns SIQVisitorChat. When the native call returns SalesIQConversation,
// serialize that with dictionaryFromConversation and remove this. A nil list gives an empty array.
- (NSMutableArray *)getConversationList:(NSArray<SIQVisitorChat *> * _Nullable)chats
{
    NSMutableArray *conversations = [NSMutableArray array];
    for (SIQVisitorChat *chat in chats) {
        NSMutableDictionary *conversation = [self getConversationObject:chat];
        if (conversation.count > 0) {
            [conversations addObject:conversation];
        }
    }
    return conversations;
}

- (NSMutableArray *)getDepartmentList: (NSArray<SIQDepartment *> *) departments
{
    NSMutableArray *departmentsArray = [NSMutableArray array];
    NSInteger i = 0;
    for (SIQDepartment *department in departments) {
        NSMutableDictionary *departmentDictionary = [NSMutableDictionary dictionary];
        departmentDictionary = [self getDepartmentObject:department];
        [departmentsArray insertObject:departmentDictionary atIndex:i];
        i = i + 1;
    }
    return departmentsArray;
}

- (NSMutableDictionary *)getNotificationActionPayload:(id)payload {
    NSMutableDictionary *resultMap = [NSMutableDictionary dictionary];
    if (payload != nil) {
        if ([payload isKindOfClass:[SalesIQChatNotificationPayload class]]) {
            SalesIQChatNotificationPayload *chatPayload = (SalesIQChatNotificationPayload *)payload;
            resultMap[@"type"] = @"chat";
            resultMap[@"payload"] = [chatPayload toDictionary];
        } else if ([payload isKindOfClass:[SalesIQEndChatNotificationPayload class]]) {
            SalesIQEndChatNotificationPayload *endChatPayload = (SalesIQEndChatNotificationPayload *)payload;
            resultMap[@"type"] = @"endChatDetails";
            resultMap[@"payload"] = [endChatPayload toDictionary];
        } else if ([payload isKindOfClass:[SalesIQVisitorHistoryNotificationPayload class]]) {
            SalesIQVisitorHistoryNotificationPayload *visitorHistoryPayload = (SalesIQVisitorHistoryNotificationPayload *)payload;
            resultMap[@"type"] = @"visitorHistory";
            resultMap[@"payload"] = [visitorHistoryPayload toDictionary];
        }
    } else {
        NSLog(@"payload object is nil");
    }
    return resultMap;
}



- (void)agentsOffline {
    [self sendEvent:OPERATORS_OFFLINE body:nil];
}

- (void)agentsOnline {
    [self sendEvent:OPERATORS_ONLINE body:nil];
}

- (void)chatViewClosedWithId:(NSString * _Nullable)id {
    [self sendEvent:CHATVIEW_CLOSED body:id];
}

- (void)chatViewOpenedWithId:(NSString * _Nullable)id {
    isSDKUIAvailable = YES;
    [self sendEvent:CHATVIEW_OPENED body:id];
}

- (void)homeViewClosed {
    [self sendEvent:HOMEVIEW_CLOSED body:nil];
}

- (void)homeViewOpened {
    isSDKUIAvailable = YES;
    [self sendEvent:HOMEVIEW_OPENED body:nil];
}

- (void)supportClosed {
    [self sendEvent:SUPPORT_CLOSED body:nil];
}

- (void)supportOpened {
    isSDKUIAvailable = YES;
    [self sendEvent:SUPPORT_OPENED body:nil];
}

- (void)visitorIPBlocked {
    [self sendEvent:VISITOR_IPBLOCKED body:nil];
}

- (void)chatAttendedWithChat:(SIQVisitorChat * _Nullable)chat {
    [self sendEvent:CHAT_ATTENDED body:[self getChatObject:chat]];
}

- (void)chatClosedWithChat:(SIQVisitorChat * _Nullable)chat {
    [self sendEvent:CHAT_CLOSED body:[self getChatObject:chat]];
}

- (void)chatFeedbackRecievedWithChat:(SIQVisitorChat * _Nullable)chat {
    [self sendEvent:FEEDBACK_RECEIVED body:[self getChatObject:chat]];
}

- (void)chatMissedWithChat:(SIQVisitorChat * _Nullable)chat {
    [self sendEvent:CHAT_MISSED body:[self getChatObject:chat]];
}

- (void)chatOpenedWithChat:(SIQVisitorChat * _Nullable)chat {
    [self sendEvent:CHAT_OPENED body:[self getChatObject:chat]];
}

- (void)chatQueuePositionChangedWithChat:(SIQVisitorChat *)chat {
    [self sendEvent:CHAT_QUEUE_POSITION_CHANGED body:[self getChatObject:chat]];
}

- (void)chatRatingRecievedWithChat:(SIQVisitorChat * _Nullable)chat {
    [self sendEvent:RATING_RECEIVED body:[self getChatObject:chat]];
}

- (void)chatExpiredWithChat:(SIQVisitorChat * _Nullable)chat {
    [self sendEvent:CHAT_EXPIRED body:[self getChatObject:chat]];
}

- (void)chatReopenedWithChat:(SIQVisitorChat * _Nullable)chat {
    [self sendEvent:CHAT_REOPENED body:[self getChatObject:chat]];
}

- (void)unreadCountChanged:(NSInteger)count {
    [self sendEvent:NOTIFICATION_BADGE_COUNT_CHANGED body:@(count)];
}

- (void)handleTriggerWithName:(NSString *)name visitorInformation:(SIQVisitor *)visitorInformation{
    
    NSMutableDictionary *triggerInformation = [NSMutableDictionary dictionary];
    
    NSMutableDictionary *visitorInfo = [self getVisitorObject:visitorInformation];
    
    if(visitorInfo != nil){
        [triggerInformation setObject:visitorInfo forKey:@"visitorInformation"];
    }
    
    if(name != nil){
        [triggerInformation setObject:name forKey:@"triggerName"];
    }
    
    [self sendEvent:CUSTOMTRIGGER body:triggerInformation];
    
}

- (void)handleBotTrigger {
    [self sendEvent:BOT_TRIGGER body:nil];
}

- (void)handleResourceOpened:(enum SIQResourceType)type resource:(SIQKnowledgeBaseResource * _Nullable)resource {
    NSMutableDictionary *resourceInformation = [self prepareResourceInformation:type resource:resource];
    [self sendEvent:RESOURCE_OPENED body: resourceInformation];
}

- (void)handleResourceClosed:(enum SIQResourceType)type resource:(SIQKnowledgeBaseResource * _Nullable)resource {
    NSMutableDictionary *resourceInformation = [self prepareResourceInformation:type resource:resource];
    [self sendEvent:RESOURCE_CLOSED body: resourceInformation];
}

- (void)handleResourceLiked:(enum SIQResourceType)type resource:(SIQKnowledgeBaseResource * _Nullable)resource {
    NSMutableDictionary *resourceInformation = [self prepareResourceInformation:type resource:resource];
    [self sendEvent:RESOURCE_LIKED body: resourceInformation];
}

- (void)handleResourceDisliked:(enum SIQResourceType)type resource:(SIQKnowledgeBaseResource * _Nullable)resource {
    NSMutableDictionary *resourceInformation = [self prepareResourceInformation:type resource:resource];
    [self sendEvent:RESOURCE_DISLIKED body: resourceInformation];
}

- (void)handleCustomLauncherVisibility:(BOOL)visible {
    NSNumber *visibleValue = [NSNumber numberWithBool:visible];
    [self sendEvent:HANDLE_CUSTOM_LAUNCHER_VISIBILITY body: visibleValue];
}

// The SDK also calls handleNotificationActionWithPayload: for the same tap. Only this typed method
// is implemented, so NOTIFICATION_CLICKED fires once per tap (as in the React Native bridge).
- (void)handleNotificationAction:(SalesIQNotificationPayload *)payload {
    NSMutableDictionary *resultMap = [self getNotificationActionPayload:payload];
    [self sendEvent:NOTIFICATION_CLICKED body: resultMap];
}

// Lets the SDK deliver notification taps to the app as NOTIFICATION_CLICKED. Without it, once the
// platform is set to Cordova, the SDK stores a tap instead of calling the delegate. The JS layer
// calls this when the app adds a NOTIFICATION_CLICKED listener, because enabling it replays a stored
// tap right away, and the listener must already be in place to receive it.
- (void)registerNotificationListener:(CDVInvokedUrlCommand*)command {
    [ZohoSalesIQ registerNotificationListener:YES];
}

// The SDK asks the app for its push token again; the app answers with Notification.registerPush.
- (void) shouldReRegisterPushNotification {
    [self sendEvent:RE_REGISTER_PUSH body:nil];
}

@end
