#!/usr/bin/env node
/**
 * Cordova before_prepare hook — compiles the sample app's TypeScript.
 *
 * The sample app is written in TypeScript under example/src/. Browsers/WebViews
 * only run JavaScript, so this hook runs `tsc` to compile src/*.ts → www/js/*.js
 * BEFORE Cordova copies www/ into the platform. That's why www/js/ is gitignored:
 * it's generated output, regenerated on every `cordova prepare` / `build` / `run`.
 *
 * Edit the TypeScript in example/src/ — never the compiled files in example/www/js/.
 */
module.exports = function (context) {
    const path = require('path');
    const { execFileSync } = require('child_process');
    const projectRoot = context.opts.projectRoot; // .../example/cordova

    // Find the TypeScript compiler in example/ or the repo root's node_modules.
    let tscPath;
    try {
        tscPath = require.resolve('typescript/bin/tsc', {
            paths: [projectRoot, path.join(projectRoot, '..')]
        });
    } catch (e) {
        process.stderr.write('[hook] typescript not installed — skipping TS compile. ' +
            'Run `npm run build` in example/ to generate www/js.\n');
        return;
    }

    process.stdout.write('[hook] Compiling sample-app TypeScript (src → www/js)…\n');
    execFileSync(process.execPath, [tscPath, '-p', 'tsconfig.json'], {
        cwd: projectRoot,
        stdio: 'inherit'
    });
};
