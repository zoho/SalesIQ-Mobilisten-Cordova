/**
 * Refresh data — reached from Core › Advanced › Refresh data. Mirrors the Android
 * RefreshDataScreen / RN RefreshDataScreen: pick a field type (display / secret) and a
 * conversation ID, then call ZohoSalesIQ.refreshData({ type, conversationId }). This
 * re-invokes the conversation data provider registered via Conversation.setDataProvider
 * (see the Chat screen) and pushes the resolved fields to the server.
 *
 * Works on both platforms. On iOS the plugin reaches the Swift-only native API through the
 * shared Swift helper in the core plugin (ZohoSalesIQCorePlugin.swift).
 */
(function (App) {
    'use strict';

    App.registerPage('refreshData', {
        title: 'Refresh data',
        render: function (root: HTMLElement) {
            const state: { fieldType: 'displayFields' | 'secretFields', conversationId: string } = { fieldType: 'displayFields', conversationId: '' };

            const fieldControl = App.segmentedControl({
                segments: [
                    { value: 'displayFields', label: 'Display fields' },
                    { value: 'secretFields', label: 'Secret fields' }
                ],
                value: state.fieldType,
                onChange: (value: string) => { state.fieldType = value === 'secretFields' ? 'secretFields' : 'displayFields'; }
            });

            const idField = App.field({
                label: 'Conversation ID', value: state.conversationId, placeholder: 'c_8f2a',
                autocapitalize: 'none', onInput: (value: string) => { state.conversationId = value; }
            });

            const refreshButton = App.button({ title: 'Refresh', icon: 'refresh', variant: 'primary', onClick: () => {
                if (!requireInit()) { return; }
                const conversationId = state.conversationId.trim();
                if (!conversationId) { App.toast('Enter a conversation ID first', 'danger'); return; }
                // Ask the SDK to re-fetch this conversation's display/secret fields from the
                // registered conversation data provider, then push them to the server.
                ZohoSalesIQ.refreshData({ type: state.fieldType, conversationId: conversationId })
                    .then(() => { App.toast('Data refreshed', 'success'); App.showResult(screen, { success: true, type: state.fieldType, conversationId: conversationId }, undefined, 'Response'); })
                    .catch((error) => { App.toast('Refresh failed' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error', 'Response'); });
            }});

            const screen = App.screen(root, {
                title: 'Refresh data',
                subtitle: 'refreshData(SalesIQData)'
            }, [
                App.section('Field type', [App.card([App.createElement('div', { class: 'card-pad' }, [fieldControl])])]),
                App.section('Conversation', [App.card([idField])],
                    'Invokes the registered conversation data provider, then pushes the resolved fields to the server.'),
                refreshButton
            ]);
            relabelBack(screen, 'Core', 'core');
        }
    });

    // Guard used before any live SDK call: make sure the plugin is present and keys are set.
    function requireInit(): boolean {
        if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return false; }
        if (App.initStatus === 'keysRequired') { App.toast('Add keys in Settings first', 'warning'); App.goToPage('settings'); return false; }
        return true;
    }

    // Rename the scaffold's Back button and point it at the given page (this screen is a
    // Core sub-page, so Back returns to Core rather than Home).
    function relabelBack(screen: any, label: string, key: string) {
        const back = screen.querySelector('.scaffold-back');
        if (!back) { return; }
        back.lastChild.textContent = label;
        back.onclick = () => { App.goToPage(key); };
    }
})(window.MQA);
