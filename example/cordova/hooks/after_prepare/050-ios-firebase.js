#!/usr/bin/env node
/**
 * iOS Firebase enable/disable — the analog of the Android google-services.json toggle.
 *
 * On iOS, SalesIQ push is delivered over APNs directly; Firebase/FCM is only needed for the
 * JS push flow (cordova-plugin-firebase-messaging, so its JS can init + expose the APNs token).
 * cordova-plugin-firebase-messaging, however, calls `[FIRApp configure]` unconditionally at
 * startup, which CRASHES when no GoogleService-Info.plist is bundled.
 *
 * This hook (after_prepare, iOS only) makes Firebase optional and easy to flip, mirroring how
 * Android keys off google-services.json:
 *   1. Gate `[FIRApp configure]` on the plist's presence — no plist => Firebase stays off and
 *      the app launches fine. Push still works: the sample's native handler (SIQAPNsPushHandler in
 *      cordova-plugin-mobilisten-push) registers the APNs token with the SDK. Patched into the
 *      generated plugin source each prepare (platforms/ is regenerated + gitignored).
 *   2. If example/GoogleService-Info.plist exists, copy it into the iOS app and register it in
 *      the App target's Resources so it ships in the bundle (Firebase enabled). Absent => nothing
 *      bundled (Firebase disabled). So: drop the plist in to enable, remove it to disable.
 */
const fs = require('fs');
const path = require('path');

const GUARD_MARKER = 'Mobilisten: Firebase is optional';
const PLUGIN_M = ['platforms', 'ios', 'App', 'Plugins', 'cordova-plugin-firebase-messaging', 'FirebaseMessagingPlugin.m'];

module.exports = function (context) {
    const platforms = context.opts.platforms || [];
    if (platforms.indexOf('ios') === -1) { return; }
    const root = context.opts.projectRoot;

    // (1) Gate [FIRApp configure] on GoogleService-Info.plist presence.
    const pluginPath = path.join(root, ...PLUGIN_M);
    if (fs.existsSync(pluginPath)) {
        let pluginSource = fs.readFileSync(pluginPath, 'utf8');
        const orig = '    if(![FIRApp defaultApp]) {\n        [FIRApp configure];\n    }';
        if (pluginSource.indexOf(GUARD_MARKER) === -1 && pluginSource.indexOf(orig) !== -1) {
            const guarded = [
                '    if(![FIRApp defaultApp]) {',
                '        // ' + GUARD_MARKER + ': configure only when GoogleService-Info.plist is bundled.',
                '        // No plist -> Firebase stays off (no crash); the sample registers the APNs token natively.',
                '        if ([[NSBundle mainBundle] pathForResource:@"GoogleService-Info" ofType:@"plist"] != nil) {',
                '            [FIRApp configure];',
                '        } else {',
                '            NSLog(@"[Mobilisten] GoogleService-Info.plist not found - skipping Firebase configuration.");',
                '        }',
                '    }'
            ].join('\n');
            pluginSource = pluginSource.replace(orig, guarded);
            fs.writeFileSync(pluginPath, pluginSource, 'utf8');
            process.stdout.write('[hook] iOS Firebase: [FIRApp configure] gated on GoogleService-Info.plist presence.\n');
        }
    }

    // (2) Bundle example/GoogleService-Info.plist when present (enable Firebase).
    const src = path.join(root, 'GoogleService-Info.plist');
    const appDir = path.join(root, 'platforms', 'ios', 'App');
    const pbxPath = path.join(root, 'platforms', 'ios', 'App.xcodeproj', 'project.pbxproj');
    if (!fs.existsSync(src)) {
        process.stdout.write('[hook] iOS Firebase: no example/GoogleService-Info.plist - Firebase disabled (add it to enable).\n');
        return;
    }
    if (!fs.existsSync(pbxPath)) { return; }

    fs.copyFileSync(src, path.join(appDir, 'GoogleService-Info.plist'));
    const xcode = require('xcode');
    const proj = xcode.project(pbxPath);
    proj.parseSync();
    const already = JSON.stringify(proj.hash.project.objects.PBXFileReference || {}).indexOf('GoogleService-Info.plist') !== -1;
    if (!already) {
        proj.addResourceFile('App/GoogleService-Info.plist');
        fs.writeFileSync(pbxPath, proj.writeSync(), 'utf8');
    }
    process.stdout.write('[hook] iOS Firebase: bundled GoogleService-Info.plist (Firebase enabled).\n');
};
