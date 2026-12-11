// ─── ZohoSalesIQ plugin barrel ──────────────────────────────────────────────────
// This is the entry module wired in plugin.xml (<js-module name="ZohoSalesIQ" src="www/ZohoSalesIQ.js">
// <clobbers target="ZohoSalesIQ"/>). It re-assembles the public `ZohoSalesIQ` object from the
// top-level functions in ./toplevel and the namespaced modules under ./components/*, preserving
// the exact public surface (top-level functions, namespace objects, and enums) and every
// cordova.exec() service+action string.
//
// All flat, non-namespaced ZohoSalesIQ.* functions live in ./toplevel; each ./components/* module
// owns one namespace object (Chat, Visitor, KnowledgeBase, Launcher, …), plus ./components/screen
// (screen descriptors) and ./components/types (enums).
//
// Source is authored per-module (mirrors the React Native wrapper's component layout); at build
// time `tsc` emits one CommonJS file per module and `scripts/bundle.mjs` inlines them into a single
// self-contained www/ZohoSalesIQ.js so the Cordova runtime loads exactly one clobbered module
// (plugin.xml is unchanged). See scripts/bundle.mjs for the bundling contract.

// Top-level (flat, non-namespaced) ZohoSalesIQ.* functions.
export * from "./toplevel";

// Screen descriptors and enums.
export * from "./components/types";
export * from "./components/screen";

// Namespaced module objects (one namespace per module).
export * from "./components/launcher";
export * from "./components/chat";
export * from "./components/chatactions";
export * from "./components/visitor";
export * from "./components/tracking";
export * from "./components/notification";
export * from "./components/conversation";
export * from "./components/trigger";
export * from "./components/config";
export * from "./components/homepage";
export * from "./components/helpcenter";
export * from "./components/knowledgebase";
export * from "./components/logger";
