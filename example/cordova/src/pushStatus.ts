/**
 * pushStatus.ts — app-wide notification-permission health.
 *
 * Mirrors the React Native golden sample's `state/pushStatus.ts` + `scripts/permissions.ts`:
 * a tiny observable store holding the OS notification-permission status ('granted' | 'denied'
 * | 'unknown') so a warning indicator can live in the global header (every screen) and read
 * the same source. When the status is 'denied' the header shows a slashed-bell warning.
 *
 * The runtime request/check uses `cordova.plugins.permissions` (cordova-plugin-android-permissions).
 * Everything is guarded for when the plugin/global is absent (e.g. browser preview) — that case
 * is treated as 'unknown' (no warning), never a crash.
 */
(function (global: any) {
    'use strict';

    const App = global.MQA = global.MQA || {};

    /** Shared tag so these lines sit alongside the other push logs. */
    const LOG = '[SIQ-Push][JS]';

    /** Android 13+ (API 33) runtime notification permission. Below API 33 it's granted at install. */
    const POST_NOTIFICATIONS = 'android.permission.POST_NOTIFICATIONS';

    // ── Store: notification-permission status ─────────────────────────────────
    // 'granted' | 'denied' | 'unknown' (unknown = not yet known / not applicable, e.g. browser preview).
    App.pushPermission = 'unknown';
    let listeners: any[] = [];

    /** Subscribe to status changes; returns an unsubscribe fn. */
    App.onPushPermission = (listener: any) => {
        listeners.push(listener);
        return function unsubscribe() { listeners = listeners.filter((registered) => registered !== listener); };
    };

    /** True when notifications need the user's attention (denied/blocked) — drives the header warning. */
    App.pushHasIssue = (status?: string): boolean => (status || App.pushPermission) === 'denied';

    /**
     * Toggle every header push-warning indicator currently in the DOM to match the status. There is
     * only ever one header on screen, but the app has no per-page teardown hook, so we sync by class:
     * both `App.screen` (initial render) and this store (live change) use the same rule.
     */
    function syncHeaderIndicators(): void {
        const show = App.pushHasIssue();
        const nodes = document.querySelectorAll('.scaffold-push-warning');
        Array.prototype.forEach.call(nodes, (node: any) => { node.classList.toggle('hidden', !show); });
    }
    App.syncPushHeaderIndicators = syncHeaderIndicators;

    /** Publish a new status: updates the store, notifies subscribers, and refreshes the header bell. */
    App.setPushPermission = (status: string): void => {
        if (App.pushPermission === status) { syncHeaderIndicators(); return; }
        App.pushPermission = status;
        listeners.forEach((listener) => { try { listener(status); } catch (e) { /* ignore */ } });
        syncHeaderIndicators();
    };

    // ── Runtime request/check (cordova-plugin-android-permissions) ─────────────
    // The plugin exposes `cordova.plugins.permissions`; undefined in browser preview / before deviceready.
    function permissionsApi(): any {
        return (global.cordova && global.cordova.plugins && global.cordova.plugins.permissions) || null;
    }

    function isAndroid(): boolean {
        return !!(global.cordova && global.cordova.platformId === 'android');
    }

    // POST_NOTIFICATIONS is a runtime permission only on Android 13+ (API 33). Parse the OS major
    // version from the user agent (e.g. "Android 13") — no `device` plugin needed.
    function androidMajorVersion(): number {
        const userAgent = (global.navigator && global.navigator.userAgent) || '';
        const match = /Android\s+(\d+)/.exec(userAgent);
        return match ? parseInt(match[1], 10) : 0;
    }
    function needsRuntimePermission(): boolean {
        return isAndroid() && androidMajorVersion() >= 13;
    }

    /**
     * Reads the current notification-permission status.
     * - Android 13+: via `permissions.checkPermission(POST_NOTIFICATIONS)`.
     * - Android < 13: granted at install → 'granted'.
     * - iOS / browser preview (no android-permissions plugin): 'unknown' (no warning shown).
     * Never rejects.
     */
    App.getNotificationPermissionStatus = (): Promise<string> => {
        return new Promise((resolve) => {
            if (!needsRuntimePermission()) {
                // Android < 13 → granted at install; iOS/browser → unknown (this plugin is Android-only).
                resolve(isAndroid() ? 'granted' : 'unknown');
                return;
            }
            const permissions = permissionsApi();
            if (!permissions || !permissions.checkPermission) { resolve('unknown'); return; }
            try {
                permissions.checkPermission(POST_NOTIFICATIONS,
                    (result: any) => { resolve(result && result.hasPermission ? 'granted' : 'denied'); },
                    () => { resolve('unknown'); });
            } catch (error) {
                console.log(`${LOG} checkPermission failed:`, error);
                resolve('unknown');
            }
        });
    };

    /**
     * Requests POST_NOTIFICATIONS on Android 13+ (runtime prompt), resolving to the resulting status.
     * No-op returning 'granted' on Android < 13, 'unknown' when the plugin is absent (iOS/browser).
     * Never rejects. Safe to call once at startup.
     */
    App.requestNotificationPermission = (): Promise<string> => {
        return new Promise((resolve) => {
            if (!needsRuntimePermission()) {
                resolve(isAndroid() ? 'granted' : 'unknown');
                return;
            }
            const permissions = permissionsApi();
            if (!permissions || !permissions.requestPermission) { resolve('unknown'); return; }
            const request = () => {
                permissions.requestPermission(POST_NOTIFICATIONS,
                    (result: any) => { resolve(result && result.hasPermission ? 'granted' : 'denied'); },
                    () => { resolve('denied'); });
            };
            try {
                // Skip the prompt if already granted; the OS won't re-prompt once denied, so requesting
                // again is a safe no-op that just reports the current (denied) state.
                permissions.checkPermission(POST_NOTIFICATIONS,
                    (check: any) => { if (check && check.hasPermission) { resolve('granted'); } else { request(); } },
                    () => { request(); });
            } catch (error) {
                console.log(`${LOG} requestPermission failed:`, error);
                resolve('unknown');
            }
        });
    };

    /** Re-reads the current status and publishes it to the store (called at startup and on resume). */
    App.refreshNotificationPermission = (): Promise<void> => {
        return App.getNotificationPermissionStatus().then((status: string) => { App.setPushPermission(status); });
    };

})(window);
