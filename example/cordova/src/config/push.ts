/**
 * Push-notification integration mode for the sample app (Cordova) — mirrors the Flutter/RN samples.
 *
 * Two ways to integrate push, both demonstrated:
 *  - 'native' — the app's native layer receives FCM/APNs and forwards to the SDK:
 *      Android: MobilistenFirebaseMessagingService → ZohoSalesIQPlugin.handleNotification / enablePush
 *               (cordova-plugin-mobilisten-push)
 *      iOS:     in both modes, SIQAPNsPushHandler (cordova-plugin-mobilisten-push) registers the APNs
 *               device token with ZohoSalesIQ enablePush in native code, with APNs directly and no
 *               Firebase
 *  - 'js' — the app receives push in JavaScript via cordova-plugin-firebase-messaging and forwards
 *      to the SDK: the FCM token (Android) → ZohoSalesIQ.Notification.registerPush;
 *      message → Notification.isSDKMessage → Notification.process.
 *
 * This is the JS-side source of truth. Keep it in sync with the NATIVE selection:
 *   <preference name="SIQPushMode" value="native|js" /> in config.xml
 * (hooks/after_prepare/020-push-mode.js keeps/strips the matching FCM service; on iOS the AppDelegate
 *  reads SIQPushMode from Info.plist).
 *
 * Android needs a Firebase app (google-services.json) in both modes. iOS does not need Firebase; a
 * GoogleService-Info.plist is optional.
 */
(function (global: any) {
    'use strict';
    const App = global.MQA = global.MQA || {};

    // 'native' | 'js' — change together with SIQPushMode in config.xml.
    App.PUSH_MODE = 'native';
    App.isJsPush = App.PUSH_MODE === 'js';
    App.isNativePush = App.PUSH_MODE === 'native';

    // Whether the Android JS flow registers the FCM token as a test device. On iOS, the native
    // handler decides from the build's signing: development builds register as a test device with
    // the sandbox APNs environment, and TestFlight and App Store builds with production.
    App.PUSH_TEST_DEVICE = true;
})(window);
