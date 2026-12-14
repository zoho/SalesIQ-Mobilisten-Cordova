![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-black.svg)
![Cordova](https://img.shields.io/badge/Apache%20Cordova-web%20app-e8e8e8.svg?logo=apachecordova)
![SalesIQ Mobilisten](https://img.shields.io/badge/SalesIQ%20Mobilisten-Cordova-1a73e8.svg)

# Mobilisten sample app for Cordova

This sample app shows the Zoho SalesIQ Cordova SDK (Mobilisten) at work. It uses all three plugins,
`@zoho-corp/cordova-salesiq-mobilisten-core`, `@zoho-corp/cordova-salesiq-mobilisten`, and
`@zoho-corp/cordova-salesiq-mobilisten-calls`, and it has a row for every public API of the three plugins.
QA uses it to test each release on Android and iOS.

The same web app also runs in a Capacitor shell. See the [Capacitor sample](../capacitor/README.md).

The app initializes the SDK by itself when it starts, so there is no button for it. The screens show
the current status and let you call each API. The sample does not use deprecated APIs.

## What the sample covers

The **Home** screen opens every other screen:

- **Zylker store** is a small shopping app with SalesIQ built in. The SalesIQ launcher is hidden on
  the store pages, and it comes back with your last Launcher setting when you leave the store. The
  store starts its chats with `Chat.start` and `Chat.startWithTrigger`, with a custom chat ID for
  each product, order, or cart. If a chat cannot start, the store opens the linked chat with
  `present`.
- **Chat** starts chats and triggers, gets and ends a chat, and sets the chat titles, waiting time,
  and feedback. It also registers chat actions, sets conversation attributes and the data provider,
  registers the trigger data provider, and shows or hides each chat component. The **Orders** demo starts one chat per order.
- **Calls** starts and ends voice calls, shows the current call and recent calls, and sets the call
  view mode, titles, and components. It sets the reply messages on Android and the CallKit icon on
  iOS, from the bundled `res/ios/SalesIQCallKitIcon.png`.
- **Launcher** sets the visibility mode, the custom launcher mode, drag to dismiss, the operator
  image, and the press duration. On Android it also sets the position. It can refresh the launcher.
- **Visitor** updates the visitor profile with `Visitor.updateProfile`, performs a custom action, and
  registers and unregisters a visitor.
- **Knowledge base** switches between Articles and FAQs. It searches and pages through them, opens a
  single resource, and shows the categories and departments. It also sets the visibility, grouping, and recently viewed count.
- **Homepage & help center** turns the homepage and its widgets on and off, and asks the help center
  a question.
- **Core & configuration** shows the SDK status and holds the global settings. The **Department** row
  picks the department for the store chats, or none. The sample has no hard-coded departments. This
  screen also has the `present` builder, the language, the page title, the operator email, and the
  session ID. It also holds the fonts, the configuration flags, and the theme rows for both platforms. It registers
  the iOS strings file, `res/ios/MobilistenLocalizable.strings`, and calls the Core helpers.
  **Refresh data** and **URI scheme** open their own screens.
- **Notifications** shows the push status and the badge count. It sets the in-app notifications and
  the action source, and it registers, registers again, and turns off push. It can also handle a
  sample push and, on iOS, open the chat of the last push.
- **Events console** lists every SDK event as it arrives. The badge on its Home row counts the
  events that you have not seen yet. This screen can also remove the event listeners and add them
  again.
- **Settings** opens from the top of the Home screen. It stores your App Key and Access Key, and it
  sets the appearance, the language, and the debug logs. On iOS it writes, clears, and moves the log
  file.

Rows marked **iOS** or **Android** call an API that works on that platform only. On the other
platform the API does nothing. The one exception is `Logger.writeLogForiOS`, which fails with the
error code `-1025` on Android, so **Write log entry** shows that code there.

On iOS, the Calls plugin registers for VoIP push notifications by itself when the app starts. The
sample does not call `enableVoIP`.

## Prerequisites

- Node.js 20.17 or later, and the Apache Cordova CLI (`npm install -g cordova`).
- **Android:** JDK 17 and the Android SDK. The project uses `cordova-android` 15.1, with `minSdk` 24,
  `compileSdk` 36, `targetSdk` 36 (the level Google Play requires), and Kotlin 2.1.0.
- **Android SalesIQ SDK:** The plugins use `mobilisten` `9.1.0`, `mobilisten-core` `0.1.7`, and
  `mobilisten-calls` `0.1.6`. Gradle downloads them from Zoho Maven, which `build-extras.gradle`
  lists. No credentials are needed.

- **iOS:** A Mac with Xcode and CocoaPods. The project uses `cordova-ios` 8.1, with a deployment
  target of iOS 15.0.
- A `google-services.json` file from a Firebase project, for every Android build. The
  [Firebase setup](#firebase-setup) section explains how to get it.
- A Zoho SalesIQ brand with an App Key and Access Key for the app ID
  `com.zoho.salesiq.mobilisten.showcase`, one pair for Android and one for iOS.

In this repository, the sample adds the plugins from `../../packages/`, so run it from inside the
repository.

## Build and run from a fresh checkout

1. Clone the repository. From the repository root, install the dependencies:

   ```sh
   npm install
   ```

2. Build the three plugins from the repository root. Build the core plugin first, because the other
   two depend on it:

   ```sh
   npm run build -w @zoho-corp/cordova-salesiq-mobilisten-core
   npm run build -w @zoho-corp/cordova-salesiq-mobilisten
   npm run build -w @zoho-corp/cordova-salesiq-mobilisten-calls
   ```

3. Add your keys, as described in [Add your App Key and Access Key](#add-your-app-key-and-access-key).
   For an Android build, also put your `google-services.json` file in `example/cordova/`, as described in
   [Firebase setup](#firebase-setup). The Android build fails without it.

4. From `example/cordova/`, add the plugins and the platforms:

   ```sh
   cd example/cordova
   npm run prepare:plugins
   cordova platform add android
   cordova platform add ios
   ```

   Add the iOS platform on a Mac only.

5. Build the app and run it on a device or an emulator:

   ```sh
   npm run android
   npm run ios
   ```

   To build without running, use `npm run build:android` or `npm run build:ios`. Test calls on a
   physical device.

Every `cordova prepare`, `build`, and `run` compiles the sample's TypeScript from `src/` into
`www/js/`, through the `before_prepare` hook. Edit the files in `src/`, not the compiled files.

If `cordova platform add` cannot download `cordova-android` or `cordova-ios`, your npm registry may
not have them. Run the command with the public registry, for example
`npm_config_registry=https://registry.npmjs.org cordova platform add android`.

For an iOS device build, set your signing team in Xcode (`platforms/ios/App.xcworkspace`), or in a
`build.json` file in `example/cordova/`. The `build.json` file is gitignored.

## Refresh the plugins in an existing checkout

Cordova copies each plugin into the sample's `plugins/` and `platforms/` folders when you add it.
Later changes in `../../packages/`, for example after you switch branches, do not reach the app until
you add the plugins again:

1. From the repository root, build the plugins, core first, as in step 2 of the previous section.
2. From `example/cordova/`, remove the three plugins, add them again, and prepare the platforms:

   ```sh
   cordova plugin rm @zoho-corp/cordova-salesiq-mobilisten-calls @zoho-corp/cordova-salesiq-mobilisten @zoho-corp/cordova-salesiq-mobilisten-core --nosave
   cordova plugin add ../../packages/mobilisten-core ../../packages/mobilisten ../../packages/mobilisten-calls --nosave
   cordova prepare
   ```

3. Run the app again with `npm run android` or `npm run ios`.

The Calls plugin is removed first and added last, because it depends on the other two plugins. The
`--nosave` option keeps `package.json` and `config.xml` unchanged.

## Add your App Key and Access Key

Android and iOS are separate apps in the SalesIQ console, and each one has its own App Key and
Access Key. The sample picks the pair for the platform that it runs on. Until you add the keys, the
app shows a **Keys required** state. You can add them in two ways:

- **In the app.** Open **Settings**, enter the App Key and Access Key, and select **Save keys**. The
  keys are kept in `localStorage`, and the SDK uses them the next time the app starts.
- **In a local file.** Copy `www/js/credentials.local.sample.js` to `www/js/credentials.local.js`, and
  fill in the `android` and `ios` keys. The file is gitignored, so your keys stay on your computer.
  The app uses these values when `localStorage` has no key.

Generate the keys for `com.zoho.salesiq.mobilisten.showcase` in the SalesIQ console.

## Push notifications

The sample shows both ways to set up SalesIQ push notifications, like the Flutter and React Native
samples. A mode setting selects one of them.

### Modes

- **`native`** is the default. The app's native layer receives the FCM messages and passes them to
  the SDK. On Android, `MobilistenFirebaseMessagingService`, from the bundled
  `cordova-plugin-mobilisten-push` plugin, calls `ZohoSalesIQPlugin.handleNotification` and
  `ZohoSalesIQPlugin.enablePush`.
- **`js`** receives the push messages in JavaScript through `cordova-plugin-firebase-messaging`
  (`getToken` and `onMessage`). The app passes them to the SDK with
  `ZohoSalesIQ.Notification.registerPush`, `isSDKMessage`, and `process`. Check
  `src/config/push.ts` for the code.

Only one `FirebaseMessagingService` can receive `com.google.firebase.MESSAGING_EVENT`, so the mode
selects the service that is active.

On Android, a push can start the app without opening it. The web view does not load then, so the
plugins do not load either. For this reason, the sample has its own Application class,
`native/android/MainApplication.kt`, which calls `ZohoSalesIQPlugin.registerCallbacks` and
`ZohoSalesIQCallsPlugin.registerCallbacks` when the app starts. `config.xml` copies the class into the
Android app and sets it as the application in the manifest.

### Switch modes

Set the mode in two places, and keep them the same:

1. In `config.xml`, set `<preference name="SIQPushMode" value="native" />` or `value="js"`. The
   `hooks/after_prepare/020-push-mode.js` hook keeps the matching FCM service and removes the other.
2. In `src/config/push.ts`, set `PUSH_MODE`. This setting turns on the `js` flow in JavaScript.

### Firebase setup

Push notifications need a Firebase app, as in the Flutter and React Native samples:

1. Create a Firebase project with an Android app whose package name is
   `com.zoho.salesiq.mobilisten.showcase`.
2. Download `google-services.json` and put it in `example/cordova/`. The file is gitignored, so never commit
   it. The push-mode hook copies it into the Android app when you prepare the platform.
3. On iOS, `GoogleService-Info.plist` is optional, and push does not need it. Put it in `example/cordova/`
   only if you want Firebase on iOS. Without it, Firebase stays off and the app still starts.
4. In the SalesIQ console, turn on push notifications for your brand. Then upload the FCM service
   account key for Android, and the APNs key or certificate for iOS. The service account key must come
   from the same Firebase project as `google-services.json`. For the steps, check the **Push
   notifications** section of the SDK documentation.

Without `google-services.json`, `cordova prepare` still succeeds, but the Android build fails at the
Google services step.

On iOS, the sample uses APNs directly, without Firebase, in both modes. The bundled
`cordova-plugin-mobilisten-push` plugin has a native handler, `SIQAPNsPushHandler.m`, which receives
the APNs device token and registers it with the SDK. A development build registers as a test device,
with the sandbox APNs environment. TestFlight and App Store builds register with production. When the
SDK fires `RE_REGISTER_PUSH`, the sample calls `ZohoSalesIQ.Notification.reRegisterPush()`, and the
handler registers the new token.

On iOS, `cordova-plugin-firebase-messaging` delivers a tap on a notification to `onBackgroundMessage`.
The sample passes the tap to `ZohoSalesIQ.Notification.handlePushNotificationAction()`, which opens
the chat. A notification that arrives while the app is open goes to `ZohoSalesIQ.Notification.process()`.
From Mobilisten 11.1.0, `process()` never opens the chat.

A long press on a SalesIQ chat notification shows a **Reply** action. The native handler registers the
`GRPCHATMSG` category with that action, and passes the typed reply to the SDK. The JavaScript push plugin
cannot do this, because it passes neither the action nor the text.

## Check the API coverage

The sample has a row for every public API of the three plugins. To confirm it, compile the sample
and run the coverage check from the repository root:

```sh
npm run build -w mobilisten-qa-example
node tools/coverage/check-coverage.mjs
```

The check reads the compiled files in `example/cordova/www/js/`. It exits with `0` when the sample calls
every public method and offers every selectable value, and it lists the gaps otherwise. A few
entries are left out on purpose, each with a reason, in `tools/coverage/manifest.json`. For example,
the sample does not call `enableVoIP` or `handleVOIPNotificationAction`, because the Calls plugin
handles VoIP push notifications natively.

## Screenshots

These are placeholders. Add the images to `screenshots/` to fill in this section.

| Home | Visitor | Settings |
|---|---|---|
| ![Home](screenshots/home-light.png) | ![Visitor](screenshots/visitor.png) | ![Settings](screenshots/settings.png) |

## Design system

All six Mobilisten sample apps (React Native, Android with Compose, Flutter, Cordova, iOS SwiftUI,
and iOS UIKit) share one design system. They use the same tokens for color, spacing, and type, the
same components, and the same eleven main screens. No page in this app hard-codes a color, size, or
font. Every value comes from `www/css/tokens.css`.

## Light and dark mode

The app follows the appearance of the device by default. To change it, open **Settings** and choose
**Light**, **Dark**, or **System**. Each color token has a light value and a dark value, and both
are checked for WCAG AA contrast.
