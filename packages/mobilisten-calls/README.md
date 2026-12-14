[![Platforms](https://img.shields.io/badge/Platforms-iOS%20%7C%20Android-green.svg)](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-installation.html) [![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://www.npmjs.com/package/@zoho-corp/cordova-salesiq-mobilisten-calls)

# Zoho SalesIQ Cordova SDK (Mobilisten): voice calls

`@zoho-corp/cordova-salesiq-mobilisten-calls` adds SalesIQ voice calls to your Cordova, Ionic, or Capacitor
app. You use it through the global `ZohoSalesIQCalls` object, which is separate from the main
`ZohoSalesIQ` object. With it, you can:

- Check whether calls are available, with `isEnabled`.
- Start and end a call, with `start` and `end`.
- Listen for changes in the call state, with `addListener`.
- Control the call screen, with its full-screen and floating view modes.
- Connect to the native call features of each platform. On iOS, these are CallKit and PushKit VoIP,
  which the plugin sets up for you. On Android, these are quick-reply messages.

This plugin works with the main plugin,
[`@zoho-corp/cordova-salesiq-mobilisten`](https://www.npmjs.com/package/@zoho-corp/cordova-salesiq-mobilisten).
Set up the main plugin first, including your App Key and Access Key.

## Installation

**Cordova and Ionic (Cordova) projects**

The calls plugin declares the main plugin and the core plugin as dependencies, so the Cordova CLI adds
`@zoho-corp/cordova-salesiq-mobilisten` and `@zoho-corp/cordova-salesiq-mobilisten-core` with it:

```bash
cordova plugin add @zoho-corp/cordova-salesiq-mobilisten-calls
```

**Ionic with Capacitor projects**

Capacitor does not add a plugin's dependencies, so install all three plugins with npm. Then sync your
native projects:

```bash
npm install @zoho-corp/cordova-salesiq-mobilisten-calls @zoho-corp/cordova-salesiq-mobilisten @zoho-corp/cordova-salesiq-mobilisten-core
npx cap sync
```

When you build a platform, the native calls SDK is set up for you. On Android, the plugin adds a Gradle
dependency, `com.zoho.salesiq:mobilisten-calls`. On iOS, it adds the `MobilistenCalls` CocoaPods pod.

### iOS setup

The plugin links PushKit, and adds the microphone and Bluetooth usage descriptions to your app's
`Info.plist` file. It also adds the Voice over IP, Remote notifications, and Audio background modes.
Your app still needs to do two things:

1. **Write your own usage descriptions.** App Store review rejects vague usage strings, so set your own
   text when you add the plugin:

   ```bash
   cordova plugin add @zoho-corp/cordova-salesiq-mobilisten-calls --variable MICROPHONE_USAGE_DESCRIPTION="We need the microphone so you can talk to our support team." --variable BLUETOOTH_USAGE_DESCRIPTION="We use Bluetooth so you can talk through your headset."
   ```

2. **Add the Push Notifications capability.** VoIP notifications need the `aps-environment`
   entitlement. Add it in `config.xml`, so that it stays when Cordova creates the `platforms/ios`
   folder again:

   ```xml
   <platform name="ios">
     <!-- Development builds use the APNs sandbox, and release builds use production. -->
     <config-file target="*/Entitlements-Debug.plist" parent="aps-environment">
       <string>development</string>
     </config-file>
     <config-file target="*/Entitlements-Release.plist" parent="aps-environment">
       <string>production</string>
     </config-file>
   </platform>
   ```

With Capacitor, the plugin cannot change your iOS project. Add the usage descriptions and the background
modes to `ios/App/App/Info.plist` yourself, and add the **Push Notifications** capability in Xcode.

### Android setup

The SDK adds the permissions that every call needs to your app's manifest. On Android 13 and above, ask
for `POST_NOTIFICATIONS` yourself. Without it, the visitor sees no notification for an incoming call.
Incoming call notifications arrive through your existing FCM setup, with
`ZohoSalesIQ.Notification.registerPush(...)`.

In your `Application` class, also call `ZohoSalesIQCallsPlugin.registerCallbacks(this)`, next to
`ZohoSalesIQPlugin.registerCallbacks(this)` and before `super.onCreate()`. Then the plugin gets the call
events even when a push notification starts your app:

```kotlin
import android.app.Application
import com.zohosalesiq.mobilisten.ZohoSalesIQPlugin
import com.zohosalesiq.mobilisten.calls.ZohoSalesIQCallsPlugin

class MainApplication : Application() {
    override fun onCreate() {
        ZohoSalesIQPlugin.registerCallbacks(this)
        ZohoSalesIQCallsPlugin.registerCallbacks(this)
        super.onCreate()
    }
}
```

The call service runs as a phone call and microphone foreground service. Google Play requires each app
that targets Android 14 or above to declare these types. In Play Console, go to **App content**, open
**Foreground service permissions**, and describe how your app uses voice calls.

## Initialization

On iOS, you must initialize the calls module before you initialize the core SDK. Call
`ZohoSalesIQCalls.initialiseForiOS()` first, and then call `ZohoSalesIQ.initialize`. Android does not
need it, so wrap it in a `cordova.platformId` check:

```js
document.addEventListener('deviceready', function () {
  var isiOS = cordova.platformId === 'ios';
  if (isiOS) {
    // iOS only. This must run before ZohoSalesIQ.initialize().
    ZohoSalesIQCalls.initialiseForiOS();
  }

  ZohoSalesIQ.initialize({
    appKey: isiOS ? '<IOS_APP_KEY>' : '<ANDROID_APP_KEY>',
    accessKey: isiOS ? '<IOS_ACCESS_KEY>' : '<ANDROID_ACCESS_KEY>',
  }).then(function () {
    return ZohoSalesIQCalls.isEnabled();
  }).then(function (enabled) {
    if (enabled) {
      ZohoSalesIQCalls.start(null, true); // Start a new call with the active call screen.
    }
  });
});
```

## Documentation

- [Installation guide](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-installation.html):
  the Calls section has the optional permissions, the iOS VoIP setup, and the Capacitor steps.
- [API reference](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-sdk-set-launcher-visibility.html)

## License

MIT
