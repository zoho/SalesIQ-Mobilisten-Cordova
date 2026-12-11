/**
 * Screen 09 — Notifications. Push registers automatically in the background —
 * this screen is status + preferences only (no register-push button). In-app
 * toggle, action source, and the last payload the SDK processed.
 */
(function (App) {
    'use strict';

    // Who handles a notification tap: the APP or the SDK. Falls back to plain
    // strings when the SDK enum isn't available (e.g. browser preview).
    function actionSourceValues() {
        return (window.ZohoSalesIQ && ZohoSalesIQ.ActionSource) || { APP: 'ACTION_SOURCE_APP', SDK: 'ACTION_SOURCE_SDK' };
    }

    // Guard used before any live SDK call: make sure the plugin is present and keys are set.
    function requireInit(): boolean {
        if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return false; }
        if (App.initStatus === 'keysRequired') { App.toast('Add keys in Settings first', 'warning'); App.goToPage('settings'); return false; }
        return true;
    }

    App.registerPage('notifications', {
        title: 'Notifications',
        render: function (root: HTMLElement) {
            const state = { inApp: true, source: 'app', token: '', testDevice: false };

            const pushConnected = App.pushStatus === 'connected';
            const banner = App.statusBanner({
                variant: pushConnected ? 'ok' : 'info',
                icon: 'notifications',
                title: pushConnected ? 'Push connected' : 'Push registering…',
                body: 'Registered automatically at startup and handled by the platform messaging service.'
            });

            const badgeRow = App.listRow({ title: 'Badge count', subtitle: 'getBadgeCount', icon: 'notifications', tint: 'primary', value: '…' });
            const prefsCard = App.card([
                App.switchRow({ title: 'In-app notifications', subtitle: 'Show alerts inside the app', value: state.inApp, onValueChange: (isOn: boolean) => {
                    state.inApp = isOn;
                    if (!window.ZohoSalesIQ) { return; }
                    // Turn in-app notification banners on or off.
                    ZohoSalesIQ.Notification.enableInAppNotification(isOn);
                }}),
                badgeRow
            ]);
            if (window.ZohoSalesIQ && ZohoSalesIQ.Notification && ZohoSalesIQ.Notification.getBadgeCount) {
                // Read the current unread badge count and show it in the row.
                try { ZohoSalesIQ.Notification.getBadgeCount().then((count) => { badgeRow.querySelector('.list-row-value').textContent = String(count || 0); }).catch(() => { badgeRow.querySelector('.list-row-value').textContent = '0'; }); }
                catch (error) { badgeRow.querySelector('.list-row-value').textContent = '0'; }
            } else { badgeRow.querySelector('.list-row-value').textContent = '0'; }

            const sourceCopy = App.createElement('div', { class: 'section-footer' }, ['Who handles a tap on a chat notification.']);
            const sourceControl = App.segmentedControl({
                segments: [{ value: 'app', label: 'App' }, { value: 'sdk', label: 'SDK' }],
                value: state.source,
                onChange: (value: string) => {
                    state.source = value;
                    // Choose whether the APP or the SDK handles a notification tap.
                    if (window.ZohoSalesIQ) { ZohoSalesIQ.Notification.setActionSource(value === 'app' ? actionSourceValues().APP : actionSourceValues().SDK); }
                }
            });

            // OS notification-permission banner: mirrors the RN sample's in-detail banner. Shown only when
            // the runtime POST_NOTIFICATIONS permission is denied (Android 13+). The button re-requests it;
            // once the OS won't re-prompt, the state simply refreshes (guiding the user to Settings).
            const permissionSection = (App.pushHasIssue && App.pushHasIssue())
                ? App.section('Permission', [
                    App.statusBanner({
                        variant: 'danger',
                        icon: 'notificationsOff',
                        title: 'Notifications are turned off',
                        body: 'Allow notifications so push messages can reach you. Enable them below, or in system Settings.'
                    }),
                    App.buttonRow([
                        App.button({
                            title: 'Allow notifications', icon: 'notifications', variant: 'primary',
                            onClick: () => {
                                if (!App.requestNotificationPermission) { App.toast('Not available in preview', 'warning'); return; }
                                App.requestNotificationPermission().then((status: string) => {
                                    if (App.setPushPermission) { App.setPushPermission(status); }
                                    App.toast(status === 'granted' ? 'Notifications enabled' : 'Enable notifications in Settings',
                                        status === 'granted' ? 'success' : 'warning');
                                    if (status === 'granted') { App.goToPage('notifications'); }
                                });
                            }
                        })
                    ])
                ])
                : null;

            // ── Push token (SDK registration) ────────────────────────────────
            // Distinct from the OS notification-permission flow above: these APIs hand the SDK the
            // device's FCM/APNs token so SalesIQ can deliver push. In a real app the token comes from
            // your messaging service; here it is entered manually to exercise the API.
            const tokenField = App.field({ label: 'Device token', value: state.token, placeholder: 'FCM / APNs token', autocapitalize: 'none', onInput: (value: string) => { state.token = value; } });
            const testDeviceRow = App.switchRow({ title: 'Test (sandbox) device', value: state.testDevice, onValueChange: (isOn: boolean) => { state.testDevice = isOn; } });
            const registerPushButton = App.button({ title: 'Register push', icon: 'notifications', variant: 'primary', onClick: () => {
                if (!requireInit()) { return; }
                if (!state.token.trim()) { App.toast('Enter a device token first', 'warning'); return; }
                // Register this device's push token so SalesIQ can send it notifications.
                const token = state.token.trim();
                ZohoSalesIQ.Notification.registerPush(token, state.testDevice)
                    .then(() => {
                        App.toast('Push token registered', 'success');
                        App.showResult(screen, { registerPush: token, isTestDevice: state.testDevice });
                    })
                    .catch((error: any) => { App.toast('Push registration failed' + App.reason(error), 'danger'); });
            }});
            const reRegisterPushButton = App.button({ title: 'Re-register push', variant: 'secondary', onClick: () => {
                if (!requireInit()) { return; }
                // Re-register for push (respond to a reRegisterPush event; iOS-backed, Android no-op).
                ZohoSalesIQ.Notification.reRegisterPush();
                App.toast('Push re-registration requested', 'success');
            }});
            const disablePushButton = App.button({ title: 'Disable push', variant: 'ghost', onClick: () => {
                if (!requireInit()) { return; }
                // Unregister the token so this device stops receiving SalesIQ push.
                ZohoSalesIQ.Notification.disablePush();
                App.toast('Push disabled', 'success');
                App.showResult(screen, { disablePush: true });
            }});
            const getPayloadButton = App.button({ title: 'Handle sample push', variant: 'ghost', onClick: () => { // No I18N
                if (!requireInit()) { return; }
                // The realistic push flow: is this a SalesIQ push? → hand it to the SDK → read the parsed payload.
                const samplePayload = { title: 'New message', message: 'You have a new chat', senderid: 'operator_1', chid: 'c_8f2a' };
                // 1. Gate: only SalesIQ pushes should be handed to the SDK.
                const onFailure = (error: any) => { App.toast('Handling failed' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error'); }; // No I18N
                ZohoSalesIQ.Notification.isSDKMessage(samplePayload, (isSDK: boolean) => {
                    if (!isSDK) { App.toast('Not a SalesIQ push', 'warning'); App.showResult(screen, { isSDKMessage: false }); return; } // No I18N
                    // 2. Hand the SalesIQ push to the SDK to display/handle it.
                    ZohoSalesIQ.Notification.process(samplePayload);
                    // 3. Read back the parsed contents of the push payload.
                    ZohoSalesIQ.Notification.getPayload(samplePayload, (payload: any) => {
                        // Keep the parsed payload for "Open chat" below.
                        App.lastParsedPushPayload = payload;
                        App.toast('Push handled', 'success');
                        App.showResult(screen, { isSDKMessage: true, getPayload: payload });
                    }, onFailure);
                }, onFailure);
            }});
            const openChatButton = App.button({ title: 'Open chat · iOS', variant: 'ghost', onClick: () => {
                if (!requireInit()) { return; }
                if (!App.lastParsedPushPayload) { App.toast('Handle a SalesIQ push first', 'warning'); return; }
                // iOS only: open the chat that the parsed push payload points to. Android ignores the call.
                ZohoSalesIQ.Chat.open(App.lastParsedPushPayload);
                App.toast('Chat.open called', 'success');
                App.showResult(screen, { open: App.lastParsedPushPayload });
            }});
            const pushTokenSection = App.section('Push token (SDK)',
                [App.card([tokenField, testDeviceRow]), App.buttonRow([registerPushButton, reRegisterPushButton]), App.buttonRow([disablePushButton, getPayloadButton]), openChatButton],
                'registerPush / reRegisterPush / disablePush / isSDKMessage / process / getPayload — the app supplies the FCM/APNs token; OS permission is handled above. Chat.open (iOS) opens the chat of the last parsed SalesIQ push.');

            const lastEvent = App.eventLog.latest('notification');
            const payloadBlock = App.resultBlock('Last payload received',
                lastEvent ? lastEvent.payload : { status: 'No notification received yet' });

            const screen = App.screen(root, {
                title: 'Notifications',
                subtitle: 'Push status & in-app alerts'
            }, [
                banner,
                permissionSection,
                App.section('Preferences', [prefsCard]),
                App.section('Action source', [sourceControl, sourceCopy]),
                pushTokenSection,
                App.section('Last payload received', [payloadBlock])
            ]);
        }
    });
})(window.MQA);
