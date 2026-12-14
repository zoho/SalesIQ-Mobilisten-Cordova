![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-black.svg)
![Capacitor](https://img.shields.io/badge/Capacitor-8-119eff.svg?logo=capacitor)
![SalesIQ Mobilisten](https://img.shields.io/badge/SalesIQ%20Mobilisten-Capacitor-1a73e8.svg)

# Mobilisten sample app for Capacitor

This sample app runs the Zoho SalesIQ Cordova SDK (Mobilisten) in a Capacitor 8 app. Capacitor loads
Cordova plugins, so the app uses the same three plugins as the Cordova sample:
`@zoho-corp/cordova-salesiq-mobilisten-core`, `@zoho-corp/cordova-salesiq-mobilisten`, and
`@zoho-corp/cordova-salesiq-mobilisten-calls`.

It has no web code of its own. Its `webDir` is `../cordova/www`, the web app of the
[Cordova sample](../cordova/README.md), so every screen and every API row of that sample is here too. A
change to the Cordova sample's web code reaches both apps.

## What is different from the Cordova sample

- **Native projects.** Capacitor keeps its `android/` and `ios/` projects in the repository, so the
  settings that the Cordova sample makes in `config.xml` are made in these projects:
  - `android/app/src/main/java/com/zoho/salesiq/mobilisten/showcase/MainApplication.java` registers
    the plugin callbacks before `super.onCreate()`, so a push that starts the app reaches the SDK.
  - `android/build.gradle` lists the SalesIQ Maven repositories.
  - `android/app/src/main/AndroidManifest.xml` adds the notification permission and the optional call
    permissions.
  - `ios/App/App/Info.plist` has the usage texts and the background modes for push and voice calls.
  - The iOS project uses the Cordova sample's `res/ios` files: the flags of
    `MobilistenConfiguration.plist`, the string overrides, and the CallKit icon.
- **Push.** The app uses the native push path of the sample's local plugin,
  `cordova-plugin-mobilisten-push`: an FCM service on Android, and APNs directly on iOS. It does not use
  `cordova-plugin-firebase-messaging`, because that plugin needs Cordova hooks that Capacitor does not
  run.
- **Requirements.** Capacitor 8 needs Node.js 20 or later, JDK 21 for Android, and Xcode with
  CocoaPods for iOS. The app targets Android 7.0 (API 24) and iOS 15.0 or later.

## Run the app

1. Add your SalesIQ app keys to the Cordova sample, as its README describes. The Capacitor app reads
   the same `credentials.local.js` file.
2. Install the packages. First run `npm install` at the repository root, as the Cordova sample
   describes. It installs TypeScript, which builds the shared web app. Then install this app's packages:

   ```bash
   cd example/capacitor
   npm install
   ```

3. For Android, create the Gradle wrapper JAR once. The repository does not include this binary file.
   Copy the plugins into the Android project first, and then create the file with Gradle, which must
   be installed on your computer:

   ```bash
   npx cap sync android
   cd android
   gradle wrapper --gradle-version 8.14.3 --distribution-type all
   cd ..
   ```

4. Build and run the app:

   ```bash
   npm run android
   npm run ios
   ```

   Each script compiles the web code, runs `npx cap sync` to copy the web app and the plugins into
   the native projects, and starts the app. To open a native project in its IDE instead, run
   `npm run open:android` or `npm run open:ios`.

After a change in `../../packages/`, run `npx cap sync` again. It copies the current plugin sources.
