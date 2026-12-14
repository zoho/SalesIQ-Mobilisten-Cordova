[![Platforms](https://img.shields.io/badge/Platforms-iOS%20%7C%20Android-green.svg)](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-installation.html) [![Version](https://img.shields.io/badge/version-9.0.0-blue.svg)](https://www.npmjs.com/package/@zoho-corp/cordova-salesiq-mobilisten)

# Zoho SalesIQ Cordova SDK (Mobilisten)

The Zoho SalesIQ Cordova SDK (Mobilisten) lets you add live chat, chatbots, the Knowledge Base, and
voice calls to your Cordova, Ionic, or Capacitor app. The plugin wraps the native Android and iOS SDKs,
and gives you one `ZohoSalesIQ` JavaScript API.

The SDK comes as three plugins:

| Plugin | What it adds |
|--------|--------------|
| `@zoho-corp/cordova-salesiq-mobilisten` | Chat, the launcher, the Knowledge Base, and notifications, through the global `ZohoSalesIQ` object. |
| `@zoho-corp/cordova-salesiq-mobilisten-core` | Shared types and helpers, through the global `ZohoSalesIQCore` object. The Cordova CLI adds it with the main plugin. |
| `@zoho-corp/cordova-salesiq-mobilisten-calls` | Voice calls, through the global `ZohoSalesIQCalls` object. Add it only if your app uses calls. |

## Requirements

- **Cordova:** Cordova CLI 13 or later, or a supported version of Ionic or Capacitor. Use the
  `cordova-android` 15.0 or later platform and the `cordova-ios` 8.0 or later platform. These platform
  versions need Node.js 20.17 or later.
- **Android:** `minSdkVersion` 24 (Android 7.0) or later, compiled against and targeting SDK 36
  (Android 16), built with JDK 17 or later. The plugin turns on Kotlin for your Android build.
- **iOS:** A deployment target of iOS 15.0 or later, built with Xcode 26.1 or later. In a Cordova
  project, set it in `config.xml`, under the iOS platform, with
  `<preference name="deployment-target" value="15.0" />`.

## Get your App Key and Access Key

To generate your credentials in the SalesIQ console, open **Settings**, select **Brands**, choose your
brand, and select **Mobile SDK**. On the **Installation** page, register each platform separately:

1. Select the **Android** or **iOS** tab. Under **Register your mobile app**, enter your app's
   application ID (Android) or bundle ID (iOS), and click **Generate**.
2. Copy the App Key and Access Key that were generated.

The Android and iOS registrations are separate, and each one has its own App Key and Access Key. Your
app chooses the right pair while it runs, with a `cordova.platformId` check.

## Installation

**Cordova and Ionic (Cordova) projects**

```bash
cordova plugin add @zoho-corp/cordova-salesiq-mobilisten
```

The Cordova CLI also adds the plugin's dependency, `@zoho-corp/cordova-salesiq-mobilisten-core`.

**Ionic with Capacitor projects**

```bash
npm install @zoho-corp/cordova-salesiq-mobilisten-core @zoho-corp/cordova-salesiq-mobilisten
npx cap sync
```

Capacitor does not add a plugin's dependencies for you, so also install
`@zoho-corp/cordova-salesiq-mobilisten-core`. Capacitor runs Cordova plugins through its compatibility layer,
so the same global `ZohoSalesIQ` API is available. Capacitor also needs a few settings in its native
projects. The Capacitor apps section of the installation guide lists them.

When you build a platform, the native SalesIQ SDKs are set up for you. On Android, the plugin adds a
Gradle dependency and the Zoho Maven repository. On iOS, it adds a CocoaPods pod.

### Upgrading from `cordova-zohosalesiq-mobilisten`

The old single plugin, `cordova-zohosalesiq-mobilisten`, is no longer maintained. Remove it before you
add the new plugin, because both plugins contain the same native files:

```bash
cordova plugin rm cordova-zohosalesiq-mobilisten
cordova plugin add @zoho-corp/cordova-salesiq-mobilisten
```

The new plugin renames, moves, and removes some APIs. Read the Migration guide in the documentation
before you upgrade.

## Register the plugin callbacks on Android

On Android, a push notification can start your app without opening it. In that case, the web view does
not load, so the plugins and your `deviceready` code do not run. To make sure that the SDK has its
listeners from the start, call `ZohoSalesIQPlugin.registerCallbacks` from an `Application` class, before
`super.onCreate()`:

```kotlin
package com.example.app // Use your app's package name.

import android.app.Application
import com.zohosalesiq.mobilisten.ZohoSalesIQPlugin

class MainApplication : Application() {
    override fun onCreate() {
        // Register the callbacks before super.onCreate().
        ZohoSalesIQPlugin.registerCallbacks(this)
        super.onCreate()
    }
}
```

If your app already has an `Application` class, add the call to that class instead. The Getting
started section of the installation guide shows how to add the class in a Cordova or Capacitor project.

## Initialization

Initialize Mobilisten once, after Cordova fires its `deviceready` event. Use the App Key and Access Key
for the platform that your app is running on. The plugin makes a global `ZohoSalesIQ` object available
after `deviceready`, so you do not need a `require` or `import` statement.

```js
document.addEventListener('deviceready', function () {
  // Android and iOS are separate registrations in the console. Pick the right pair at runtime.
  var isiOS = cordova.platformId === 'ios';
  var appKey = isiOS ? '<IOS_APP_KEY>' : '<ANDROID_APP_KEY>';
  var accessKey = isiOS ? '<IOS_ACCESS_KEY>' : '<ANDROID_ACCESS_KEY>';

  ZohoSalesIQ.initialize({ appKey: appKey, accessKey: accessKey })
    .then(function () {
      // The SDK is ready. You can now call other APIs, show the launcher, and register listeners.
      ZohoSalesIQ.Launcher.show(ZohoSalesIQ.Launcher.VisibilityMode.ALWAYS);
    })
    .catch(function (error) {
      console.error('Mobilisten init failed', error.code, error.message);
    });
}, false);
```

Initialization is asynchronous, and `initialize` returns a Promise. Make every other SDK call only after
initialization succeeds, inside `then()`.

## Voice calls

Voice calls come in a separate plugin, `@zoho-corp/cordova-salesiq-mobilisten-calls`, which you use through
the global `ZohoSalesIQCalls` object. Add it next to the main plugin only if you use calls.

## Documentation

- [Installation guide](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-installation.html):
  permissions, push notifications, Capacitor setup, and the Migration guide.
- [API reference](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-sdk-set-launcher-visibility.html):
  every API, with examples.
- [Example app](https://github.com/zoho/SalesIQ-Mobilisten-Cordova/tree/master/example/cordova): a
  complete, working integration. Add your keys and run it.

## License

MIT
