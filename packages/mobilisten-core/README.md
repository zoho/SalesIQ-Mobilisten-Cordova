[![Platforms](https://img.shields.io/badge/Platforms-iOS%20%7C%20Android-green.svg)](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-installation.html) [![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://www.npmjs.com/package/@zoho-corp/cordova-salesiq-mobilisten-core)

# Zoho SalesIQ Cordova SDK (Mobilisten): core plugin

`@zoho-corp/cordova-salesiq-mobilisten-core` is the core plugin of the Zoho SalesIQ Cordova SDK (Mobilisten).
It contains the shared types, enums, and helpers that the other two plugins use, and the native
MobilistenCore dependency. It makes them available through the global `ZohoSalesIQCore` object.

You do not use this plugin on its own. It works with these plugins:

| Plugin | What it adds |
|--------|--------------|
| [`@zoho-corp/cordova-salesiq-mobilisten`](https://www.npmjs.com/package/@zoho-corp/cordova-salesiq-mobilisten) | Chat, the launcher, the Knowledge Base, and notifications, through the global `ZohoSalesIQ` object. |
| [`@zoho-corp/cordova-salesiq-mobilisten-calls`](https://www.npmjs.com/package/@zoho-corp/cordova-salesiq-mobilisten-calls) | Voice calls, through the global `ZohoSalesIQCalls` object. |

## Installation

**Cordova and Ionic (Cordova) projects**

You do not need to add this plugin yourself. The main plugin declares it as a dependency, so the
Cordova CLI adds it with the main plugin:

```bash
cordova plugin add @zoho-corp/cordova-salesiq-mobilisten
```

**Ionic with Capacitor projects**

Capacitor does not add a plugin's dependencies for you, so install the core plugin together with the
main plugin. Then copy the plugins into the native projects:

```bash
npm install @zoho-corp/cordova-salesiq-mobilisten-core @zoho-corp/cordova-salesiq-mobilisten
npx cap sync
```

For the complete setup, including your App Key and Access Key, see the
[@zoho-corp/cordova-salesiq-mobilisten](https://www.npmjs.com/package/@zoho-corp/cordova-salesiq-mobilisten) plugin.

## ProGuard and R8 (Android)

In a Cordova project, this plugin adds the R8 rules that a minified Android build needs, so you do not
need your own. With Capacitor, copy the rules from the `src/android/zohosalesiq-proguard-rules.pro` file
of this package into your app's `proguard-rules.pro` file.

## Documentation

- [Installation guide](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-installation.html)
- [API reference](https://www.zoho.com/salesiq/help/developer-section/cordova-ionic-sdk-set-launcher-visibility.html)

## License

MIT
