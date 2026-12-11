/**
 * Screen 08 — Homepage & Help Center. Compose the SDK homepage widgets and ask
 * the help center. Uses ZohoSalesIQ.Homepage.* and ZohoSalesIQ.HelpCenter.ask.
 */
(function (App) {
    'use strict';

    // The set of widgets that can appear on the SDK homepage. Falls back to plain
    // strings when the SDK enum isn't available (e.g. browser preview).
    function widgetTypes() {
        return (window.ZohoSalesIQ && ZohoSalesIQ.Homepage && ZohoSalesIQ.Homepage.Widget) || {
            CHAT: 'HOMEPAGE_WIDGET_CHAT', CALL: 'HOMEPAGE_WIDGET_CALL',
            ARTICLES: 'HOMEPAGE_WIDGET_ARTICLES', FAQS: 'HOMEPAGE_WIDGET_FAQS', PREVIOUS_CONVERSATIONS: 'HOMEPAGE_WIDGET_PREVIOUS_CONVERSATION',
            IMAGE_CARD: 'HOMEPAGE_WIDGET_IMAGE_CARD', VIDEO_CARD: 'HOMEPAGE_WIDGET_VIDEO_CARD'
        };
    }

    App.registerPage('homepage', {
        title: 'Homepage',
        render: function (root: HTMLElement) {
            const widgets = widgetTypes();
            const state = { homepage: true, question: '' };

            const homepageCard = App.card([
                App.switchRow({ title: 'Enable homepage', subtitle: 'Show the SDK landing view', value: state.homepage, onValueChange: (isOn: boolean) => {
                    state.homepage = isOn;
                    // Turn the SDK homepage (landing view) on or off.
                    if (window.ZohoSalesIQ) { ZohoSalesIQ.Homepage.setEnabled(isOn); }
                }})
            ]);

            // The homepage widgets, each with its default on/off state. Rows without a
            // known widget type are filtered out.
            const widgetRows = [
                { widget: widgets.CHAT, title: 'Chat', icon: 'chat', tint: 'primary', on: true },
                { widget: widgets.CALL, title: 'Call', icon: 'calls', tint: 'secondary', on: true },
                { widget: widgets.ARTICLES, title: 'Articles', icon: 'knowledgeBase', tint: 'accent', on: true },
                { widget: widgets.FAQS, title: 'FAQs', icon: 'help', tint: 'primary', on: true },
                { widget: widgets.PREVIOUS_CONVERSATIONS, title: 'Previous conversations', icon: 'history', tint: 'primary', on: false },
                { widget: widgets.IMAGE_CARD, title: 'Image card', icon: 'homepage', tint: 'accent', on: false },
                { widget: widgets.VIDEO_CARD, title: 'Video card', icon: 'events', tint: 'secondary', on: false }
            ].filter((row) => row.widget);
            const widgetsCard = App.card(widgetRows.map((row) => {
                return App.switchRow({ title: row.title, icon: row.icon, tint: row.tint, value: row.on, onValueChange: (isOn: boolean) => {
                    // Show or hide this individual widget on the homepage.
                    if (window.ZohoSalesIQ) { ZohoSalesIQ.Homepage.setVisibility(row.widget, isOn); }
                }});
            }));

            const questionField = App.field({ label: 'Question', placeholder: 'Ask anything about the product', onInput: (value: string) => { state.question = value; } });
            const askButton = App.button({ title: 'Ask help center', icon: 'help', variant: 'primary', onClick: () => {
                if (!requireInit()) { return; }
                // Open the help center, optionally pre-filled with the typed question.
                ZohoSalesIQ.HelpCenter.ask(state.question || null)
                    .then((result: any) => { App.toast('Help center opened', 'success'); App.showResult(screen, result || { opened: true }); })
                    .catch((error) => { App.toast('Help center failed to open' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error'); });
            }});

            const screen = App.screen(root, {
                title: 'Homepage',
                subtitle: 'Widgets & the help center'
            }, [
                App.section('Homepage', [homepageCard]),
                App.section('Widgets', [widgetsCard]),
                App.section('Help center', [App.card([questionField]), askButton])
            ]);
        }
    });

    // Guard used before any live SDK call: make sure the plugin is present and keys are set.
    function requireInit(): boolean {
        if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return false; }
        if (App.initStatus === 'keysRequired') { App.toast('Add keys in Settings first', 'warning'); App.goToPage('settings'); return false; }
        return true;
    }
})(window.MQA);
