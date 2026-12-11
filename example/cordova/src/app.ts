/**
 * app.ts — the sample app's startup code.
 *
 * When the app launches it:
 *   1. Loads your saved settings (SalesIQ keys + theme) from local storage,
 *      falling back to the values in credentials.local.js.
 *   2. Applies the chosen light/dark theme.
 *   3. Starts listening for chat + call events.
 *   4. Automatically initializes the SalesIQ SDK with your keys.
 *   5. Wires up push-notification handling.
 *   6. Shows the first screen (based on the URL hash).
 *
 * Initialization and push are AUTOMATIC — there are no "Init" or "Register push"
 * buttons; the screens only show the current status.
 */
(function (global) {
    'use strict';

    // `App` is the shared object every screen uses (also reachable as window.MQA).
    const App = global.MQA = global.MQA || {};

    // Tag the root element with the runtime platform so CSS can adapt to how each
    // platform handles the system bars. On Android (cordova-android 15+) the native
    // layer already insets the WebView below the status/navigation bars, so the CSS
    // safe-area padding must NOT be applied there — it would double the top/bottom gap.
    // iOS keeps it, because its WKWebView is full-bleed under viewport-fit=cover.
    const runtimePlatform = (global.cordova && global.cordova.platformId) || 'browser';
    document.documentElement.classList.add('platform-' + runtimePlatform);

    // ── Settings: SalesIQ keys + theme, remembered in local storage ────────────
    const STORAGE_APP_KEY = 'mqa.appKey';
    const STORAGE_ACCESS_KEY = 'mqa.accessKey';
    const STORAGE_THEME = 'mqa.theme'; // 'light' | 'dark' | 'system'

    // Android and iOS are separate SalesIQ apps, each with its own keys. This
    // returns which platform we're on so we use the matching key pair.
    function currentPlatform(): string {
        const platform = (global.cordova && global.cordova.platformId) || 'browser';
        return (platform === 'ios') ? 'ios' : 'android'; // browser/others reuse the Android keys
    }

    // A storage key is scoped per-platform, e.g. 'mqa.appKey.android'.
    function platformStorageKey(baseKey: string): string { return baseKey + '.' + currentPlatform(); }

    // Read a default key from credentials.local.js when local storage is empty.
    function credentialFromFile(keyName: string): string {
        const credentials = global.MQA_CREDENTIALS || {};
        // Preferred shape: { android: { appKey, accessKey }, ios: { appKey, accessKey } }
        const perPlatform = credentials[currentPlatform()];
        if (perPlatform && typeof perPlatform === 'object') {
            return (perPlatform[keyName] || '').toString();
        }
        // Older shape: { appKey, accessKey } — the same pair for both platforms.
        return (credentials[keyName] || '').toString();
    }

    App.settings = {
        get appKey() { return localStorage.getItem(platformStorageKey(STORAGE_APP_KEY)) || credentialFromFile('appKey'); },
        set appKey(value: string) { localStorage.setItem(platformStorageKey(STORAGE_APP_KEY), value || ''); },
        get accessKey() { return localStorage.getItem(platformStorageKey(STORAGE_ACCESS_KEY)) || credentialFromFile('accessKey'); },
        set accessKey(value: string) { localStorage.setItem(platformStorageKey(STORAGE_ACCESS_KEY), value || ''); },
        get themeMode() { return localStorage.getItem(STORAGE_THEME) || 'system'; },
        set themeMode(value: string) { localStorage.setItem(STORAGE_THEME, value || 'system'); }
    };

    // True only when both keys are present and aren't the "<paste here>" placeholders.
    App.hasKeys = (): boolean => {
        const appKey = (App.settings.appKey || '').trim();
        const accessKey = (App.settings.accessKey || '').trim();
        if (!appKey || !accessKey) { return false; }
        if (appKey.indexOf('<') === 0 || accessKey.indexOf('<') === 0) { return false; }
        return true;
    };

    // ── Init status: what the Home screen shows ────────────────────────────────
    // One of: 'initializing' | 'initialized' | 'failed' | 'keysRequired'
    App.initStatus = App.hasKeys() ? 'initializing' : 'keysRequired';
    App.initError = null;

    // Screens can subscribe to status changes; onInitStatus returns an unsubscribe fn.
    let initStatusListeners: any[] = [];
    App.onInitStatus = (listener: any) => {
        initStatusListeners.push(listener);
        return function unsubscribe() {
            initStatusListeners = initStatusListeners.filter((registered) => registered !== listener);
        };
    };
    function setInitStatus(status: string, error?: any): void {
        App.initStatus = status;
        App.initError = error || null;
        initStatusListeners.forEach((listener) => { try { listener(status, error); } catch (e) { /* A failing listener must not stop the others. */ } });
    }
    App._setInitStatus = setInitStatus;

    // ── Theme (light / dark / follow the OS) ───────────────────────────────────
    App.applyThemeMode = (mode: string): void => {
        const root = document.documentElement;
        if (mode === 'light') { root.setAttribute('data-theme', 'light'); }
        else if (mode === 'dark') { root.setAttribute('data-theme', 'dark'); }
        else { root.removeAttribute('data-theme'); } // 'system' → follow the OS setting
        syncStatusBarColor();
    };

    function isDarkThemeActive(): boolean {
        const mode = App.settings.themeMode;
        if (mode === 'dark') { return true; }
        if (mode === 'light') { return false; }
        return !!(global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches);
    }

    // Match the native status bar (clock/battery area) to the current theme. Two paths,
    // because the two platforms handle the system bars differently:
    //   • iOS   — the cordova-plugin-statusbar API (window.StatusBar), scoped to iOS.
    //   • Android (cordova-android 15+) — the platform's built-in SystemBarPlugin. The
    //     legacy statusbar plugin is intentionally NOT installed on Android: its deprecated
    //     setSystemUiVisibility()/setStatusBarColor() calls fight the platform's edge-to-edge
    //     window insets and leave content drawn under the status bar. SystemBarPlugin also
    //     flips the status-bar icon contrast automatically from the colour we pass.
    function hexToRgb(hex: string): { r: number; g: number; b: number } {
        const colorValue = parseInt(hex.replace('#', ''), 16);
        return { r: (colorValue >> 16) & 255, g: (colorValue >> 8) & 255, b: colorValue & 255 };
    }
    function syncStatusBarColor(): void {
        const dark = isDarkThemeActive();
        const hex = dark ? '#0B1220' : '#FBFBFD'; // dark / light page background
        try {
            if (global.StatusBar && typeof StatusBar.backgroundColorByHexString === 'function') {
                StatusBar.backgroundColorByHexString(hex);
                if (dark) { StatusBar.styleLightContent(); } else { StatusBar.styleDefault(); }
                return;
            }
            if (global.cordova && cordova.exec) {
                const { r, g, b } = hexToRgb(hex);
                cordova.exec(null, null, 'SystemBarPlugin', 'setStatusBarBackgroundColor', [r, g, b, 1]);
            }
        } catch (e) { /* status bar control may be unavailable (e.g. browser preview) */ }
    }

    function setUpThemeSync(): void {
        App.applyThemeMode(App.settings.themeMode);
        // When following the OS and the OS flips light/dark, re-sync the status bar.
        if (global.matchMedia) {
            const mediaQuery = global.matchMedia('(prefers-color-scheme: dark)');
            const onOsThemeChange = () => { if (App.settings.themeMode === 'system') { syncStatusBarColor(); } };
            if (mediaQuery.addEventListener) { mediaQuery.addEventListener('change', onOsThemeChange); }
            else if (mediaQuery.addListener) { mediaQuery.addListener(onOsThemeChange); }
        }
    }

    // ── Automatically initialize the SalesIQ SDK ───────────────────────────────
    function initializeSdk(): void {
        if (!App.hasKeys()) {
            setInitStatus('keysRequired');
            return;
        }
        if (!global.ZohoSalesIQ || !ZohoSalesIQ.initialize) {
            setInitStatus('failed', { code: 'NO_PLUGIN', message: 'ZohoSalesIQ plugin not available' });
            return;
        }
        setInitStatus('initializing');
        try {
            // The core SalesIQ call: hand the SDK your app key + access key.
            ZohoSalesIQ.initialize({ appKey: App.settings.appKey, accessKey: App.settings.accessKey })
                .then(function onInitSuccess() {
                    setInitStatus('initialized');
                    App.eventLog.push('system', 'SDK_INITIALIZED', { via: 'initialize' });
                    // The store opens chats with Chat.start. Leave the homepage out of that flow, so the chat
                    // stays on screen after the first question is sent. Core > Runtime configuration turns it back on.
                    ZohoSalesIQ.updateConfiguration(ZohoSalesIQ.ConfigurationKey.ENABLE_HOME_PAGE_BACK_STACK_FOR_CHAT_INITIATION, false);
                    setUpPushNotifications();
                })
                .catch(function onInitError(error: any) {
                    setInitStatus('failed', toReadableError(error));
                    App.eventLog.push('system', 'SDK_INIT_FAILED', toReadableError(error));
                });
        } catch (error) {
            setInitStatus('failed', toReadableError(error));
        }
    }

    // Turn any error shape (string, JSON string, or object) into a { code, message } object.
    App.normalizeError = toReadableError;
    function toReadableError(error: any): any {
        if (!error) { return { code: 'UNKNOWN', message: 'Unknown error' }; }
        if (typeof error === 'string') {
            try { const parsed = JSON.parse(error); if (parsed && typeof parsed === 'object') { return parsed; } } catch (e) { /* Not JSON: keep the error as it is. */ }
            return { message: error };
        }
        if (error.message || error.code) { return { code: error.code, message: error.message }; }
        return error;
    }

    // Append the real reason (message/code) to a failure toast so users see WHY, not just
    // "Failed". Use inside catch handlers for user-initiated actions; '' when there's no detail.
    App.reason = function reason(error: any): string {
        const e = toReadableError(error);
        const detail = e && (e.message || e.code);
        return detail ? (': ' + detail) : '';
    };

    // ── Push notifications (handled automatically) ─────────────────────────────
    // There's no "register" button. Your real app wires its FCM/APNs token; here we
    // just expose a hook so any push payload Cordova delivers can be handed to the
    // SDK via Notification.process(), which updates unread counts.
    App.pushStatus = 'auto'; // 'auto' | 'connected' | 'unavailable'
    function setUpPushNotifications(): void {
        if (!global.ZohoSalesIQ || !ZohoSalesIQ.Notification) {
            App.pushStatus = 'unavailable';
            return;
        }
        App.pushStatus = 'connected';
        App.processPushPayload = (payload?: any) => {
            try {
                // Notification.process() is fire-and-forget: the native SDK reports no result.
                ZohoSalesIQ.Notification.process(payload || {});
                App.eventLog.push('notification', 'PUSH_PROCESSED', payload);
            } catch (e) { App.eventLog.push('notification', 'PUSH_ERROR', toReadableError(e)); }
        };

        // JS push flow (SIQPushMode='js'): receive FCM in JS via cordova-plugin-firebase-messaging
        // and forward to the SDK. In 'native' mode the Android FCM service forwards natively. On iOS,
        // the sample's native handler registers the APNs token, and this flow asks for the
        // notification permission and passes the messages on.
        if (App.isJsPush || runtimePlatform === 'ios') { setUpJsPush(); }
    }

    // Wire cordova-plugin-firebase-messaging -> SalesIQ for the JS push flow (mirrors the RN sample).
    function setUpJsPush(): void {
        const messaging = ((global as any).cordova && (global as any).cordova.plugins
            && (global as any).cordova.plugins.firebase && (global as any).cordova.plugins.firebase.messaging) || null;
        if (!messaging) {
            App.eventLog.push('notification', 'PUSH_JS_UNAVAILABLE', { plugin: 'cordova-plugin-firebase-messaging' });
            return;
        }
        // SalesIQ needs the FCM token on Android and the APNs device token on iOS. On iOS, the sample's
        // native handler (cordova-plugin-mobilisten-push) registers the APNs token with APNs directly,
        // without Firebase, so JavaScript registers the token only on Android.
        const registersTokenInJs = runtimePlatform !== 'ios';
        const getToken = () => messaging.getToken();
        const register = (token: string) => {
            if (!token) {
                App.eventLog.push('notification', 'PUSH_TOKEN_MISSING', { platform: runtimePlatform });
                return;
            }
            ZohoSalesIQ.Notification.registerPush(token, App.PUSH_TEST_DEVICE)
                .then(() => { App.eventLog.push('notification', 'PUSH_TOKEN_REGISTERED', { token: token }); })
                .catch((e: any) => { App.eventLog.push('notification', 'PUSH_TOKEN_ERROR', toReadableError(e)); });
        };
        Promise.resolve(messaging.requestPermission ? messaging.requestPermission() : null)
            .catch(function () { /* permission optional */ })
            .then(function () { return registersTokenInJs ? getToken().then(register) : undefined; })
            .catch(function (e: any) { App.eventLog.push('notification', 'PUSH_TOKEN_ERROR', toReadableError(e)); });
        if (registersTokenInJs) {
            messaging.onTokenRefresh(function () { getToken().then(register).catch(function () {}); });
        }
        // iOS: the SDK fires RE_REGISTER_PUSH when it needs the token again. reRegisterPush() registers
        // for remote notifications again, and the native handler passes the new token to the SDK. This
        // is a function, so that the Events screen can attach it again after it removes every listener.
        App.attachPushListeners = (): void => {
            ZohoSalesIQ.addEventListener(ZohoSalesIQ.EVENT.RE_REGISTER_PUSH, function () {
                ZohoSalesIQ.Notification.reRegisterPush();
            });
        };
        App.attachPushListeners();
        const onMessage = function (payload: any) {
            ZohoSalesIQ.Notification.isSDKMessage(payload, function (isSdk: boolean) {
                if (isSdk) {
                    App.processPushPayload(payload);
                    App.eventLog.push('notification', 'PUSH_FORWARDED', payload);
                    // Keep the parsed payload, so the Notifications screen can open its chat (Chat.open, iOS).
                    ZohoSalesIQ.Notification.getPayload(payload,
                        function (parsed: any) { App.lastParsedPushPayload = parsed; },
                        function () { /* not a chat payload */ });
                }
            }, function () {});
        };
        // iOS: cordova-plugin-firebase-messaging delivers a tap on a notification to onBackgroundMessage.
        // From Mobilisten 11.1.0, Notification.process() never opens the chat, so a tap goes to
        // Notification.handlePushNotificationAction() instead, which opens it. onBackgroundMessage also
        // fires for a push that arrives while the app is in the background, without saying which of the
        // two happened, so such a push opens the chat too.
        const onTap = function (payload: any) {
            ZohoSalesIQ.Notification.isSDKMessage(payload, function (isSdk: boolean) {
                if (!isSdk) {
                    return;
                }
                // A null action identifier is a tap on the notification itself.
                ZohoSalesIQ.Notification.handlePushNotificationAction(null, payload, null)
                    .then(() => { App.eventLog.push('notification', 'PUSH_TAP_HANDLED', payload); })
                    .catch((e: any) => { App.eventLog.push('notification', 'PUSH_ERROR', toReadableError(e)); });
                ZohoSalesIQ.Notification.getPayload(payload,
                    function (parsed: any) { App.lastParsedPushPayload = parsed; },
                    function () { /* not a chat payload */ });
            }, function () {});
        };
        messaging.onMessage(onMessage);
        messaging.onBackgroundMessage(runtimePlatform === 'ios' ? onTap : onMessage);
    }

    // ── Simple hash router ─────────────────────────────────────────────────────
    // The screen to show comes from the URL hash (e.g. #chat); unknown → 'home'.
    function currentPageKey(): string {
        const key = (location.hash || '').replace(/^#/, '');
        return (key && App.pages[key]) ? key : 'home';
    }

    // ── Notification permission (Android 13+ runtime prompt) ───────────────────
    // Request the OS notification permission once at startup, publish the result to the app-wide
    // pushStatus store (drives the global header warning bell), then re-check on every resume so the
    // warning clears right after the user enables notifications in Settings and returns. Guarded for
    // browser preview (no plugin) via pushStatus.ts. Independent of SDK init.
    function setUpNotificationPermission(): void {
        const refresh = () => { if (App.refreshNotificationPermission) { App.refreshNotificationPermission(); } };
        if (App.requestNotificationPermission) {
            App.requestNotificationPermission()
                .then((status: string) => { if (App.setPushPermission) { App.setPushPermission(status); } })
                .then(refresh, refresh);
        } else {
            refresh();
        }
        // Cordova fires 'resume' when the app returns to the foreground.
        document.addEventListener('resume', refresh, false);
    }

    function start(): void {
        setUpThemeSync();
        App.attachChatListeners();
        App.attachCallListeners();
        initializeSdk();
        setUpNotificationPermission();

        global.addEventListener('hashchange', () => { App.goToPage(currentPageKey()); });
        App.goToPage(currentPageKey());
    }

    // Cordova fires 'deviceready' once the native side is ready — start then.
    document.addEventListener('deviceready', start, false);

    // Browser preview (no Cordova): start once the DOM is ready.
    if (!global.cordova) {
        document.addEventListener('DOMContentLoaded', () => {
            setTimeout(() => {
                const content = document.getElementById('page-content');
                if (content && !content.children.length) { start(); }
            }, 30);
        });
    }

})(window);
