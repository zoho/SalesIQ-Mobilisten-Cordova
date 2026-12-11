/**
 * Screen 07 — Knowledge Base (v3). Search + paged getResources, getSingleResource
 * (+ language fallback), getCategories → drill-in, getResourceDepartments →
 * drill-in, combineDepartments, setRecentlyViewedCount, isEnabled, setVisibility.
 * Works on Resource.ARTICLES or Resource.FAQS, picked with the switch at the top.
 */
(function (App) {
    'use strict';

    // A couple of hard-coded "recently viewed" articles for the demo list.
    const RECENT_ARTICLES = [
        { id: 'a1', title: 'Getting started with live chat', category: 'Onboarding' },
        { id: 'a2', title: 'Setting up push notifications', category: 'Configuration' }
    ];

    // The resource type that the Knowledge Base screens work with: articles or FAQs. The resource
    // detail and category screens read it too. Falls back to a plain string when the SDK enum isn't
    // available (e.g. browser preview).
    App.kbType = App.kbType || 'ARTICLES';
    App.kbResourceType = function (): (typeof ZohoSalesIQ.Resource)[keyof typeof ZohoSalesIQ.Resource] {
        const resources = window.ZohoSalesIQ && ZohoSalesIQ.Resource;
        if (App.kbType === 'FAQS') {
            return (resources && resources.FAQS) || 'RESOURCE_FAQS';
        }
        return (resources && resources.ARTICLES) || 'RESOURCE_ARTICLES';
    };

    App.registerPage('knowledgeBase', {
        title: 'Knowledge Base',
        render: function (root: HTMLElement) {
            const state = { search: '', show: true, group: true, combine: false, recentCount: 5 };
            const resourceType = App.kbResourceType();
            const isFaqs = App.kbType === 'FAQS';

            // Switch between articles and FAQs. Every row below then uses the picked resource type.
            const typeControl = App.segmentedControl({
                segments: [{ value: 'ARTICLES', label: 'Articles' }, { value: 'FAQS', label: 'FAQs' }],
                value: App.kbType,
                onChange: (selected: string) => { App.kbType = selected; App.goToPage('knowledgeBase'); }
            });
            const typeCard = App.card([App.createElement('div', { class: 'card-pad' }, [typeControl])]);

            const searchBox = App.searchField({ placeholder: isFaqs ? 'Search FAQs' : 'Search articles', onInput: (query: string) => { state.search = query; } });
            const searchButton = App.button({ title: 'Search resources', icon: 'search', variant: 'secondary', onClick: () => {
                if (!requireInit()) { return; }
                // Fetch a page of resources matching the search text (department null, category null, page 1, 25 per page).
                // For an FAQ, title holds the question and content holds the answer.
                ZohoSalesIQ.KnowledgeBase.getResources(resourceType, null, null, 1, 25, state.search || null,
                    (list: any) => { App.toast('Resources loaded', 'success'); App.showResult(screen, { resources: list && (list.data || list) }); },
                    (error: any) => { App.toast('Search failed' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error'); });
            }});

            // ── Visibility ───────────────────────────────────────────────────
            const recentCountRow = App.listRow({ title: 'Recently-viewed count', value: String(state.recentCount), onClick: () => {
                state.recentCount = state.recentCount >= 10 ? 3 : state.recentCount + 1;
                recentCountRow.querySelector('.list-row-value').textContent = String(state.recentCount);
                // Set how many recently viewed resources the SDK keeps.
                if (window.ZohoSalesIQ) { ZohoSalesIQ.KnowledgeBase.setRecentlyViewedCount(state.recentCount); }
            }});
            // Read-only status row reflecting the live KnowledgeBase.isEnabled(type) result.
            const enabledRow = App.listRow({ title: 'Knowledge base enabled?', subtitle: 'isEnabled(type)', icon: 'knowledgeBase', tint: 'accent', value: '…' });
            // The visibility toggle (setVisibility); captured so isEnabled can seed its initial state.
            const showRow = App.switchRow({ title: 'Show knowledge base', subtitle: 'setVisibility', value: state.show, onValueChange: (isOn: boolean) => {
                // Show or hide the knowledge base for this resource type.
                state.show = isOn; if (window.ZohoSalesIQ) { ZohoSalesIQ.KnowledgeBase.setVisibility(resourceType, isOn); }
            }});
            // Query the SDK for the real enabled state, then reflect it in the status row and toggle.
            if (window.ZohoSalesIQ && ZohoSalesIQ.KnowledgeBase && ZohoSalesIQ.KnowledgeBase.isEnabled) {
                try {
                    ZohoSalesIQ.KnowledgeBase.isEnabled(resourceType, (result: any) => {
                        // Android gives the string "true" or "false"; iOS gives a boolean.
                        const enabled = result === true || result === 'true';
                        const valueEl = enabledRow.querySelector('.list-row-value');
                        if (valueEl) { valueEl.textContent = enabled ? 'Yes' : 'No'; }
                        state.show = enabled;
                        const toggle = showRow.querySelector('.switch');
                        if (toggle) { toggle.classList.toggle('on', enabled); toggle.setAttribute('aria-checked', enabled ? 'true' : 'false'); }
                    }, () => { const valueEl = enabledRow.querySelector('.list-row-value'); if (valueEl) { valueEl.textContent = '—'; } });
                } catch (e) { const valueEl = enabledRow.querySelector('.list-row-value'); if (valueEl) { valueEl.textContent = '—'; } }
            } else {
                const valueEl = enabledRow.querySelector('.list-row-value'); if (valueEl) { valueEl.textContent = '—'; }
            }
            const visibilityCard = App.card([
                enabledRow,
                showRow,
                App.switchRow({ title: 'Group by category', value: state.group, onValueChange: (isOn: boolean) => {
                    // Turn category grouping on/off in the resource list.
                    state.group = isOn; if (window.ZohoSalesIQ) { ZohoSalesIQ.KnowledgeBase.categorize(resourceType, isOn); }
                }}),
                App.switchRow({ title: 'Combine departments', value: state.combine, onValueChange: (isOn: boolean) => {
                    // Merge resources from all departments into one list, or keep them separate.
                    state.combine = isOn; if (window.ZohoSalesIQ) { ZohoSalesIQ.KnowledgeBase.combineDepartments(resourceType, isOn); }
                }}),
                recentCountRow
            ]);

            // ── Fetch ────────────────────────────────────────────────────────
            const fetchCard = App.card([
                App.listRow({ title: 'Resources', subtitle: 'dept / category / page', icon: 'knowledgeBase', tint: 'accent', chevron: true, onClick: () => {
                    App.nav.category = { name: 'All resources', type: 'category', id: null, departmentId: null }; App.goToPage('categoryDrill');
                }}),
                App.listRow({ title: 'Categories', icon: 'homepage', tint: 'primary', chevron: true, onClick: () => {
                    if (!requireInit()) { return; }
                    // Fetch the categories of this resource type (department null, parent null).
                    ZohoSalesIQ.KnowledgeBase.getCategories(resourceType, null, null,
                        (categories: any) => { App.toast('Categories loaded', 'success'); App.showResult(screen, { categories: categories }); },
                        (error: any) => { App.toast('Failed' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error'); });
                }}),
                App.listRow({ title: 'Resource departments', icon: 'visitor', tint: 'secondary', chevron: true, onClick: () => {
                    if (!requireInit()) { return; }
                    // Fetch the departments that have knowledge-base resources.
                    ZohoSalesIQ.KnowledgeBase.getResourceDepartments(
                        (departments: any) => { App.toast('Departments loaded', 'success'); App.showResult(screen, { departments: departments }); },
                        (error: any) => { App.toast('Failed' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error'); });
                }}),
                App.listRow({ title: 'Single resource', subtitle: '+ language fallback', icon: 'article', tint: 'accent', chevron: true, onClick: () => {
                    App.nav.resource = RECENT_ARTICLES[1]; App.goToPage('resourceDetail');
                }})
            ]);

            // ── Recently viewed ──────────────────────────────────────────────
            const recentCard = App.card(RECENT_ARTICLES.map((article) => {
                return App.listRow({ title: article.title, subtitle: article.category, icon: 'article', tint: 'accent', chevron: true, onClick: () => {
                    App.nav.resource = article; App.goToPage('resourceDetail');
                }});
            }));

            const screen = App.screen(root, {
                title: 'Knowledge Base',
                subtitle: isFaqs ? 'FAQs, categories, and departments' : 'Articles, categories, and departments'
            }, [
                App.section('Resource type', [typeCard]),
                searchBox, searchButton,
                App.section('Visibility', [visibilityCard]),
                App.section('Fetch', [fetchCard]),
                // The sample's recently viewed list holds articles only.
                isFaqs ? App.createElement('div', {}) : App.section('Recently viewed', [recentCard])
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
