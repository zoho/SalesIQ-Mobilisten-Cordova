[![SupportedLanguages](https://img.shields.io/badge/Platforms-iOS%20%7C%20%20Android-green.svg)](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-installation.html) [![Version](https://img.shields.io/badge/version-9.0.0-blue.svg)](https://www.npmjs.com/package/@zoho-corp/cordova-salesiq-mobilisten)

# SalesIQ Mobilisten SDK - Cordova Plugin

Connect with customers at every step of their journey. Give them the best in-app live chat experience with Mobilisten. Mobilisten enables customers to reach you from any screen on your app, get their questions answered, and make better purchase decisions.


## Getting Started

**Mobilisten** comes with a set of highly configurable APIs to suit your needs. Get started by generating an App Key and Access Key for your app in the SalesIQ console.


## Requirements

**iOS**: iOS 15.0 or later. Build with Xcode 26 or later.

**Android**: `minSdkVersion` 24 or later, compiled against and targeting SDK 36, built with JDK 17 or later. The plugin turns on Kotlin support for your Android build.

**Cordova**: Cordova CLI 13 or later, with the `cordova-android` 15.0 or later platform and the `cordova-ios` 8.0 or later platform. These platform versions need Node.js 20.17 or later.


## Installation

You can add Mobilisten to your [Apache Cordova](https://cordova.apache.org/) and [Ionic](https://ionicframework.com/) apps. The SDK comes as three plugins:

| Plugin | What it adds |
|--------|--------------|
| `@zoho-corp/cordova-salesiq-mobilisten` | Chat, the launcher, the Knowledge Base, and notifications, through the global `ZohoSalesIQ` object. |
| `@zoho-corp/cordova-salesiq-mobilisten-core` | Shared types and helpers, through the global `ZohoSalesIQCore` object. The main plugin adds it for you. |
| `@zoho-corp/cordova-salesiq-mobilisten-calls` | Voice calls, through the global `ZohoSalesIQCalls` object. Add it only if your app uses calls. |

**Cordova projects**
```bash
cordova plugin add @zoho-corp/cordova-salesiq-mobilisten
cordova plugin add @zoho-corp/cordova-salesiq-mobilisten-calls
```

**Ionic projects**
```bash
ionic cordova plugin add @zoho-corp/cordova-salesiq-mobilisten
ionic cordova plugin add @zoho-corp/cordova-salesiq-mobilisten-calls
```

**Ionic projects that use Capacitor**
```bash
npm install @zoho-corp/cordova-salesiq-mobilisten-core @zoho-corp/cordova-salesiq-mobilisten @zoho-corp/cordova-salesiq-mobilisten-calls
npx cap sync
```

Leave out `mobilisten-calls` if your app does not use voice calls. Capacitor does not install a Cordova
plugin's dependencies, so install `mobilisten-core` yourself.

**Android: register the plugin callbacks**

On Android, a push notification can start your app without loading the plugins. So call
`ZohoSalesIQPlugin.registerCallbacks(this)` from your app's `Application` class, before `super.onCreate()`.
If you use calls, also call `ZohoSalesIQCallsPlugin.registerCallbacks(this)`. The Getting started section
of the documentation shows how to add the class in a Cordova or Capacitor project.

### Upgrading from `cordova-zohosalesiq-mobilisten`

The plugin used to be published as `cordova-zohosalesiq-mobilisten` (version 8.3.0 and earlier). Remove it before you add the new plugin, because both contain the same native files:

```bash
cordova plugin rm cordova-zohosalesiq-mobilisten
cordova plugin add @zoho-corp/cordova-salesiq-mobilisten
```

The new plugin has breaking API changes. Read the Migration guide in the documentation before you upgrade.

Find our detailed installation guide [here](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-installation.html).


## API Documentation
You can find the list of all APIs and their documentation [here](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-sdk-set-launcher-visibility.html) in the **API Reference** section.

</br>
