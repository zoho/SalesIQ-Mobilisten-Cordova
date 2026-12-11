// tsc emits a "use strict" line and an __esModule line at the top of every CommonJS module. Their
// strings are not shown to users, so the builds append the No I18N marker that the plugin source uses
// for non-translatable strings, as the code check asks.
//
// Usage: node scripts/no-i18n.mjs <file>... marks the tsc output files in place. The mobilisten
// bundler imports markTscLines and marks each module before it inlines it.

import fs from "node:fs";
import { fileURLToPath } from "node:url";

const USE_STRICT_LINE = /^"use strict";$/gm;
const ES_MODULE_LINE = /^Object\.defineProperty\(exports, "__esModule", \{ value: true \}\);$/gm;

export function markTscLines(source) {
  return source
    .replace(USE_STRICT_LINE, "$& // No I18N") // No I18N
    .replace(ES_MODULE_LINE, "$& // No I18N"); // No I18N
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const file of process.argv.slice(2)) {
    fs.writeFileSync(file, markTscLines(fs.readFileSync(file, "utf8")));
  }
}
