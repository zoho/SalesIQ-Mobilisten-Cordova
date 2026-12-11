/**
 * Screen 02 — Core & Configuration (v3, the deepest screen). No init buttons;
 * startup is automatic. Adds: present() builder, operator email, configuration
 * builder (auth + fonts), advanced (theme source, timeout, URI scheme →),
 * configuration flags, and the full status chip set.
 */
(function (App) {
    'use strict';

    const LANGUAGES = [
        { label: 'English', code: 'en' },
        { label: 'Spanish', code: 'es' },
        { label: 'French', code: 'fr' },
        { label: 'German', code: 'de' }
    ];

    // Config that the app would apply at the next automatic init — persisted in memory.
    App.coreConfig = App.coreConfig || {
        authMode: 'guest',      // guest | userId
        userIdOrToken: '',
        customFonts: true,
        themeSource: 'portal',  // portal | sdk
        operatorEmail: '',
        department: null,       // picked on the Department screen; the Zylker store routes its chats to it
        flags: { NeutralRatingDisabled: false, TrackStorageSpace: true, ShowEndSessionInInAppNotification: false }
    };

    App.registerPage('core', {
        title: 'Core & Config',
        render(root: HTMLElement) {
            const config: any = App.coreConfig;
            const state = {
                langIdx: 0, pageTitle: 'Checkout screen', sessionId: '',
                present: { screenType: 'conversation', behavior: 'continueOrNew', listType: 'all', filter: 'ongoing', sessionType: 'chat', kbType: 'articles', articleId: '' }
            };

            const banner = buildBanner();

            const badgeWrap = App.createElement('div', { class: 'badge-wrap' });
            const statusCard = App.card([App.createElement('div', { class: 'card-pad' }, [badgeWrap])]);
            refreshStatus(badgeWrap);

            // ── Present a screen (builder) ───────────────────────────────────
            const screenControl = App.segmentedControl({
                segments: [{ value: 'conversation', label: 'Conversation' }, { value: 'knowledgeBase', label: 'Knowledge base' }],
                value: state.present.screenType,
                onChange: (selected: string) => { state.present.screenType = selected; updatePresentRows(); }
            });
            const sessionTypeRow = App.listRow({ title: 'Session type', subtitle: 'chat / call', value: 'Chat', onClick: () => {
                state.present.sessionType = state.present.sessionType === 'chat' ? 'call' : 'chat';
                sessionTypeRow.querySelector('.list-row-value').textContent = state.present.sessionType === 'chat' ? 'Chat' : 'Call';
            }});
            const BEHAVIORS = ['none', 'alwaysNew', 'continueOrNew'];
            const behaviorLabel: any = { none: 'None', alwaysNew: 'Always new', continueOrNew: 'Continue / new' };
            const behaviorRow = App.listRow({ title: 'Session behavior', value: behaviorLabel[state.present.behavior], chevron: true, onClick: () => {
                const nextIndex = (BEHAVIORS.indexOf(state.present.behavior) + 1) % BEHAVIORS.length;
                state.present.behavior = BEHAVIORS[nextIndex];
                behaviorRow.querySelector('.list-row-value').textContent = behaviorLabel[state.present.behavior];
            }});
            const LIST_TYPES = ['chat', 'call', 'all', 'none'];
            const FILTERS = ['ongoing', 'ended', 'all'];
            const listRow = App.listRow({ title: 'List', subtitle: 'withList(type, filter)', value: capitalize(state.present.listType) + ' · ' + state.present.filter, onClick: () => { // No I18N
                const nextTypeIndex = (LIST_TYPES.indexOf(state.present.listType) + 1) % LIST_TYPES.length;
                state.present.listType = LIST_TYPES[nextTypeIndex];
                if (state.present.listType === 'chat') { state.present.filter = FILTERS[(FILTERS.indexOf(state.present.filter) + 1) % FILTERS.length]; }
                listRow.querySelector('.list-row-value').textContent = capitalize(state.present.listType) + ' · ' + state.present.filter; // No I18N
            }});
            // Knowledge base rows: the resource type (articles, FAQs, or both on Android) and an
            // optional resource id that opens that article or FAQ directly.
            const KB_TYPES = ['articles', 'faqs', 'both'];
            const kbTypeLabel: any = { articles: 'Articles', faqs: 'FAQs', both: 'Both (Android)' };
            const kbTypeRow = App.listRow({ title: 'Type', subtitle: 'articles / faqs / both', value: kbTypeLabel[state.present.kbType], onClick: () => {
                state.present.kbType = KB_TYPES[(KB_TYPES.indexOf(state.present.kbType) + 1) % KB_TYPES.length];
                kbTypeRow.querySelector('.list-row-value').textContent = kbTypeLabel[state.present.kbType];
            }});
            const articleIdField = App.field({ label: 'Resource ID', placeholder: 'Optional — open a specific article or FAQ', autocapitalize: 'none', onInput: (value: string) => { state.present.articleId = value; } });
            // Show conversation rows for a conversation screen, KB rows for a knowledge base screen.
            function updatePresentRows() {
                const isConversation = state.present.screenType === 'conversation';
                [sessionTypeRow, behaviorRow, listRow].forEach((row) => { row.style.display = isConversation ? '' : 'none'; });
                [kbTypeRow, articleIdField].forEach((row) => { row.style.display = isConversation ? 'none' : ''; });
            }
            const presentCard = App.card([App.createElement('div', { class: 'card-pad' }, [screenControl]), sessionTypeRow, behaviorRow, listRow, kbTypeRow, articleIdField]);
            updatePresentRows();
            const presentButton = App.button({ title: 'present(PresentOptions)', icon: 'nav', variant: 'primary', onClick: () => {
                requireInit(() => { doPresent(state.present); });
            }});
            const presentDefaultButton = App.button({ title: 'present() — default UI', icon: 'chat', variant: 'secondary', onClick: () => {
                requireInit(() => {
                    // present() with no screen descriptor opens the SDK the way a launcher tap does:
                    // the homepage first when it is enabled.
                    ZohoSalesIQ.present()
                        .then(() => { App.toast('Default UI presented', 'success'); result({ presented: 'default' }); })
                        .catch((error: any) => { App.toast('present failed' + App.reason(error), 'danger'); result(App.normalizeError(error), 'error'); });
                });
            }});
            const dismissButton = App.button({ title: 'Dismiss UI', variant: 'secondary', onClick: () => {
                // Close any SalesIQ screen the SDK is currently showing.
                if (window.ZohoSalesIQ) { ZohoSalesIQ.dismissUI(); }
                App.toast('SDK UI dismissed');
            }});

            // ── Configuration ────────────────────────────────────────────────
            const langRow = App.listRow({
                title: 'Language', icon: 'globe', tint: 'primary', value: LANGUAGES[state.langIdx].label, chevron: true,
                onClick: () => {
                    state.langIdx = (state.langIdx + 1) % LANGUAGES.length;
                    const lang = LANGUAGES[state.langIdx];
                    // Set the SDK's display language.
                    call((onSuccess) => { ZohoSalesIQ.setLanguage(lang.code); onSuccess(); }, 'Language set to ' + lang.label);
                    langRow.querySelector('.list-row-value').textContent = lang.label;
                }
            });
            const deptRow = App.listRow({
                title: 'Department', subtitle: 'Route the Zylker store chats', value: config.department || 'None', chevron: true,
                onClick: () => { App.goToPage('departmentPicker'); }
            });
            const opEmailField = App.field({ label: 'Operator email', value: config.operatorEmail, placeholder: 'agent@brand.com', type: 'email', autocapitalize: 'none', onInput: (value: string) => { config.operatorEmail = value; } });
            const pageTitleField = App.field({ label: 'Page title', value: state.pageTitle, onInput: (value: string) => { state.pageTitle = value; } });
            const sessionField = App.field({ label: 'Session ID', placeholder: 'Optional identifier', onInput: (value: string) => { state.sessionId = value; } });
            const configCard = App.card([langRow, deptRow, opEmailField, pageTitleField, sessionField]);

            const applyTitleButton = App.button({ title: 'Apply page title', variant: 'secondary', onClick: () => {
                if (!state.pageTitle.trim()) { return; }
                // Tell the SDK the current page/screen title (used in the visitor's info).
                call((onSuccess) => { ZohoSalesIQ.Tracking.setPageTitle(state.pageTitle.trim()); onSuccess(); }, 'Page title updated', { pageTitle: state.pageTitle.trim() });
            }});
            const applyEmailButton = App.button({ title: 'Apply operator email', variant: 'ghost', onClick: () => {
                if (!config.operatorEmail.trim()) { App.toast('Enter an operator email first', 'warning'); return; }
                // Route conversations to a specific operator by email.
                call((onSuccess) => { ZohoSalesIQ.Chat.setOperatorEmail(config.operatorEmail.trim()); onSuccess(); }, 'Operator email set', { operatorEmail: config.operatorEmail.trim() });
            }});
            const applySessionButton = App.button({ title: 'Apply session ID', variant: 'ghost', onClick: () => {
                if (!state.sessionId.trim()) { App.toast('Enter a session ID first', 'warning'); return; }
                // Attach a custom session identifier to the visitor's session.
                call((onSuccess) => { ZohoSalesIQ.setSessionID(state.sessionId.trim()); onSuccess(); }, 'Session ID updated', { sessionID: state.sessionId.trim() });
            }});

            // ── Configuration builder (auth + fonts) ─────────────────────────
            const authControl = App.segmentedControl({
                segments: [{ value: 'guest', label: 'Guest' }, { value: 'userId', label: 'User ID' }],
                value: config.authMode,
                onChange: (selected: string) => { config.authMode = selected; App.toast('Auth mode: ' + selected + ' (applied on next init)'); }
            });
            const authTokenField = App.field({ label: 'User ID / token', value: config.userIdOrToken, placeholder: 'Provide for registered visitor', autocapitalize: 'none', onInput: (value: string) => { config.userIdOrToken = value; } });
            const fontsRow = App.switchRow({ title: 'Custom fonts', subtitle: 'setCustomFont · regular · medium', icon: 'doc', tint: 'primary', value: config.customFonts, onValueChange: (isOn: boolean) => {
                config.customFonts = isOn;
                if (!window.ZohoSalesIQ || !ZohoSalesIQ.setCustomFont) { return; }
                // Stash the fonts with the SDK; they are applied at the next initialize() call.
                // When toggled off, clear the custom fonts by passing an empty configuration.
                const fonts = isOn ? { regular: { path: 'fonts/Inter-Regular.ttf' }, medium: { path: 'fonts/Inter-Medium.ttf' } } : {};
                ZohoSalesIQ.setCustomFont(fonts);
                App.toast(isOn ? 'Custom fonts set (applied at next init)' : 'Custom fonts cleared', 'success');
            }});
            const configBuilderCard = App.card([App.createElement('div', { class: 'card-pad' }, [authControl]), authTokenField, fontsRow]);

            // ── Advanced ─────────────────────────────────────────────────────
            const themeSourceRow = App.listRow({ title: 'Theme source', subtitle: 'setThemeSource', icon: 'sun', tint: 'primary', value: capitalize(config.themeSource), onClick: () => { // No I18N
                config.themeSource = config.themeSource === 'portal' ? 'sdk' : 'portal';
                themeSourceRow.querySelector('.list-row-value').textContent = capitalize(config.themeSource); // No I18N
                // Choose whether the chat theme comes from the portal or the SDK.
                call((onSuccess) => { ZohoSalesIQ.setThemeSource(config.themeSource); onSuccess(); }, 'Theme source: ' + config.themeSource);
            }});
            const refreshDataRow = App.listRow({ title: 'Refresh data', subtitle: 'display / secret fields', icon: 'refresh', tint: 'secondary', chevron: true, onClick: () => { App.goToPage('refreshData'); } });
            const uriRow = App.listRow({ title: 'URI scheme', subtitle: 'setUriScheme', icon: 'link', tint: 'primary', chevron: true, onClick: () => { App.goToPage('uriScheme'); } });
            const syncOsThemeRow = App.switchRow({ title: 'Sync theme with OS', subtitle: 'syncThemeWithOS (Android)', icon: 'sun', tint: 'accent', value: false, onValueChange: (isOn: boolean) => {
                if (!window.ZohoSalesIQ) { return; }
                // Follow the device light/dark appearance for the SDK UI (Android).
                if (ZohoSalesIQ.syncThemeWithOSForAndroid) { ZohoSalesIQ.syncThemeWithOSForAndroid(isOn); }
                App.toast(isOn ? 'Theme now follows the OS' : 'OS theme sync off', 'success');
            }});
            // ── Platform themes and strings ──────────────────────────────────
            const ANDROID_THEMES = ['Theme.SalesIQ.Base', 'Theme.SalesIQ.Base.Dark'];
            const IOS_COLORS = [{ label: 'Blue', hex: '#2563EB' }, { label: 'Green', hex: '#16A34A' }, { label: 'Red', hex: '#DC2626' }];
            const platformTheme = { androidIndex: 0, iosColorIndex: 0 };
            const androidThemeRow = App.listRow({ title: 'Android theme', subtitle: 'setThemeForAndroid', icon: 'sun', tint: 'primary', value: ANDROID_THEMES[0], onClick: () => {
                platformTheme.androidIndex = (platformTheme.androidIndex + 1) % ANDROID_THEMES.length;
                const themeName = ANDROID_THEMES[platformTheme.androidIndex];
                androidThemeRow.querySelector('.list-row-value').textContent = themeName;
                // Android only: apply a theme style by its name. Android ignores a name that does not exist.
                call((onSuccess) => { ZohoSalesIQ.setThemeForAndroid(themeName); onSuccess(); }, 'Android theme: ' + themeName);
            }});
            const iosColorRow = App.listRow({ title: 'iOS accent color', subtitle: 'setThemeColorforiOS', icon: 'sun', tint: 'secondary', value: IOS_COLORS[0].label, onClick: () => {
                platformTheme.iosColorIndex = (platformTheme.iosColorIndex + 1) % IOS_COLORS.length;
                const color = IOS_COLORS[platformTheme.iosColorIndex];
                iosColorRow.querySelector('.list-row-value').textContent = color.label;
                // iOS only: set the accent color of the SDK UI.
                call((onSuccess) => { ZohoSalesIQ.setThemeColorforiOS(color.hex); onSuccess(); }, 'iOS accent color: ' + color.label);
            }});
            const iosThemeRow = App.listRow({ title: 'iOS theme', subtitle: 'setThemeForiOS(SIQTheme)', icon: 'sun', tint: 'accent', chevron: true, onClick: () => {
                if (!window.SIQTheme) { App.toast('SIQTheme unavailable', 'danger'); return; }
                // iOS only: apply a theme object. Properties that are not set keep the SDK's look.
                const theme: any = new SIQTheme();
                theme.themeColor = '#2563EB';
                theme.Navigation.backgroundColor = 'rgb(15,23,42)';
                theme.Chat.Message.Common.outgoingBackgroundColor = '#2563EB';
                call((onSuccess) => { ZohoSalesIQ.setThemeForiOS(theme); onSuccess(); }, 'iOS theme applied');
            }});
            const iosStringsRow = App.listRow({ title: 'iOS strings file', subtitle: 'registerLocalizationFileForiOS', icon: 'doc', tint: 'primary', chevron: true, onClick: () => {
                // iOS only: use the bundled MobilistenLocalizable.strings overrides, such as the chat input hint.
                call((onSuccess) => { ZohoSalesIQ.registerLocalizationFileForiOS('MobilistenLocalizable'); onSuccess(); }, 'Strings file registered', { registerLocalizationFileForiOS: 'MobilistenLocalizable' });
            }});
            const advancedCard = App.card([themeSourceRow, syncOsThemeRow, androidThemeRow, iosColorRow, iosThemeRow, iosStringsRow, refreshDataRow, uriRow]);

            // ── Core helpers (ZohoSalesIQCore) ───────────────────────────────
            const helperViewModeRow = App.listRow({ title: 'Call status view mode', subtitle: 'SalesIQCallsHelper' });
            const helperViewModeControl = App.segmentedControl({
                segments: [{ value: 'BANNER', label: 'Banner' }, { value: 'FLOATING', label: 'Floating' }],
                value: window.ZohoSalesIQCore ? ZohoSalesIQCore.SalesIQCallsHelper.getCallStatusViewMode() : 'BANNER',
                onChange: (selected: string) => {
                    if (!window.ZohoSalesIQCore) { App.toast('Core plugin unavailable', 'danger'); return; }
                    // Store the preferred call status view mode. This is a JavaScript preference only.
                    ZohoSalesIQCore.SalesIQCallsHelper.setCallStatusViewMode(ZohoSalesIQCore.SalesIQCallViewMode[selected as 'BANNER' | 'FLOATING']);
                    result({ callStatusViewMode: ZohoSalesIQCore.SalesIQCallsHelper.getCallStatusViewMode() });
                }
            });
            const helperViewModeWrap = App.createElement('div', { style: 'padding:0 14px 13px' }, [helperViewModeControl]);
            const splitDepartmentsRow = App.listRow({ title: 'Chat and call departments', subtitle: 'chatDepartments / callDepartments', icon: 'chat', tint: 'secondary', chevron: true, onClick: () => {
                requireInit(() => {
                    if (!window.ZohoSalesIQCore) { App.toast('Core plugin unavailable', 'danger'); return; }
                    ZohoSalesIQ.Conversation.getDepartments()
                        .then((departments: any) => {
                            const list = departments || [];
                            const names = (items: any[]) => items.map((department) => department.name || department.id);
                            // Split the list by communication mode. A CHAT_AND_CALL department is in both lists.
                            result({ chat: names(ZohoSalesIQCore.chatDepartments(list)), call: names(ZohoSalesIQCore.callDepartments(list)) });
                            App.toast('Departments split', 'success');
                        })
                        .catch((error: any) => { App.toast('getDepartments failed' + App.reason(error), 'danger'); result(App.normalizeError(error), 'error'); });
                });
            }});
            const parseRow = App.listRow({ title: 'Parse conversations', subtitle: 'parseConversation / parseConversationList', icon: 'doc', tint: 'primary', chevron: true, onClick: () => {
                if (!window.ZohoSalesIQCore) { App.toast('Core plugin unavailable', 'danger'); return; }
                // Raw bridge objects: a chat, a call, and an entry with no ID, which the list parser leaves out.
                const raw = [{ id: 'sample_chat', type: 'chat', status: 'CONNECTED' }, { id: 'sample_call', type: 'call' }, { type: 'chat' }];
                result({ parseConversation: ZohoSalesIQCore.parseConversation(raw[0]), parseConversationList: ZohoSalesIQCore.parseConversationList(raw) });
                App.toast('Parsed 2 of 3 entries', 'success');
            }});
            const encodeImageRow = App.listRow({ title: 'Encode image', subtitle: 'getBase64EncodedImage', icon: 'visitor', tint: 'secondary', chevron: true, onClick: () => {
                if (!window.ZohoSalesIQCore) { App.toast('Core plugin unavailable', 'danger'); return; }
                // Encode the sample's own logo as a data URI.
                ZohoSalesIQCore.getBase64EncodedImage('img/logo.png').then((dataUri: string | null) => {
                    const encoded = dataUri || '';
                    App.toast(encoded.indexOf('data:') === 0 ? 'Image encoded' : 'Image not encoded', encoded.indexOf('data:') === 0 ? 'success' : 'warning');
                    result({ length: encoded.length, preview: encoded.slice(0, 40) + '…' });
                });
            }});
            const coreHelpersCard = App.card([helperViewModeRow, helperViewModeWrap, splitDepartmentsRow, parseRow, encodeImageRow]);

            // ── Configuration flags ──────────────────────────────────────────
            function flagRow(key: string, title: string) {
                return App.switchRow({ title: title, value: config.flags[key], onValueChange: (isOn: boolean) => {
                    config.flags[key] = isOn;
                    requireInit(() => {
                        // Turn a named SDK configuration flag on or off.
                        ZohoSalesIQ.updateConfiguration(key, isOn);
                        App.toast(title + (isOn ? ' enabled' : ' disabled'), 'success');
                    });
                }});
            }
            const flagsCard = App.card([
                flagRow('NeutralRatingDisabled', 'Neutral rating disabled'),
                flagRow('TrackStorageSpace', 'Track storage space'),
                flagRow('ShowEndSessionInInAppNotification', 'End session in in-app')
            ]);

            // ── Runtime configuration (updateConfiguration, setTimeout) ──────
            // More updateConfiguration keys, one row each. The rows marked Android do nothing on iOS.
            const configKey: any = window.ZohoSalesIQ ? ZohoSalesIQ.ConfigurationKey : {};
            function applyConfig(title: string, key: string, value: boolean | number | string) {
                requireInit(() => {
                    ZohoSalesIQ.updateConfiguration(key, value);
                    App.toast(title + ' applied', 'success');
                    result({ updateConfiguration: { key: key, value: value } });
                });
            }
            function configSwitch(title: string, subtitle: string, value: boolean, key: string) {
                return App.switchRow({ title: title, subtitle: subtitle, value: value, onValueChange: (isOn: boolean) => {
                    applyConfig(title, key, isOn);
                }});
            }
            function configRow(title: string, subtitle: string, key: string, value: number | string) {
                return App.listRow({ title: title, subtitle: subtitle, chevron: true, onClick: () => { applyConfig(title, key, value); } });
            }
            const runtimeConfigCard = App.card([
                configSwitch('Carousel card images', 'CHAT_BOT_CAROUSEL_CARD_IMAGE_VISIBILITY', true, configKey.CHAT_BOT_CAROUSEL_CARD_IMAGE_VISIBILITY),
                configRow('Vertical carousel cards', 'CHAT_BOT_CAROUSEL_CARD_ORIENTATION', configKey.CHAT_BOT_CAROUSEL_CARD_ORIENTATION, 'vertical'),
                configSwitch('Skip card masking consent', 'BYPASS_CREDIT_CARD_MASKING_CONSENT', false, configKey.BYPASS_CREDIT_CARD_MASKING_CONSENT),
                configSwitch('Fallback departments on reopen', 'CHAT_FALLBACK_DEPARTMENTS_ON_REOPEN_IF_OFFLINE', false, configKey.CHAT_FALLBACK_DEPARTMENTS_ON_REOPEN_IF_OFFLINE),
                configSwitch('Stop AV library start', 'STOP_AV_LIBRARY_INITIALIZATION (Android)', false, configKey.STOP_AV_LIBRARY_INITIALIZATION),
                configRow('Connection banner after 1 second', 'CONNECTION_UI_DELAY_DURATION (Android)', configKey.CONNECTION_UI_DELAY_DURATION, 1000),
                configSwitch('Binary rating', 'NEUTRAL_RATING_DISABLED', false, configKey.NEUTRAL_RATING_DISABLED),
                configRow('Delete feedback cards after 1 minute', 'FEEDBACK_CARDS_DELETION_EXPIRY_DURATION (Android)', configKey.FEEDBACK_CARDS_DELETION_EXPIRY_DURATION, 60 * 1000),
                configSwitch('Message replies', 'REPLY_ENABLED (Android)', true, configKey.REPLY_ENABLED),
                configSwitch('Visitor info with display fields', 'INCLUDE_VISITOR_INFO_WITH_DISPLAY_FIELDS', true, configKey.INCLUDE_VISITOR_INFO_WITH_DISPLAY_FIELDS),
                configSwitch('Triggers inside the SDK', 'ALLOW_TRIGGERS_INSIDE_SDK_CHAT_WIDGET (Android)', true, configKey.ALLOW_TRIGGERS_INSIDE_SDK_CHAT_WIDGET),
                configSwitch('Homepage behind API chats', 'ENABLE_HOME_PAGE_BACK_STACK_FOR_CHAT_INITIATION', false, configKey.ENABLE_HOME_PAGE_BACK_STACK_FOR_CHAT_INITIATION),
                App.listRow({ title: 'Provider timeouts: 3 seconds', subtitle: 'setTimeout(SECRET_FIELDS / DISPLAY_FIELDS)', chevron: true, onClick: () => {
                    requireInit(() => {
                        // The time is in milliseconds, as on Android. iOS converts it to seconds.
                        ZohoSalesIQ.setTimeout(ZohoSalesIQ.SalesIQTimeoutType.SECRET_FIELDS, 3000);
                        ZohoSalesIQ.setTimeout(ZohoSalesIQ.SalesIQTimeoutType.DISPLAY_FIELDS, 3000);
                        App.toast('Provider timeouts set to 3 seconds', 'success');
                        result({ setTimeout: { SECRET_FIELDS: 3000, DISPLAY_FIELDS: 3000 } });
                    });
                }})
            ]);

            const scaffold = App.screen(root, {
                title: 'Core & Config',
                subtitle: 'Configuration, navigation & status'
            }, [
                banner,
                App.section('Status', [statusCard]),
                App.section('Present a screen', [presentCard, presentButton, App.buttonRow([presentDefaultButton, dismissButton])],
                    'present(screen) opens a built screen; present() with no argument opens the SDK default UI.'),
                App.section('Configuration', [configCard, applyTitleButton, App.buttonRow([applyEmailButton, applySessionButton])]),
                App.section('Configuration builder', [configBuilderCard], 'Applied at the automatic init call.'),
                App.section('Advanced', [advancedCard], 'The Android theme works on Android only. The iOS rows work on iOS only.'),
                App.section('Core helpers', [coreHelpersCard], 'ZohoSalesIQCore helpers. They run in JavaScript and need no native call.'),
                App.section('Configuration flags', [flagsCard]),
                App.section('Runtime configuration', [runtimeConfigCard], 'updateConfiguration keys and setTimeout. The rows marked Android do nothing on iOS.')
            ]);

            // Show an API result in the "Last result" block at the bottom of the screen.
            function result(value: any, status?: string) { App.showResult(scaffold, value, status); }
            // Small helper: run an SDK call (that takes success + error callbacks),
            // then toast + show the result. Only runs once the SDK is initialized.
            function call(invoke: any, successMessage: string, successValue?: any) {
                requireInit(() => {
                    invoke(() => { App.toast(successMessage, 'success'); if (successValue) { result(successValue); } },
                       (error) => { App.toast('Failed' + App.reason(error), 'danger'); result(App.normalizeError(error), 'error'); });
                });
            }
            // Build the requested screen from the "Present a screen" options, then show it.
            function doPresent(present: any) {
                const sdk: any = ZohoSalesIQ;
                let screen;
                if (present.screenType === 'knowledgeBase') {
                    // Build a Knowledge Base screen of the picked type, or a specific resource by id.
                    // iOS rejects the combined (both) screen with -1006.
                    const id = (present.articleId || '').trim();
                    screen = sdk.SIQKnowledgeBaseScreen[present.kbType](id || undefined);
                } else {
                    // Build a conversation list, then a session behavior, then the screen.
                    const list = (sdk.SIQConversationList[present.listType] || sdk.SIQConversationList.all)(present.filter);
                    const behavior = present.behavior === 'none' ? sdk.SIQSessionBehavior.none
                        : sdk.SIQSessionBehavior[present.behavior](present.sessionType);
                    screen = sdk.SIQConversationScreen.withList(list, behavior);
                }
                // Present the built screen (animated).
                sdk.present(screen, true)
                    .then(() => { App.toast('Screen presented', 'success'); result({ presented: true }); })
                    .catch((error: any) => { App.toast('present failed' + App.reason(error), 'danger'); result(App.normalizeError(error), 'error'); });
            }
        }
    });

    // Capitalize the first letter of a word.
    function capitalize(text: string) { return text ? text.charAt(0).toUpperCase() + text.slice(1) : text; }

    // Guard: only run the SDK action if the plugin is present and keys are set.
    function requireInit(run: () => void) {
        if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return; }
        if (App.initStatus === 'keysRequired') { App.toast('Add keys in Settings first', 'warning'); App.goToPage('settings'); return; }
        run();
    }

    // Build the status banner at the top of the screen from the current init status.
    function buildBanner() {
        const status = App.initStatus;
        const variant = status === 'initialized' ? 'ok' : status === 'failed' ? 'danger' : 'info';
        const title = status === 'initialized' ? 'Initialized at app launch'
            : status === 'keysRequired' ? 'Keys required'
            : status === 'failed' ? 'Initialization failed' : 'Initializing…';
        const body = status === 'keysRequired'
            ? 'Add your app key and access key in Settings — the SDK initializes on next launch.'
            : (status === 'failed' && App.initError && App.initError.message)
            ? App.initError.message
            : 'Automatic with your stored keys — no manual init.';
        return App.statusBanner({ variant: variant, icon: 'check', title: title, body: body });
    }

    // Fill the status card with live badges by querying the SDK's status getters.
    function refreshStatus(wrapper: HTMLElement) {
        wrapper.innerHTML = '';
        if (!window.ZohoSalesIQ) { wrapper.appendChild(App.badge('SDK unavailable', 'danger')); return; }
        const modeBadge = App.badge('Mode…', 'primary');
        const unreadBadge = App.badge('Unread…', 'warning');
        const restrictedBadge = App.badge('Single-chat…', 'primary');
        [modeBadge, unreadBadge, restrictedBadge].forEach((badge) => { wrapper.appendChild(badge); });
        try {
            if (ZohoSalesIQ.getCommunicationMode) {
                // Which communication mode is active (chat / call)?
                ZohoSalesIQ.getCommunicationMode((mode) => { replace(modeBadge, App.badge('Mode: ' + (mode || 'chat'), 'primary')); });
            }
            if (ZohoSalesIQ.Notification && ZohoSalesIQ.Notification.getBadgeCount) {
                // How many unread notifications are there?
                ZohoSalesIQ.Notification.getBadgeCount().then((count) => { replace(unreadBadge, App.badge((count || 0) + ' unread', 'warning')); });
            }
            if (ZohoSalesIQ.Chat && ZohoSalesIQ.Chat.isMultipleOpenChatRestricted) {
                // Is the visitor limited to a single open chat at a time?
                ZohoSalesIQ.Chat.isMultipleOpenChatRestricted().then((isRestricted) => { replace(restrictedBadge, App.badge('Single-chat: ' + (isRestricted ? 'on' : 'off'), 'primary')); });
            }
        } catch (e) { /* best-effort status getters */ }
    }

    // Swap one badge element for a freshly built one, in place.
    function replace(oldElement: HTMLElement, newElement: HTMLElement) { if (oldElement.parentNode) { oldElement.parentNode.replaceChild(newElement, oldElement); } }

})(window.MQA);
