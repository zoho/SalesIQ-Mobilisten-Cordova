/**
 * Screen 11 — Settings. Appearance (light/dark/system), language, credentials
 * (keys-required state), debug logger, SDK version. Init & push stay automatic —
 * saving keys takes effect on next launch.
 */
(function (App) {
    'use strict';

    const SDK_VERSION = '13.0.0-beta.1';
    const LANGUAGES = [
        { label: 'English', code: 'en' },
        { label: 'Spanish', code: 'es' },
        { label: 'French', code: 'fr' },
        { label: 'German', code: 'de' }
    ];

    App.registerPage('settings', {
        title: 'Settings',
        render: function (root: HTMLElement) {
            const hasRealKeys = App.hasKeys();
            const state = {
                langIndex: 0,
                loggerEnabled: false,
                appKey: hasRealKeys ? App.settings.appKey : '',
                accessKey: hasRealKeys ? App.settings.accessKey : ''
            };

            // Appearance segmented control → tokens.css theme override.
            const appearanceControl = App.segmentedControl({
                segments: [{ value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }, { value: 'system', label: 'System' }],
                value: App.settings.themeMode,
                onChange: (mode: string) => { App.settings.themeMode = mode; App.applyThemeMode(mode); }
            });

            // Tapping the row cycles to the next language and tells the SDK about it.
            const langRow = App.listRow({ title: 'Language', icon: 'globe', tint: 'primary', value: LANGUAGES[state.langIndex].label, chevron: true, onClick: () => {
                state.langIndex = (state.langIndex + 1) % LANGUAGES.length;
                const language = LANGUAGES[state.langIndex];
                langRow.querySelector('.list-row-value').textContent = language.label;
                // Change the SDK's display language.
                if (window.ZohoSalesIQ) { ZohoSalesIQ.setLanguage(language.code); }
            }});

            const appKeyField = App.field({ label: 'App key', value: state.appKey, placeholder: '<YOUR_APP_KEY>', autocapitalize: 'none', onInput: (value: string) => { state.appKey = value; } });
            const accessKeyField = App.field({ label: 'Access key', value: state.accessKey, placeholder: '<YOUR_ACCESS_KEY>', autocapitalize: 'none', onInput: (value: string) => { state.accessKey = value; } });

            const credChildren = [appKeyField, accessKeyField];
            if (App.initStatus === 'keysRequired') {
                credChildren.push(App.listRow({ title: 'Keys required', subtitle: 'Add keys — the SDK initializes on next launch', icon: 'key', tint: 'danger' }));
            }
            credChildren.push(App.listRow({ title: 'Save keys', brand: true, onClick: () => {
                if (!state.appKey.trim() || !state.accessKey.trim()) { App.toast('Both keys are required', 'danger'); return; }
                // Store the keys; the SDK reads them and initializes on the next launch.
                App.settings.appKey = state.appKey.trim();
                App.settings.accessKey = state.accessKey.trim();
                App.toast('Keys saved — restart the app to initialize', 'success');
            }}));
            const credCard = App.card(credChildren);

            const developerCard = App.card([
                App.switchRow({ title: 'Debug logs', subtitle: 'Capture SDK logs on device', icon: 'logs', tint: 'accent', value: state.loggerEnabled, onValueChange: (isOn: boolean) => {
                    state.loggerEnabled = isOn;
                    // Turn on-device SDK logging on or off.
                    if (window.ZohoSalesIQ && ZohoSalesIQ.Logger) { ZohoSalesIQ.Logger.setEnabled(isOn); }
                }}),
                App.listRow({ title: 'Write log entry · iOS', brand: true, chevron: true, onClick: () => {
                    if (!window.ZohoSalesIQ || !ZohoSalesIQ.Logger || !ZohoSalesIQ.Logger.writeLogForiOS) { App.toast('Logger unavailable', 'danger'); return; }
                    // Write one INFO-level log line to the SDK log file (iOS only).
                    ZohoSalesIQ.Logger.writeLogForiOS('Sample log entry from Mobilisten Cordova app', ZohoSalesIQ.Logger.INFO,
                        () => { App.toast('Log entry written (iOS)', 'success'); },
                        // On Android the error callback runs with code -1025, because Android has no SDK log file.
                        (error: any) => { App.toast('Log entry not written (' + ((error && error.code) || 'error') + ')' + App.reason(error), 'warning'); });
                }}),
                App.listRow({ title: 'Clear log file · iOS', brand: true, chevron: true, onClick: () => {
                    if (!window.ZohoSalesIQ || !ZohoSalesIQ.Logger || !ZohoSalesIQ.Logger.clearLogsForiOS) { App.toast('Logger unavailable', 'danger'); return; }
                    // Erase the SDK log file (iOS only).
                    ZohoSalesIQ.Logger.clearLogsForiOS();
                    App.toast('Log file cleared (iOS)', 'success');
                }}),
                App.listRow({ title: 'Set log path · iOS', brand: true, chevron: true, onClick: () => {
                    if (!window.ZohoSalesIQ || !ZohoSalesIQ.Logger || !ZohoSalesIQ.Logger.setPathForiOS) { App.toast('Logger unavailable', 'danger'); return; }
                    // Choose where the SDK writes its log file (iOS only).
                    ZohoSalesIQ.Logger.setPathForiOS('mobilisten/logs');
                    App.toast('Log path set (iOS)', 'success');
                }}),
                App.listRow({ title: 'View logger docs', chevron: true, onClick: () => {
                    const url = 'https://www.zoho.com/salesiq/help/developer-section/mobile-sdk-logger.html';
                    if (window.cordova && window.cordova.InAppBrowser) { window.cordova.InAppBrowser.open(url, '_system'); }
                    else { window.open(url, '_blank'); }
                }}),
                App.listRow({ title: 'SDK version', value: SDK_VERSION })
            ]);

            App.screen(root, {
                title: 'Settings',
                subtitle: 'Appearance, credentials, and developer tools'
            }, [
                App.section('Appearance', [appearanceControl]),
                App.section('Preferences', [App.card([langRow])]),
                App.section('Credentials', [credCard]),
                App.section('Developer', [developerCard])
            ]);

            // Reflect the current logger state if the plugin exposes it.
            if (window.ZohoSalesIQ && ZohoSalesIQ.Logger && ZohoSalesIQ.Logger.isEnabled) {
                try {
                    // Ask the SDK whether logging is currently on, then sync the toggle. Android gives 1 or 0.
                    ZohoSalesIQ.Logger.isEnabled((enabled: any) => {
                        state.loggerEnabled = !!enabled;
                        const toggle = developerCard.querySelector('.switch');
                        if (toggle) { toggle.classList.toggle('on', state.loggerEnabled); toggle.setAttribute('aria-checked', state.loggerEnabled ? 'true' : 'false'); }
                    });
                } catch (error) { /* ignore */ }
            }
        }
    });
})(window.MQA);
