//
//  SIQVoIPPushHandler.h
//  @zoho-corp/cordova-salesiq-mobilisten-calls
//
//  VoIP (PushKit) hook for Cordova apps. Cordova regenerates the AppDelegate, so this plugin-owned
//  handler installs itself from +load and registers when the app finishes launching, instead of
//  being hand-wired into the AppDelegate. Mirrors the RN sample's AppDelegate PushKit registry.
//

#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@interface SIQVoIPPushHandler : NSObject

+ (instancetype)shared;

// Creates (once) a retained PKPushRegistry for .voIP pushes with this object as its delegate.
// Safe to call multiple times — subsequent calls are no-ops.
- (void)registerForVoIPPushes;

@end

NS_ASSUME_NONNULL_END
