//
//  SIQAPNsPushHandler.m
//  cordova-plugin-mobilisten-push (sample)
//
//  Registers the app's APNs device token with SalesIQ in native code, so iOS push works with APNs
//  directly, without Firebase. Cordova's AppDelegate does not receive the token, and a JavaScript push
//  plugin can read it only through Firebase.
//
//  At load, this handler adds application:didRegisterForRemoteNotificationsWithDeviceToken: and
//  application:didFailToRegisterForRemoteNotificationsWithError: to the app delegate, and keeps any
//  implementation that is already there. At launch, it registers for remote notifications. It passes
//  every token to [ZohoSalesIQ enablePush:isTestDevice:mode:]. When the SDK asks for the token again
//  (RE_REGISTER_PUSH), the sample calls Notification.reRegisterPush(), which registers for remote
//  notifications again, so the new token also arrives here.
//
//  It also adds the inline Reply action. At launch, it registers the GRPCHATMSG category, which
//  SalesIQ chat notifications carry, with a Reply text action. When the visitor chooses an action on a
//  SalesIQ notification, it passes the action and the typed text to
//  [ZohoSalesIQ handlePushNotificationAction...]. A JavaScript push plugin cannot do this, because it
//  passes neither the action nor the text to JavaScript. A plain tap still goes to the app delegate's own
//  implementation, which sends it to JavaScript.
//

#import <UIKit/UIKit.h>
#import <UserNotifications/UserNotifications.h>
#import <objc/runtime.h>
#import <os/log.h>
#import <Mobilisten/Mobilisten.h>
// APNSMode (APNSModeSandbox / APNSModeProduction) is declared in MobilistenCore's generated Swift
// header, so it must be imported explicitly for the enum to be visible here.
#import <MobilistenCore/MobilistenCore.h>

@interface SIQAPNsPushHandler : NSObject
@end

// The app delegate's own implementations, if it has any, so that they still run.
static IMP sOriginalDidRegister = NULL;
static IMP sOriginalDidFail = NULL;
static IMP sOriginalDidReceiveResponse = NULL;

// The category of SalesIQ chat notifications, and the identifier of its inline Reply action.
static NSString *const SIQChatCategory = @"GRPCHATMSG";
static NSString *const SIQReplyAction = @"Reply";

// Whether this build is signed for the sandbox APNs environment. Development-signed builds embed a
// provisioning profile whose aps-environment entitlement is "development". TestFlight, ad hoc and App
// Store builds use production, and App Store builds carry no embedded profile at all.
static BOOL SIQUsesSandboxAPNs(void) {
    NSString *profilePath = [[NSBundle mainBundle] pathForResource:@"embedded" ofType:@"mobileprovision"];
    if (profilePath == nil) {
        return NO;
    }
    // The profile is a signed CMS blob with the property list embedded as plain text.
    NSString *profile = [NSString stringWithContentsOfFile:profilePath encoding:NSISOLatin1StringEncoding error:NULL];
    NSRange plistStart = [profile rangeOfString:@"<?xml"];
    NSRange plistEnd = [profile rangeOfString:@"</plist>"];
    if (plistStart.location == NSNotFound || plistEnd.location == NSNotFound || NSMaxRange(plistEnd) <= plistStart.location) {
        return NO;
    }
    NSString *plistText = [profile substringWithRange:NSMakeRange(plistStart.location, NSMaxRange(plistEnd) - plistStart.location)];
    NSData *plistData = [plistText dataUsingEncoding:NSISOLatin1StringEncoding];
    NSDictionary *plist = [NSPropertyListSerialization propertyListWithData:plistData options:NSPropertyListImmutable format:NULL error:NULL];
    id entitlements = [plist isKindOfClass:[NSDictionary class]] ? plist[@"Entitlements"] : nil;
    id environment = [entitlements isKindOfClass:[NSDictionary class]] ? entitlements[@"aps-environment"] : nil;
    return [environment isKindOfClass:[NSString class]] && [environment isEqualToString:@"development"];
}

static void SIQDidRegister(id self, SEL _cmd, UIApplication *application, NSData *deviceToken) {
    const unsigned char *bytes = (const unsigned char *)deviceToken.bytes;
    NSUInteger length = deviceToken.length;
    NSMutableString *token = [NSMutableString stringWithCapacity:(length * 2)];
    for (NSUInteger i = 0; i < length; i++) {
        [token appendFormat:@"%02x", bytes[i]];
    }
    BOOL sandbox = SIQUsesSandboxAPNs();
    [ZohoSalesIQ enablePush:token isTestDevice:sandbox mode:(sandbox ? APNSModeSandbox : APNSModeProduction)];
    // Logged as public, because iOS shows log values as <private> when no debugger is attached.
    os_log(OS_LOG_DEFAULT, "[Mobilisten sample] Registered the APNs device token with SalesIQ (%{public}@).", sandbox ? @"sandbox" : @"production");
    if (sOriginalDidRegister != NULL) {
        ((void (*)(id, SEL, UIApplication *, NSData *))sOriginalDidRegister)(self, _cmd, application, deviceToken);
    }
}

static void SIQDidFail(id self, SEL _cmd, UIApplication *application, NSError *error) {
    os_log(OS_LOG_DEFAULT, "[Mobilisten sample] APNs registration failed: %{public}@", error.localizedDescription);
    if (sOriginalDidFail != NULL) {
        ((void (*)(id, SEL, UIApplication *, NSError *))sOriginalDidFail)(self, _cmd, application, error);
    }
}

// An action on a SalesIQ notification, such as Reply, goes to the SDK with the typed text. A tap and
// every other notification go to the app delegate's own implementation.
static void SIQDidReceiveResponse(id self, SEL _cmd, UNUserNotificationCenter *center, UNNotificationResponse *response, void (^completionHandler)(void)) {
    NSDictionary *userInfo = response.notification.request.content.userInfo;
    NSString *action = response.actionIdentifier;
    BOOL isTapOrDismiss = [action isEqualToString:UNNotificationDefaultActionIdentifier] || [action isEqualToString:UNNotificationDismissActionIdentifier];
    if (!isTapOrDismiss && [ZohoSalesIQ isMobilistenNotification:userInfo]) {
        NSString *text = [response isKindOfClass:[UNTextInputNotificationResponse class]] ? ((UNTextInputNotificationResponse *)response).userText : nil;
        os_log(OS_LOG_DEFAULT, "[Mobilisten sample] Passed the %{public}@ action of a SalesIQ notification to the SDK.", action);
        [ZohoSalesIQ handlePushNotificationActionWithActionIdentifier:action userInfo:userInfo responseText:text completion:^{
            completionHandler();
        }];
        return;
    }
    if (sOriginalDidReceiveResponse != NULL) {
        ((void (*)(id, SEL, UNUserNotificationCenter *, UNNotificationResponse *, void (^)(void)))sOriginalDidReceiveResponse)(self, _cmd, center, response, completionHandler);
    } else {
        completionHandler();
    }
}

// Adds the Reply action to SalesIQ chat notifications. The categories that the app already registered
// are kept.
static void SIQRegisterChatCategory(void) {
    UNTextInputNotificationAction *reply = [UNTextInputNotificationAction actionWithIdentifier:SIQReplyAction
                                                                                         title:@"Reply"
                                                                                       options:UNNotificationActionOptionNone
                                                                          textInputButtonTitle:@"Send"
                                                                          textInputPlaceholder:@"Message"];
    UNNotificationCategory *chat = [UNNotificationCategory categoryWithIdentifier:SIQChatCategory
                                                                          actions:@[reply]
                                                                intentIdentifiers:@[]
                                                                          options:UNNotificationCategoryOptionNone];
    UNUserNotificationCenter *center = [UNUserNotificationCenter currentNotificationCenter];
    [center getNotificationCategoriesWithCompletionHandler:^(NSSet<UNNotificationCategory *> *existing) {
        NSMutableSet<UNNotificationCategory *> *categories = [NSMutableSet set];
        for (UNNotificationCategory *category in existing) {
            if (![category.identifier isEqualToString:SIQChatCategory]) {
                [categories addObject:category];
            }
        }
        [categories addObject:chat];
        [center setNotificationCategories:categories];
    }];
}

// Adds imp to cls as sel. Returns the implementation that it replaces, from cls or a superclass, so
// that imp can call it.
static IMP SIQInstall(Class cls, SEL sel, IMP imp, const char *types) {
    Method inherited = class_getInstanceMethod(cls, sel);
    IMP original = inherited != NULL ? method_getImplementation(inherited) : NULL;
    if (!class_addMethod(cls, sel, imp, types)) {
        // cls implements sel itself, so replace that implementation and keep it.
        original = method_setImplementation(class_getInstanceMethod(cls, sel), imp);
    }
    return original;
}

@implementation SIQAPNsPushHandler

// +load runs before UIApplicationMain sets the app delegate, so UIKit sees the added methods.
+ (void)load {
    static dispatch_once_t onceToken;
    dispatch_once(&onceToken, ^{
        Class delegateClass = NSClassFromString(@"AppDelegate") ?: NSClassFromString(@"CDVAppDelegate");
        if (delegateClass == Nil) {
            os_log(OS_LOG_DEFAULT, "[Mobilisten sample] No app delegate class was found, so the APNs token is not registered.");
            return;
        }
        sOriginalDidRegister = SIQInstall(delegateClass,
                                          @selector(application:didRegisterForRemoteNotificationsWithDeviceToken:),
                                          (IMP)SIQDidRegister, "v@:@@");
        sOriginalDidFail = SIQInstall(delegateClass,
                                      @selector(application:didFailToRegisterForRemoteNotificationsWithError:),
                                      (IMP)SIQDidFail, "v@:@@");
        // The push plugin makes the app delegate the notification center's delegate, so the responses
        // to notifications arrive here.
        sOriginalDidReceiveResponse = SIQInstall(delegateClass,
                                                 @selector(userNotificationCenter:didReceiveNotificationResponse:withCompletionHandler:),
                                                 (IMP)SIQDidReceiveResponse, "v@:@@@?");
        // Ask for a token at every launch. iOS issues one without the notification permission, which
        // only lets the notifications show.
        [[NSNotificationCenter defaultCenter] addObserverForName:UIApplicationDidFinishLaunchingNotification
                                                          object:nil
                                                           queue:nil
                                                      usingBlock:^(NSNotification * _Nonnull notification) {
            SIQRegisterChatCategory();
            [[UIApplication sharedApplication] registerForRemoteNotifications];
        }];
    });
}

@end
