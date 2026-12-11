#!/usr/bin/env node
/**
 * Push-mode selector + Firebase config copy — the Cordova analog of the RN sample's
 * nativePush/jsPush product flavors.
 *
 * 1) SIQPushMode (config.xml): only ONE FirebaseMessagingService may receive
 *    com.google.firebase.MESSAGING_EVENT. Both the app's native service
 *    (cordova-plugin-mobilisten-push) and cordova-plugin-firebase-messaging's service get merged
 *    into the manifest at prepare; this hook removes whichever does NOT match the mode:
 *      "native" → keep MobilistenFirebaseMessagingService (native forwards FCM: handleNotification/enablePush)
 *      "js"     → keep the firebase plugin's service (JS forwards via src/config/push.ts)
 *    Keep in sync with PUSH_MODE in src/config/push.ts.
 *
 * 2) google-services.json: push needs a Firebase app. Rather than a resource-file (which would make
 *    `cordova prepare` fail when the file is absent), this hook copies example/google-services.json into
 *    the generated app if it exists. Provide your own (gitignored); the Android build's google-services
 *    plugin needs it. If it's absent, prepare still succeeds — only a push build needs it.
 */
const fs = require('fs');
const path = require('path');

const NATIVE_SVC = 'com.zoho.salesiq.mobilisten.showcase.MobilistenFirebaseMessagingService';
const JS_SVC = 'by.chemerisuk.cordova.firebase.FirebaseMessagingPluginService';

// Writes one line of hook output to the Cordova CLI.
function log(message) {
    process.stdout.write('[push-mode] android: ' + message + '\n');
}

module.exports = function (context) {
    const root = context.opts.projectRoot;
    let mode = 'native';
    try {
        const configXml = fs.readFileSync(path.join(root, 'config.xml'), 'utf8');
        const pushModeMatch = configXml.match(/<preference\s+name="SIQPushMode"\s+value="([^"]+)"/i);
        if (pushModeMatch) {
            mode = pushModeMatch[1].trim().toLowerCase();
        }
    } catch (e) { /* default native */ }
    if (mode !== 'js' && mode !== 'native') {
        mode = 'native';
    }

    const platforms = context.opts.platforms || [];
    if (platforms.indexOf('android') === -1) {
        return;
    }

    const appDir = path.join(root, 'platforms', 'android', 'app');

    // (1) select the active FCM service
    const removeName = mode === 'js' ? NATIVE_SVC : JS_SVC;
    const manifest = path.join(appDir, 'src', 'main', 'AndroidManifest.xml');
    if (fs.existsSync(manifest)) {
        let xml = fs.readFileSync(manifest, 'utf8');
        const escapedName = removeName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const servicePattern = new RegExp('\\s*<service\\b[^>]*android:name="' + escapedName + '"[\\s\\S]*?</service>', 'g');
        const updatedXml = xml.replace(servicePattern, '');
        if (updatedXml !== xml) {
            fs.writeFileSync(manifest, updatedXml, 'utf8');
            log('mode=' + mode + ' → removed ' + removeName);
        } else {
            log('mode=' + mode + ' → ' + removeName + ' not present (nothing to remove)');
        }
    }

    // (2) copy google-services.json into the app if the developer provided one
    const src = path.join(root, 'google-services.json');
    const dst = path.join(appDir, 'google-services.json');
    if (fs.existsSync(src)) {
        fs.copyFileSync(src, dst);
        log('copied google-services.json into app');
    } else {
        log('google-services.json not found in project root — a push build needs it (drop yours in example/).');
    }
};
