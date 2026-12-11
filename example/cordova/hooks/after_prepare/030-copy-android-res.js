#!/usr/bin/env node
/**
 * Copies committed Android resource overrides into the generated app at prepare time.
 *
 * platforms/android/ is regenerated on every `cordova prepare`, so app-level res overrides can't be
 * committed there — they live under example/res/android/ and are copied in here (if present).
 *
 * res/android/values/bool.xml holds internal SalesIQ SDK test-flag overrides (debug logs, encrypted
 * prefs, etc.). Placed in the app's res/values it overrides the SDK library defaults. It is
 * export-ignored (see .gitattributes), so it is NOT part of the public repo — a public build simply
 * skips it and the SDK uses its own defaults.
 */
const fs = require('fs');
const path = require('path');

module.exports = function (context) {
    const root = context.opts.projectRoot;
    if ((context.opts.platforms || []).indexOf('android') === -1) { return; }
    const copies = [
        ['res/android/values/bool.xml', 'platforms/android/app/src/main/res/values/bool.xml']
    ];
    for (const [src, dst] of copies) {
        const sourcePath = path.join(root, src);
        const destinationPath = path.join(root, dst);
        if (fs.existsSync(sourcePath)) {
            fs.mkdirSync(path.dirname(destinationPath), { recursive: true });
            fs.copyFileSync(sourcePath, destinationPath);
            process.stdout.write('[android-res] copied ' + src + ' -> app/src/main/res/values/' + path.basename(dst) + '\n');
        } else {
            process.stdout.write('[android-res] ' + src + ' not present (skipped; excluded from the public repo)\n');
        }
    }
};
