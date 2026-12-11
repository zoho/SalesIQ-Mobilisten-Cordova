/**
 * ui.ts — the tiny UI toolkit the sample app is built from.
 *
 * There is no framework (no React/Vue) — just small helper functions that create
 * plain DOM elements, styled by the classes in app.css. Every screen is built by
 * calling these helpers. If you can read `createElement(...)`, you can read the app.
 *
 * Everything is attached to the shared `App` object (window.MQA) so every screen
 * file can use it. The main helpers are:
 *   - createElement(tag, attributes, children)  → build a DOM element
 *   - registerPage(key, page) / goToPage(key)   → the simple hash-based router
 *   - toast / alert / confirm                   → quick user feedback
 *   - Building blocks: screen, section, card, listRow, field, button, buttonRow,
 *     segmentedControl, switchRow, badge, statusBanner, asyncState, resultBlock,
 *     searchField, divider
 */
(function (global) {
    'use strict';

    const App = global.MQA = global.MQA || {};

    // ---------- createElement: build a DOM element -----------------------------
    /**
     * Create a DOM element.
     *   tag        - the HTML tag name, e.g. 'div', 'button'.
     *   attributes - optional map of attributes. Special keys:
     *                  class → CSS class, text → text content, html → inner HTML,
     *                  style → inline style, onClick/onInput/... → event listeners.
     *   children   - optional array of child elements or strings.
     * Example: createElement('button', { class: 'btn', onClick: save }, ['Save'])
     */
    function createElement(tag: any, attributes?: any, children?: any): any {
        const element = document.createElement(tag);

        if (attributes) {
            Object.keys(attributes).forEach((name) => {
                const value = attributes[name];
                if (value === null || value === undefined || value === false) { return; }

                if (name === 'class') { element.className = value; }
                else if (name === 'html') { element.innerHTML = value; }
                else if (name === 'text') { element.textContent = value; }
                else if (name === 'style') { element.setAttribute('style', value); }
                else if (name.indexOf('on') === 0 && typeof value === 'function') {
                    // 'onClick' → listen for the 'click' event, etc.
                    const eventName = name.slice(2).toLowerCase();
                    element.addEventListener(eventName, value);
                } else if (value === true) {
                    element.setAttribute(name, '');
                } else {
                    element.setAttribute(name, String(value));
                }
            });
        }

        (children || []).forEach((child: any) => {
            if (child === null || child === undefined || child === false) { return; }
            element.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
        });

        return element;
    }
    // Exposed on the shared App object so every screen can build DOM elements.
    App.createElement = createElement;

    // ---------- Toast: a small message that fades away -------------------------
    App.toast = (message: string, tone?: string): void => {
        const host = document.getElementById('toast-host');
        if (!host) { return; }
        const toast = createElement('div', { class: 'toast' + (tone ? ' ' + tone : ''), role: 'status' }, [message]);
        host.appendChild(toast);
        setTimeout(() => {
            toast.style.transition = 'opacity 200ms ease';
            toast.style.opacity = '0';
            setTimeout(() => { if (toast.parentNode) { toast.parentNode.removeChild(toast); } }, 220);
        }, 2400);
    };

    // ---------- Alert / confirm (simple, dependency-free) ----------------------
    App.alert = (header?: string, message?: any): void => {
        const body = typeof message === 'string' ? message : JSON.stringify(message, null, 2);
        global.alert((header ? header + '\n\n' : '') + body);
    };
    App.confirm = (header?: string, message?: string): Promise<boolean> => {
        return Promise.resolve(global.confirm((header ? header + '\n\n' : '') + (message || '')));
    };

    // ---------- Page registry & hash router ------------------------------------
    // Each screen calls registerPage('name', { render }). goToPage('name') clears
    // the content area and runs that screen's render function. The URL hash
    // (e.g. #chat) tracks the current screen, so Back works.
    const pages = App.pages = {};
    App.registerPage = (key: string, page: any): void => { pages[key] = page; };

    // Human-readable page title per screen key — reported to SalesIQ so the operator
    // sees the visitor's in-app navigation path (which screen they're on). Covers the
    // detail sub-pages (chatDetail, callDetail, …) too, since every screen routes
    // through goToPage below.
    const PAGE_TITLES: Record<string, string> = {
        home: 'Home',
        store: 'Zylker store',
        storeProduct: 'Store product',
        storeCart: 'Cart',
        storeOrderDetail: 'Order detail',
        core: 'Core & configuration',
        launcher: 'Launcher',
        visitor: 'Visitor',
        chat: 'Chat',
        calls: 'Calls',
        knowledgeBase: 'Knowledge base',
        homepage: 'Homepage & help center',
        notifications: 'Notifications',
        events: 'Events',
        settings: 'Settings',
        chatDetail: 'Chat detail',
        callDetail: 'Call detail',
        resourceDetail: 'Resource detail',
        categoryDrill: 'Resources',
        departmentPicker: 'Department picker',
        eventDetail: 'Event detail',
        orders: 'Orders',
        uriScheme: 'URI scheme',
        refreshData: 'Refresh data'
    };

    // Report the current page to SalesIQ via Tracking.setPageTitle. Best-effort:
    // the SDK may not be ready (or present, in browser preview), so failures are ignored.
    function trackPageTitle(key: string): void {
        const salesIQ = global.ZohoSalesIQ;
        if (!salesIQ || !salesIQ.Tracking || !salesIQ.Tracking.setPageTitle) { return; }
        try {
            salesIQ.Tracking.setPageTitle(PAGE_TITLES[key] || key);
        } catch (e) { /* SDK not ready — ignore */ }
    }

    // Functions called with the key of each page that is shown (see App.onPageShown).
    const pageShownListeners: Array<(key: string) => void> = [];
    App.onPageShown = (listener: (key: string) => void): void => { pageShownListeners.push(listener); };

    App.goToPage = (key: string): void => {
        const page = pages[key];
        if (!page) { App.toast('Unknown screen: ' + key, 'danger'); return; }
        const content = document.getElementById('page-content');
        content.innerHTML = '';
        try {
            page.render(content);
        } catch (error: any) {
            content.appendChild(App.resultBlock('Render error', (error && error.message) || String(error), 'error'));
        }
        content.scrollTop = 0;
        if (('#' + key) !== location.hash) { location.hash = '#' + key; }
        trackPageTitle(key);
        pageShownListeners.forEach((listener) => {
            try { listener(key); } catch (e) { /* one listener must not stop the others */ }
        });
    };

    // ---------- Building blocks ------------------------------------------------

    /**
     * screen — the standard page frame: a back button (unless it's Home), a large
     * title + subtitle, an optional header action button, then the content sections.
     * options: { title, subtitle, showBack (default true),
     *            onBack (default: go to Home), backLabel (default 'Back to home'),
     *            headerAction: { icon, label, onClick, badgeId } }
     * Returns the wrapper so the caller can append more into it (e.g. a result block).
     */
    App.screen = (root: HTMLElement, options?: any, sections?: any[]) => {
        options = options || {};
        const wrapper = createElement('div', { class: 'screen-scaffold' });

        const headerLeft = createElement('div', {}, [
            (options.showBack === false) ? null : (() => {
                const backButton = createElement('button', {
                    class: 'scaffold-back', type: 'button',
                    'aria-label': options.backLabel || 'Back to home',
                    onClick: options.onBack || (() => { App.goToPage('home'); })
                }, []);
                backButton.appendChild(App.icon('back'));
                return backButton;
            })(),
            createElement('div', { class: 'scaffold-title' }, [options.title || '']),
            options.subtitle ? createElement('div', { class: 'scaffold-subtitle' }, [options.subtitle]) : null
        ]);

        let headerRight = null;
        if (options.headerAction) {
            const action = options.headerAction;
            headerRight = createElement('button', {
                class: 'scaffold-header-action', type: 'button',
                'aria-label': action.label || 'Action',
                onClick: action.onClick
            }, [App.icon(action.icon || 'settings')]);
            if (action.badgeId) {
                headerRight.appendChild(createElement('span', { class: 'header-badge', id: action.badgeId }, ['0']));
            }
        }

        // Global push-health indicator: when notifications are off, show a slashed-bell warning on every
        // screen's header that jumps to the Notifications screen. Always created (so the pushStatus store
        // can toggle it live on resume); hidden unless there's a permission issue. Mirrors the RN
        // ScreenScaffold header bell.
        const pushWarning = createElement('button', {
            class: 'scaffold-push-warning' + ((App.pushHasIssue && App.pushHasIssue()) ? '' : ' hidden'),
            type: 'button',
            'aria-label': 'Notifications are turned off. Open the Notifications screen.',
            onClick: () => { App.goToPage('notifications'); }
        }, [App.icon('notificationsOff')]);

        const headerRightGroup = createElement('div', { class: 'scaffold-header-right' }, [pushWarning, headerRight]);
        wrapper.appendChild(createElement('div', { class: 'scaffold-header' }, [headerLeft, headerRightGroup]));
        (sections || []).forEach((section) => { if (section) { wrapper.appendChild(section); } });
        root.appendChild(wrapper);
        return wrapper;
    };

    /** section — a titled group of content, with an optional footer note. */
    App.section = (title?: string, children?: any[], footer?: string) => {
        const parts = [ title ? createElement('div', { class: 'section-header' }, [title]) : null ];
        (children || []).forEach((child) => { if (child) { parts.push(child); } });
        if (footer) { parts.push(createElement('div', { class: 'section-footer' }, [footer])); }
        return createElement('div', { class: 'section' }, parts);
    };

    /** card — a rounded container that groups rows/fields together. */
    App.card = (children?: any[]) => {
        return createElement('div', { class: 'card' }, children || []);
    };

    /**
     * listRow — one tappable row: [tinted icon] [title (+ subtitle)] [trailing].
     * options: { title, subtitle, icon, tint ('primary'|'secondary'|'accent'|'danger'),
     *            value, chevron, trailing (element), brand (bool), onClick, disabled }
     */
    App.listRow = (options?: any) => {
        options = options || {};
        const children = [];

        if (options.icon) {
            children.push(createElement('span', { class: 'list-row-icon tint-' + (options.tint || 'primary') }, [App.icon(options.icon)]));
        }
        children.push(createElement('div', { class: 'list-row-text' }, [
            createElement('div', { class: 'list-row-title' + (options.brand ? ' brand' : '') }, [options.title || '']),
            options.subtitle ? createElement('div', { class: 'list-row-subtitle' }, [options.subtitle]) : null
        ]));
        if (options.value !== undefined && options.value !== null) {
            children.push(createElement('span', { class: 'list-row-value' }, [String(options.value)]));
        }
        if (options.trailing) { children.push(options.trailing); }
        if (options.chevron) { children.push(App.icon('chevron', { class: 'list-row-chevron' })); }

        // A row with an onClick is a real <button> (keyboard/tap friendly); otherwise a <div>.
        const tag = options.onClick ? 'button' : 'div';
        const attributes: any = { class: 'list-row' };
        if (options.onClick) { attributes.type = 'button'; attributes.onClick = options.onClick; }
        if (options.disabled) { attributes.disabled = true; }
        return createElement(tag, attributes, children);
    };

    /**
     * field — a labelled text input inside a card.
     * options: { label, value, placeholder, onInput(value), type, textarea, rows, autocapitalize }
     * The returned element has helpers: .getValue(), .setValue(v), and .input (the raw input).
     */
    App.field = (options?: any) => {
        options = options || {};
        let input: any;
        if (options.textarea) {
            input = createElement('textarea', {
                class: 'field-input',
                placeholder: options.placeholder || '',
                rows: options.rows || 3
            }, []);
            input.value = options.value || '';
        } else {
            input = createElement('input', {
                class: 'field-input',
                type: options.type || 'text',
                placeholder: options.placeholder || '',
                autocapitalize: options.autocapitalize || 'sentences',
                autocomplete: 'off'
            });
            input.value = options.value === undefined || options.value === null ? '' : String(options.value);
        }
        if (options.onInput) { input.addEventListener('input', () => { options.onInput(input.value); }); }

        const wrapper = createElement('label', { class: 'field' }, [
            createElement('span', { class: 'field-label' }, [options.label || '']),
            input
        ]);
        wrapper.getValue = () => input.value;
        wrapper.setValue = (value: any) => { input.value = value == null ? '' : String(value); };
        wrapper.input = input;
        return wrapper;
    };

    /** button — options: { title, icon, onClick, variant: 'primary'|'secondary'|'ghost'|'destructive' }. */
    App.button = (options?: any) => {
        options = options || {};
        const children = [];
        if (options.icon) { children.push(App.icon(options.icon)); }
        children.push(document.createTextNode(options.title || ''));
        return createElement('button', {
            class: 'btn btn-' + (options.variant || 'primary'),
            type: 'button',
            onClick: options.onClick
        }, children);
    };

    /** buttonRow — lays out several buttons in a row. */
    App.buttonRow = (buttons: any[]) => {
        return createElement('div', { class: 'btn-row' }, buttons);
    };

    /**
     * segmentedControl — a row of choices where exactly one is selected (like tabs).
     * options: { segments: [{ value, label }], value, onChange(value) }
     * The returned element has .setValue(value).
     */
    App.segmentedControl = (options?: any) => {
        options = options || {};
        let selectedValue = options.value;
        const container = createElement('div', { class: 'segmented', role: 'tablist' });

        function highlightSelected() {
            Array.prototype.forEach.call(container.children, (segmentButton: any) => {
                const isSelected = segmentButton.dataset.value === selectedValue;
                segmentButton.classList.toggle('selected', isSelected);
                segmentButton.setAttribute('aria-selected', isSelected ? 'true' : 'false');
            });
        }

        (options.segments || []).forEach((segment: any) => {
            const segmentButton = createElement('button', {
                type: 'button', role: 'tab', 'data-value': segment.value,
                onClick: () => {
                    selectedValue = segment.value;
                    highlightSelected();
                    if (options.onChange) { options.onChange(segment.value); }
                }
            }, [segment.label]);
            container.appendChild(segmentButton);
        });

        highlightSelected();
        container.setValue = (value: any) => { selectedValue = value; highlightSelected(); };
        return container;
    };

    /** switchRow — a list row whose trailing control is an on/off toggle. */
    App.switchRow = (options?: any) => {
        options = options || {};
        let isOn = !!options.value;
        const toggle = createElement('button', {
            class: 'switch' + (isOn ? ' on' : ''),
            type: 'button', role: 'switch',
            'aria-checked': isOn ? 'true' : 'false',
            'aria-label': options.title || 'Toggle'
        });
        toggle.addEventListener('click', () => {
            isOn = !isOn;
            toggle.classList.toggle('on', isOn);
            toggle.setAttribute('aria-checked', isOn ? 'true' : 'false');
            if (options.onValueChange) { options.onValueChange(isOn); }
        });
        return App.listRow({
            title: options.title, subtitle: options.subtitle,
            icon: options.icon, tint: options.tint, trailing: toggle
        });
    };

    /** badge — a small coloured pill. tone: 'success'|'primary'|'warning'|'danger'. */
    App.badge = (label: string, tone?: string, icon?: string) => {
        const children = [];
        if (icon) { children.push(App.icon(icon)); }
        children.push(document.createTextNode(label));
        return createElement('span', { class: 'badge tone-' + (tone || 'primary') }, children);
    };

    /** statusBanner — a highlighted info/status strip. variant: 'info'|'ok'|'danger'|'warning'. */
    App.statusBanner = (options?: any) => {
        options = options || {};
        const variant = options.variant === 'info' ? '' : (options.variant || '');
        return createElement('div', { class: 'status-banner' + (variant ? ' variant-' + variant : '') }, [
            createElement('span', { class: 'status-banner-icon' }, [App.icon(options.icon || 'core')]),
            createElement('div', {}, [
                createElement('div', { class: 'status-banner-title' }, [options.title || '']),
                options.body ? createElement('div', { class: 'status-banner-body' }, [options.body]) : null
            ])
        ]);
    };

    /**
     * asyncState — fills a card with the right UI for a fetch: a loading skeleton,
     * an error block (with Retry), an empty block, or the real rows.
     * Precedence: loading → error → empty → rows.
     * options: { loading, error (string|null), empty (bool), onRetry, skeletonRows,
     *            emptyIcon, emptyTitle, emptySubtitle, rows: () => [elements] }
     */
    App.asyncState = (cardElement: HTMLElement, options?: any): void => {
        options = options || {};
        cardElement.innerHTML = '';

        function skeletonRow() {
            return createElement('div', { class: 'skel-row' }, [
                createElement('span', { class: 'skel-box' }),
                createElement('div', { class: 'skel-lines' }, [
                    createElement('span', { class: 'skel-bar w52' }),
                    createElement('span', { class: 'skel-bar w78' })
                ])
            ]);
        }

        function messageBlock(icon: string, isDanger: boolean, title: string, subtitle?: string, actionLabel?: string) {
            const parts = [
                createElement('span', { class: 'state-block-icon' + (isDanger ? ' danger' : '') }, [App.icon(icon)]),
                createElement('div', { class: 'state-block-title' }, [title])
            ];
            if (subtitle) { parts.push(createElement('div', { class: 'state-block-sub' }, [subtitle])); }
            if (actionLabel && options.onRetry) {
                parts.push(App.button({ title: actionLabel, variant: 'secondary', onClick: options.onRetry }));
            }
            return createElement('div', { class: 'state-block' }, parts);
        }

        if (options.loading) {
            const count = options.skeletonRows || 3;
            for (let i = 0; i < count; i++) { cardElement.appendChild(skeletonRow()); }
            return;
        }
        if (options.error) {
            cardElement.appendChild(messageBlock('alert', true, 'Couldn’t load', options.error, 'Retry'));
            return;
        }
        if (options.empty) {
            cardElement.appendChild(messageBlock(options.emptyIcon || 'search', false,
                options.emptyTitle || 'Nothing here yet', options.emptySubtitle, 'Refresh'));
            return;
        }
        (options.rows ? options.rows() : []).forEach((node: any) => { if (node) { cardElement.appendChild(node); } });
    };

    /**
     * resultBlock — shows the result of an API call: a JSON object (nicely coloured)
     * or a plain string. status: '' (normal) | 'error'. Returns the element.
     */
    App.resultBlock = (label?: string, value?: any, status?: string) => {
        const block = createElement('div', { class: 'result-block' + (status ? ' ' + status : '') });
        if (label) { block.appendChild(createElement('span', { class: 'rb-label' }, [label])); }
        const body = createElement('span');
        if (typeof value === 'string') { body.textContent = value; }
        else { body.innerHTML = colorizeJson(value); }
        block.appendChild(body);
        return block;
    };

    function escapeHtml(text: any): string {
        return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    // Turn a value into pretty, colour-highlighted JSON (keys and strings tinted).
    function colorizeJson(value: any): string {
        let json: string | undefined;
        try { json = JSON.stringify(value, null, 2); }
        catch (error) { return escapeHtml(String(value)); }
        if (json === undefined) { return '(no value)'; }
        return escapeHtml(json)
            .replace(/&quot;([^&]+?)&quot;(\s*:)/g, '<span class="k">&quot;$1&quot;</span>$2')
            .replace(/(:\s*)&quot;([^&]*?)&quot;/g, '$1<span class="s">&quot;$2&quot;</span>');
    }

    /**
     * showResult — replace (or add) the "Last result" block at the end of a screen.
     * container = the screen element returned by App.screen(). Pass status='error' for errors.
     */
    App.showResult = (container: HTMLElement, value?: any, status?: string, label?: string): void => {
        const existing = container.querySelector('.result-block');
        if (existing) { existing.remove(); }
        container.appendChild(App.resultBlock(label || 'Last result', value, status));
    };

    /** searchField — a search box (magnifier icon + input). options: { placeholder, onInput(value) }. */
    App.searchField = (options?: any) => {
        options = options || {};
        const input = createElement('input', {
            type: 'search',
            placeholder: options.placeholder || 'Search',
            'aria-label': options.placeholder || 'Search'
        });
        if (options.onInput) { input.addEventListener('input', () => { options.onInput(input.value); }); }
        return createElement('div', { class: 'search-field' }, [App.icon('search'), input]);
    };

    /** divider — a thin horizontal rule. */
    App.divider = () => createElement('hr', { class: 'divider' });

})(window);
