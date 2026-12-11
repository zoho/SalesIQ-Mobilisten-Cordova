#!/usr/bin/env node
/**
 * iOS Pods deployment-target floor.
 *
 * cordova-ios regenerates platforms/ios/Podfile on every `prepare` from the
 * `deployment-target` preference (config.xml), and it runs `pod install` itself as part
 * of prepare. That covers the app target and the Podfile `platform`, but the third-party
 * pods (Firebase, GoogleUtilities, nanopb, PromisesObjC, GoogleDataTransport, …) hardcode
 * much older deployment targets in their own podspecs (iOS 9/10/11). Recent Xcode rejects
 * anything below iOS 15 as a hard error, so the archive fails.
 *
 * This hook (which runs AFTER cordova's own pod install) appends a `post_install` block to
 * the generated Podfile that raises every pod target below the floor, then re-runs
 * `pod install` so the generated Pods project picks it up. The Podfile is regenerated each
 * prepare, so this re-applies every time. No committed file is hand-edited — platforms/ is
 * generated and gitignored.
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const MIN_IOS = '15.0';
const MARKER = '# cordova-hook: floor pod deployment target';

module.exports = function (context) {
    const platforms = context.opts.platforms || [];
    if (platforms.indexOf('ios') === -1) { return; }

    const root = context.opts.projectRoot;
    const iosDir = path.join(root, 'platforms', 'ios');
    const podfile = path.join(iosDir, 'Podfile');
    if (!fs.existsSync(podfile)) { return; }

    const contents = fs.readFileSync(podfile, 'utf8');
    if (contents.indexOf(MARKER) !== -1) { return; } // already patched this prepare

    const block = [
        '',
        MARKER,
        'post_install do |installer|',
        '  installer.pods_project.targets.each do |target|',
        '    target.build_configurations.each do |config|',
        "      current = config.build_settings['IPHONEOS_DEPLOYMENT_TARGET']",
        '      if current.nil? || current.to_f < ' + MIN_IOS,
        "        config.build_settings['IPHONEOS_DEPLOYMENT_TARGET'] = '" + MIN_IOS + "'",
        '      end',
        '    end',
        '  end',
        'end',
        ''
    ].join('\n');

    fs.writeFileSync(podfile, contents.replace(/\s*$/, '\n') + block, 'utf8');
    process.stdout.write('[hook] Podfile: floored pod deployment target to iOS ' + MIN_IOS + '; re-running pod install…\n');
    execSync('pod install', { cwd: iosDir, stdio: 'inherit' });
};
