/**
 * Screen 06 — Calls. Start/end voice calls, monitor the active call, browse recent
 * conversations. Uses ZohoSalesIQCalls.* with the full SalesIQCallState enum.
 */
(function (App) {
    'use strict';

    // Call states that mean a call is currently in progress.
    const ACTIVE = { CALLING: 1, RINGING: 1, CONNECTING: 1, CONNECTED: 1, ON_HOLD: 1, RECONNECTING: 1, QUEUE: 1 };
    function isActive(status: any) { return !!(status && ACTIVE[status]); }

    App.registerPage('calls', {
        title: 'Calls',
        render(root: HTMLElement) {
            const state: any = { viewMode: 'fullScreen', callStatus: null, onlineTitle: '', offlineTitle: '' };

            const callRow = App.listRow({ title: 'Support line', subtitle: 'No active call', icon: 'calls', tint: 'primary', trailing: App.badge('Idle', 'primary') });
            const viewModeRow = App.listRow({ title: 'View mode', subtitle: 'Full screen or floating widget' });
            const viewModeControl = App.segmentedControl({
                segments: [{ value: 'fullScreen', label: 'Full screen' }, { value: 'floating', label: 'Floating' }],
                value: state.viewMode,
                onChange: (selected: string) => {
                    state.viewMode = selected;
                    if (!window.ZohoSalesIQCalls) { return; }
                    // Switch the call UI between full-screen and a floating widget.
                    if (selected === 'fullScreen') { ZohoSalesIQCalls.enterFullScreenMode(); }
                    else { ZohoSalesIQCalls.enterFloatingViewMode(); }
                }
            });
            const viewModeWrap = App.createElement('div', { style: 'padding:0 14px 13px' }, [viewModeControl]);
            const activeCard = App.card([callRow, viewModeRow, viewModeWrap]);

            const startButton = App.button({ title: 'Start call', icon: 'calls', variant: 'primary', onClick: () => {
                if (!requireCalls()) { return; }
                // Start a new voice call with an operator.
                ZohoSalesIQCalls.start(null, true, null)
                    .then(() => { App.toast('Call started', 'success'); refreshState(); })
                    .catch((error) => { App.toast('Failed to start call' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }});
            const endButton = App.button({ title: 'End', variant: 'destructive', onClick: () => {
                if (!requireCalls()) { return; }
                // End the current voice call.
                ZohoSalesIQCalls.end()
                    .then(() => { App.toast('Call ended'); refreshState(); })
                    .catch((error) => { App.toast('Failed to end call' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }});

            // ── Configuration (titles + reply messages) ──────────────────────
            const titleField = App.field({ label: 'Online / offline title', placeholder: 'On a call · Call back', onInput: (value: string) => {
                const parts = value.split('·'); state.onlineTitle = (parts[0] || '').trim(); state.offlineTitle = (parts[1] || '').trim();
            }});
            const replyRow = App.listRow({ title: 'Reply messages · Android', subtitle: 'quick decline replies', chevron: true, onClick: () => {
                if (!window.ZohoSalesIQCalls) { App.toast('Calls plugin unavailable', 'danger'); return; }
                const messages = ['I will call back', 'In a meeting', 'Please text me'];
                // Set the quick decline-reply messages shown on Android.
                ZohoSalesIQCalls.setAndroidReplyMessages(messages);
                App.toast('Reply messages set (Android)', 'success');
                App.showResult(scaffold, { replyMessages: messages });
            }});
            const applyTitleButton = App.button({ title: 'Apply call titles', variant: 'secondary', onClick: () => {
                if (!window.ZohoSalesIQCalls) { App.toast('Calls plugin unavailable', 'danger'); return; }
                // Set the online/offline titles shown on the call screen.
                ZohoSalesIQCalls.setTitle(state.onlineTitle || null, state.offlineTitle || null);
                App.toast('Call titles applied', 'success');
            }});
            const configSection = App.section('Configuration', [App.card([titleField, replyRow]), applyTitleButton]);

            // ── CallKit (iOS) ────────────────────────────────────────────────
            // The Calls plugin registers for VoIP pushes by itself at launch: it calls enableVoIP with
            // the APNs environment of the build, and hands incoming VoIP pushes to the Calls SDK.
            const callKitIconRow = App.listRow({ title: 'CallKit icon · iOS', subtitle: 'setCallKitIcon', icon: 'calls', tint: 'secondary', chevron: true, onClick: () => {
                if (!window.ZohoSalesIQCalls) { App.toast('Calls plugin unavailable', 'danger'); return; }
                // iOS only: show the bundled SalesIQCallKitIcon image on the system call screen.
                ZohoSalesIQCalls.setCallKitIcon('SalesIQCallKitIcon');
                App.toast('CallKit icon set', 'success');
                App.showResult(scaffold, { setCallKitIcon: 'SalesIQCallKitIcon' });
            }});
            const callKitSection = App.section('CallKit · iOS', [App.card([callKitIconRow])],
                'Incoming calls reach the app through VoIP push. The Calls plugin registers for it at launch, so the app does not call enableVoIP itself.');

            // ── Visible components (CallComponent) ───────────────────────────
            const callComponents: any = (window.ZohoSalesIQCalls && ZohoSalesIQCalls.CallComponent) || {};
            // Returns an onValueChange handler that shows/hides one call component.
            function toggle(component: any) { return (isOn: boolean) => { if (window.ZohoSalesIQCalls) { ZohoSalesIQCalls.setVisibility(component, isOn); } }; }
            const componentDefs = [
                { component: callComponents.OPERATOR_NAME, title: 'Operator name', defaultOn: true },
                { component: callComponents.OPERATOR_IMAGE, title: 'Operator image', defaultOn: true },
                { component: callComponents.PRE_CHAT_FORM, title: 'Pre-chat form', defaultOn: false },
                { component: callComponents.QUEUE_POSITION, title: 'Queue position', defaultOn: true }
            ].filter((definition) => definition.component);
            const componentsCard = App.card(componentDefs.map((definition) =>
                App.switchRow({ title: definition.title, value: definition.defaultOn, onValueChange: toggle(definition.component) })
            ));

            const recentCard = App.card([App.createElement('div', { class: 'empty-state' }, ['Loading recent calls…'])]);

            const scaffold = App.screen(root, {
                title: 'Calls',
                subtitle: 'Voice calls with your operators'
            }, [
                App.section('Active call', [activeCard]),
                App.buttonRow([startButton, endButton]),
                configSection,
                callKitSection,
                App.section('Visible components', [componentsCard]),
                App.section('Recent calls', [recentCard])
            ]);

            // Ask the SDK for the current call state and update the status row + badge.
            function refreshState() {
                if (!window.ZohoSalesIQCalls) {
                    callRow.querySelector('.list-row-subtitle').textContent = 'Calls plugin unavailable';
                    return;
                }
                // Reflect whether voice calls are enabled for this visitor.
                ZohoSalesIQCalls.isEnabled().then((enabled: boolean) => {
                    state.callsEnabled = enabled;
                    if (!enabled) { callRow.querySelector('.list-row-subtitle').textContent = 'Calls not enabled'; } // No I18N
                }).catch(() => { /* leave the subtitle to the state lookup below */ });
                // Track the active call id (null when no call is in progress).
                ZohoSalesIQCalls.getCurrentCallId().then((callId: string | null) => { state.callId = callId; }).catch(() => { /* no active call */ });
                ZohoSalesIQCalls.getCurrentCallState().then((callState: any) => {
                    const status = callState && callState.status ? callState.status : (typeof callState === 'string' ? callState : null);
                    state.callStatus = status;
                    const active = isActive(status);
                    callRow.querySelector('.list-row-subtitle').textContent = status || 'No active call';
                    const badge = App.badge(active ? 'Live' : 'Idle', active ? 'success' : 'primary');
                    const oldBadge = callRow.querySelector('.badge');
                    if (oldBadge) { oldBadge.parentNode.replaceChild(badge, oldBadge); }
                    const icon = callRow.querySelector('.list-row-icon');
                    icon.className = 'list-row-icon tint-' + (active ? 'secondary' : 'primary');
                }).catch(() => { callRow.querySelector('.list-row-subtitle').textContent = 'No active call'; });
            }

            // Build one row for a past call in the Recent calls list.
            function recentRow(call: any) {
                const status = call.status;
                return App.listRow({
                    title: call.attenderName || call.departmentName || 'Call',
                    subtitle: status || call.question || '',
                    icon: 'calls',
                    tint: status === 'MISSED' ? 'danger' : 'secondary',
                    chevron: true,
                    onClick: () => { App.nav.call = call; App.goToPage('callDetail'); }
                });
            }
            const recentEmpty = { emptyIcon: 'calls', emptyTitle: 'No recent calls yet', emptySubtitle: 'Completed calls will appear here' };
            // Load the recent-calls list and render loading / empty / error / rows.
            function refreshRecent() {
                if (!window.ZohoSalesIQCalls) {
                    App.asyncState(recentCard, Object.assign({ empty: true }, recentEmpty));
                    return;
                }
                App.asyncState(recentCard, { loading: true, skeletonRows: 3 });
                // Fetch the list of recent calls from the SDK.
                ZohoSalesIQCalls.getList().then((list) => {
                    const items = (list || []).slice(0, 5);
                    App.asyncState(recentCard, Object.assign({
                        empty: !items.length, onRetry: refreshRecent,
                        rows: () => items.map(recentRow)
                    }, recentEmpty));
                }).catch((error) => {
                    App.asyncState(recentCard, { error: String((App.normalizeError(error) || {}).message || error), onRetry: refreshRecent });
                });
            }

            // iOS-only one-time CallKit/VoIP setup; a harmless no-op on Android.
            if (window.ZohoSalesIQCalls) {
                ZohoSalesIQCalls.initialiseForiOS();
                // Subscribe to live call events (ringing / connected / ended) and refresh the UI on each.
                ZohoSalesIQCalls.addListener((payload: any) => {
                    refreshState();
                    refreshRecent();
                    App.showResult(scaffold, { callEvent: payload });
                });
            }

            refreshState();
            refreshRecent();
        }
    });

    function requireCalls() {
        if (!window.ZohoSalesIQCalls) { App.toast('Calls plugin unavailable', 'danger'); return false; }
        if (App.initStatus === 'keysRequired') { App.toast('Add keys in Settings first', 'warning'); App.goToPage('settings'); return false; }
        return true;
    }
})(window.MQA);
