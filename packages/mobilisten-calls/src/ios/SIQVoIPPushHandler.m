//
//  SIQVoIPPushHandler.m
//  @zoho-corp/cordova-salesiq-mobilisten-calls
//
//  Registers for VoIP (PushKit) pushes and forwards the token + incoming payloads to the Calls SDK,
//  matching the RN sample's AppDelegate implementation
//  (react_native_zohosalesiq_mobilisten/example/ios/.../AppDelegate.mm). The Calls SDK is reached
//  through the same ObjC entry points the RN bridge uses:
//    [ZohoSalesIQCalls enableVoIP:isTestDevice:mode:]
//    [ZohoSalesIQCalls handleVOIPNotificationAction:completion:]
//
//  Cordova owns the generated AppDelegate, so rather than hand-editing it (thrown away on
//  `cordova prepare`), this handler observes UIApplicationDidFinishLaunchingNotification from +load
//  and stands up the registry right after the app finishes launching.
//

#import "SIQVoIPPushHandler.h"

#import <PushKit/PushKit.h>
#import <UIKit/UIKit.h>
#import <MobilistenCalls/MobilistenCalls.h>
// APNSMode (APNSModeSandbox / APNSModeProduction) is declared in MobilistenCore's generated Swift
// header, so it must be imported explicitly for the enum to be visible here (matches the RN bridge).
#import <MobilistenCore/MobilistenCore.h>

@interface SIQVoIPPushHandler () <PKPushRegistryDelegate>
// Retained for the app's lifetime — a released PKPushRegistry stops delivering tokens/payloads.
@property (nonatomic, strong) PKPushRegistry *voipRegistry;
@end

@implementation SIQVoIPPushHandler

+ (instancetype)shared {
    static SIQVoIPPushHandler *sInstance = nil;
    static dispatch_once_t onceToken;
    dispatch_once(&onceToken, ^{
        sInstance = [[SIQVoIPPushHandler alloc] init];
    });
    return sInstance;
}

#pragma mark - Launch hook (install at load)

// +load runs when the plugin's image is loaded, before the app finishes launching. Registering for
// VoIP pushes when UIApplicationDidFinishLaunchingNotification is posted needs no app delegate
// swizzle, so it works with any app delegate: the Cordova AppDelegate, a Swift class whose runtime
// name differs (as in Capacitor), or one whose launch method another plugin also hooks. The
// notification is posted on the main thread right after application:didFinishLaunchingWithOptions:
// returns, before iOS delivers a VoIP push that launched the app.
+ (void)load {
    static dispatch_once_t onceToken;
    dispatch_once(&onceToken, ^{
        [[NSNotificationCenter defaultCenter] addObserverForName:UIApplicationDidFinishLaunchingNotification
                                                          object:nil
                                                           queue:nil
                                                      usingBlock:^(NSNotification * _Nonnull notification) {
            [[SIQVoIPPushHandler shared] registerForVoIPPushes];
        }];
    });
}

#pragma mark - VoIP registration

- (void)registerForVoIPPushes {
    if (self.voipRegistry != nil) { return; }
    self.voipRegistry = [[PKPushRegistry alloc] initWithQueue:dispatch_get_main_queue()];
    self.voipRegistry.delegate = self;
    self.voipRegistry.desiredPushTypes = [NSSet setWithObject:PKPushTypeVoIP];
}

#pragma mark - APNs environment

// Whether this build is signed for the sandbox APNs environment. Development-signed builds embed a
// provisioning profile whose aps-environment entitlement is "development". TestFlight, ad hoc and
// App Store builds use production, and App Store builds carry no embedded profile at all.
+ (BOOL)usesSandboxAPNs {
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

#pragma mark - PKPushRegistryDelegate

// The VoIP push token was issued/updated — hand it to the Calls SDK so the backend can route
// incoming calls to this device. The APNs environment follows how the build is signed, so
// TestFlight and App Store builds register with production.
- (void)pushRegistry:(PKPushRegistry *)registry
    didUpdatePushCredentials:(PKPushCredentials *)credentials
                     forType:(PKPushType)type {
    if (![type isEqualToString:PKPushTypeVoIP]) { return; }

    const unsigned char *bytes = (const unsigned char *)credentials.token.bytes;
    NSUInteger length = credentials.token.length;
    NSMutableString *token = [NSMutableString stringWithCapacity:(length * 2)];
    for (NSUInteger i = 0; i < length; i++) {
        [token appendFormat:@"%02x", bytes[i]];
    }

    BOOL sandbox = [SIQVoIPPushHandler usesSandboxAPNs];
    [ZohoSalesIQCalls enableVoIP:token isTestDevice:sandbox mode:(sandbox ? APNSModeSandbox : APNSModeProduction)];
}

// An incoming VoIP push arrived — forward the payload to the Calls SDK, which presents the call
// (CallKit) and calls the completion handler once handled.
- (void)pushRegistry:(PKPushRegistry *)registry
    didReceiveIncomingPushWithPayload:(PKPushPayload *)payload
                              forType:(PKPushType)type
                withCompletionHandler:(void (^)(void))completion {
    if (![type isEqualToString:PKPushTypeVoIP]) {
        if (completion) { completion(); }
        return;
    }
    [ZohoSalesIQCalls handleVOIPNotificationAction:payload.dictionaryPayload completion:^{
        if (completion) { completion(); }
    }];
}

- (void)pushRegistry:(PKPushRegistry *)registry didInvalidatePushTokenForType:(PKPushType)type {
    // No action required — a fresh token is delivered via didUpdatePushCredentials when available.
}

@end
