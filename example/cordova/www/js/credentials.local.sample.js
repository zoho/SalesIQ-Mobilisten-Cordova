/**
 * Template for `credentials.local.js`.
 *
 * To use:
 *   1. Copy this file to `credentials.local.js` (same directory).
 *   2. Paste your SalesIQ App Key and Access Key for EACH platform below.
 *
 * Android and iOS are separate apps in the SalesIQ portal, each with its own
 * App Key + Access Key. The sample automatically picks the pair that matches
 * the platform it is running on (cordova.platformId).
 *
 * `credentials.local.js` is gitignored so your credentials stay local.
 * Values defined here are used as defaults across the QA pages whenever the
 * matching key in localStorage is empty.
 */
window.MQA_CREDENTIALS = {
    android: {
        appKey: '',
        accessKey: ''
    },
    ios: {
        appKey: '',
        accessKey: ''
    }
};
