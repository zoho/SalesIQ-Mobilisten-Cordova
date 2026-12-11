/**
 * Detail / destination / showcase screens (v3): the nine screens reached from the
 * primary screens' lists. Registered here so each list can navigate to them via a
 * shared handoff object (App.nav) since the hash router carries no params.
 *
 *   uriScheme          — Core › Advanced › URI scheme (setUriScheme)
 *   departmentPicker   — Core/Chat department field (getDepartments → setDepartment)
 *   chatDetail         — Chat › Get chats › row (present(SIQConversationScreen.withId) / Chat.end)
 *   callDetail         — Calls › Recent › row (present(SIQConversationScreen.withId))
 *   resourceDetail     — KB › Resources › View details (getSingleResource / open)
 *   categoryDrill      — KB › Categories/Departments › row (getResources filtered)
 *   eventDetail        — Events console › row (full payload)
 *   orders             — Chat › Orders demo (customChatId business case)
 */
(function (App) {
    'use strict';

    // Cross-screen handoff (the hash router carries no params).
    App.nav = App.nav || {};

    // Guard used before any live SDK call: make sure the plugin is present and keys are set.
    function requireInit(): boolean {
        if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return false; }
        if (App.initStatus === 'keysRequired') { App.toast('Add keys in Settings first', 'warning'); App.goToPage('settings'); return false; }
        return true;
    }
    // Make a click handler that navigates back to the given page.
    function backTo(key: string) { return () => { App.goToPage(key); }; }
    // Format a time in milliseconds since the epoch, or a dash when there is none.
    function formatDateTime(time?: number): string {
        return time ? new Date(time).toLocaleString([], { hour12: false }) : '—';
    }
    // Format the time between two moments in milliseconds as m:ss, or a dash when the call never connected.
    function formatDuration(start?: number, end?: number): string {
        if (!start || !end || end < start) { return '—'; }
        const seconds = Math.round((end - start) / 1000);
        return Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    }

    // ── URI scheme builder ─────────────────────────────────────────────────────
    App.registerPage('uriScheme', {
        title: 'URI scheme',
        render: function (root: HTMLElement) {
            type UriSchemePath = { type: 'exact' | 'prefix' | 'suffix' | 'pattern', value: string };
            const state: { scheme: string, hosts: string[], paths: UriSchemePath[] } = { scheme: 'myapp', hosts: ['example.com'], paths: [{ type: 'prefix', value: '/orders' }, { type: 'exact', value: '/support/faq' }] };
            const schemeField = App.field({ label: 'Scheme', value: state.scheme, autocapitalize: 'none', onInput: (value: string) => { state.scheme = value; } });

            const hostsCard = App.card([]);
            function renderHosts() {
                hostsCard.innerHTML = '';
                state.hosts.forEach((host, index) => {
                    hostsCard.appendChild(App.field({ label: 'Host ' + (index + 1), value: host, autocapitalize: 'none', onInput: (value: string) => { state.hosts[index] = value; } }));
                });
                hostsCard.appendChild(App.listRow({ title: 'Add host', icon: 'plus', tint: 'primary', brand: true, onClick: () => { state.hosts.push(''); renderHosts(); } }));
            }
            renderHosts();

            const PATH_TYPES: UriSchemePath['type'][] = ['exact', 'prefix', 'suffix', 'pattern'];
            const pathsCard = App.card([]);
            function renderPaths() {
                pathsCard.innerHTML = '';
                state.paths.forEach((path, index) => {
                    // Tapping the row cycles through the path-match types.
                    const typeRow = App.listRow({ title: path.value || '(rule ' + (index + 1) + ')', subtitle: capitalize(path.type), onClick: () => {
                        path.type = PATH_TYPES[(PATH_TYPES.indexOf(path.type) + 1) % PATH_TYPES.length];
                        typeRow.querySelector('.list-row-subtitle').textContent = capitalize(path.type);
                    }});
                    pathsCard.appendChild(typeRow);
                });
                pathsCard.appendChild(App.listRow({ title: 'Add rule', subtitle: 'exact / prefix / suffix / pattern', icon: 'plus', tint: 'primary', brand: true, onClick: () => { state.paths.push({ type: 'prefix', value: '/' }); renderPaths(); } }));
            }
            renderPaths();

            const applyButton = App.button({ title: 'Apply URI scheme', icon: 'link', variant: 'primary', onClick: () => {
                if (!requireInit()) { return; }
                const scheme = { scheme: state.scheme.trim(), hosts: state.hosts.filter((host) => host.trim()), paths: state.paths };
                // Register the deep-link URI scheme (scheme + hosts + path matchers) with the SDK.
                ZohoSalesIQ.setUriScheme(scheme);
                App.toast('URI scheme applied', 'success');
                App.showResult(screen, scheme);
            }});
            const screen = App.screen(root, { title: 'URI scheme', subtitle: 'setUriScheme(scheme, hosts, paths)' }, [
                App.section('Scheme', [App.card([schemeField])]),
                App.section('Hosts', [hostsCard]),
                App.section('Path matchers', [pathsCard]),
                applyButton
            ]);
            relabelBack(screen, 'Core', 'core');
        }
    });

    // ── Department picker (getDepartments → setDepartment) ─────────────────────
    App.registerPage('departmentPicker', {
        title: 'Department',
        render: function (root: HTMLElement) {
            const listCard = App.card([]);
            const screen = App.screen(root, { title: 'Department', subtitle: 'Route new chats to…' }, [
                listCard
            ]);
            relabelBack(screen, 'Core', 'core');

            function selectDepartment(name: string | null) {
                // The Zylker store passes the chosen department when it starts a chat. With none, SalesIQ
                // routes the chat by itself.
                App.coreConfig.department = name;
                App.toast(name ? 'Department set to ' + name : 'No department set', 'success');
                App.goToPage('core');
            }
            function noDepartmentRow() {
                return App.listRow({
                    title: 'No department', subtitle: 'SalesIQ routes the chat',
                    trailing: !App.coreConfig.department ? App.icon('check', { class: 'list-row-chevron' }) : null,
                    onClick: () => { selectDepartment(null); }
                });
            }
            function departmentRow(department: any) {
                const name = department.name || department.departmentName || String(department);
                const isSelected = (name === App.coreConfig.department);
                return App.listRow({
                    title: name, subtitle: department.availability || (department.communicationMode ? capitalize(department.communicationMode) : 'Online'),
                    trailing: isSelected ? App.icon('check', { class: 'list-row-chevron' }) : null,
                    onClick: () => { selectDepartment(name); }
                });
            }
            const emptyOptions = { emptyIcon: 'department', emptyTitle: 'No departments', emptySubtitle: 'Sign in with real keys to list departments' };
            function load() {
                App.asyncState(listCard, { loading: true, skeletonRows: 4 });
                if (!(window.ZohoSalesIQ && ZohoSalesIQ.Conversation && ZohoSalesIQ.Conversation.getDepartments)) {
                    App.asyncState(listCard, Object.assign({ empty: true, onRetry: load }, emptyOptions));
                    return;
                }
                // Fetch the list of departments a new chat can be routed to.
                ZohoSalesIQ.Conversation.getDepartments().then((list) => {
                    App.asyncState(listCard, Object.assign({
                        empty: !list || !list.length, onRetry: load,
                        rows: () => [noDepartmentRow()].concat(list.map(departmentRow))
                    }, emptyOptions));
                }).catch((error) => {
                    App.asyncState(listCard, { error: String((App.normalizeError(error) || {}).message || error), onRetry: load });
                });
            }
            load();
        }
    });

    // ── Chat detail (from Get chats) ───────────────────────────────────────────
    App.registerPage('chatDetail', {
        title: 'Conversation',
        render: function (root: HTMLElement) {
            const chat = App.nav.chat || { id: 'c_8f2a', question: 'Refund on order #4821', attenderName: 'Maya Rivera', attenderEmail: 'maya@brand.com', unreadCount: 2, rating: '4' };
            const chatId = chat.id || 'unknown';

            const chips = App.createElement('div', { class: 'badge-wrap' }, [
                App.badge(chat.status || 'Connected', 'success', 'check'),
                (chat.unreadCount ? App.badge(chat.unreadCount + ' unread', 'warning') : null),
                (chat.rating ? App.badge('Rating ' + chat.rating + '/5', 'primary') : null)
            ].filter(Boolean));

            const detailCard = App.card([
                App.listRow({ title: chat.attenderName || 'Visitor', subtitle: chat.attenderEmail || '', icon: 'visitor', tint: 'secondary' }),
                App.listRow({ title: 'Department', value: chat.departmentName || '—' }),
                App.field({ label: 'Question', value: chat.question || '' }),
                App.field({ label: 'Last message', value: (chat.lastMessage || '—') })
            ]);
            const openButton = App.button({ title: 'Open chat', icon: 'chat', variant: 'primary', onClick: () => {
                if (!requireInit()) { return; }
                // Open the existing chat conversation by its id.
                ZohoSalesIQ.present(ZohoSalesIQ.SIQConversationScreen.withId(chatId, ZohoSalesIQ.SIQSessionType.CHAT), false)
                    .then(() => { App.toast('Chat opened', 'success'); App.showResult(screen, { opened: chatId }); })
                    .catch((error) => { App.toast('Failed to open' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error'); });
            }});
            const endButton = App.button({ title: 'End chat', variant: 'destructive', onClick: () => {
                if (!requireInit()) { return; }
                // End the chat conversation identified by this id.
                ZohoSalesIQ.Chat.end(chatId)
                    .then(() => { App.toast('Chat ended'); App.showResult(screen, { ended: chatId }); })
                    .catch((error) => { App.toast('Failed to end' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error'); });
            }});
            const screen = App.screen(root, { title: 'Conversation', subtitle: 'chatId · ' + chatId }, [
                chips, App.section('Details', [detailCard]), openButton, endButton
            ]);
            relabelBack(screen, 'Chat', 'chat');
        }
    });

    // ── Call detail (from Recent calls) ────────────────────────────────────────
    App.registerPage('callDetail', {
        title: 'Call',
        render: function (root: HTMLElement) {
            const call = App.nav.call || { id: 'v_3d1c', attenderName: 'Alex Kim', status: 'MISSED', question: 'Support line' };
            const callId = call.id || 'unknown';
            // The call's timing is in its media session, in milliseconds since the epoch.
            const media = call.media || {};
            const chips = App.createElement('div', { class: 'badge-wrap' }, [
                App.badge(capitalize((call.status || 'ended').toLowerCase()), call.status === 'MISSED' ? 'warning' : 'primary'),
                // An operator starts an incoming call, and the visitor starts an outgoing one.
                App.badge(media.initiatedBy === 'VISITOR' ? 'Outgoing' : 'Incoming', 'primary')
            ]);
            const detailCard = App.card([
                App.listRow({ title: call.question || 'Call', subtitle: 'Operator: ' + (call.attenderName || '—'), icon: 'calls', tint: 'secondary' }),
                App.listRow({ title: 'Department', value: call.departmentName || '—' }),
                App.listRow({ title: 'Started', value: formatDateTime(media.createdTime) }),
                App.listRow({ title: 'Duration', value: formatDuration(media.connectedTime, media.endTime) })
            ]);
            const openButton = App.button({ title: 'Open conversation', icon: 'calls', variant: 'primary', onClick: () => {
                if (!requireInit()) { return; }
                const sdk = ZohoSalesIQ;
                // Build a conversation-screen descriptor for this call, then present it.
                const conversationScreen = sdk.SIQConversationScreen.withId(callId, sdk.SIQSessionType.CALL);
                sdk.present(conversationScreen, false)
                    .then(() => { App.toast('Conversation opened', 'success'); App.showResult(screen, { opened: callId }); })
                    .catch((error: any) => { App.toast('Failed' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error'); });
            }});
            const screen = App.screen(root, { title: 'Call', subtitle: 'callId · ' + callId }, [
                chips, App.section('Details', [detailCard]), openButton
            ]);
            relabelBack(screen, 'Calls', 'calls');
        }
    });

    // ── Resource detail (from KB Resources / getSingleResource) ────────────────
    App.registerPage('resourceDetail', {
        title: 'Article',
        render: function (root: HTMLElement) {
            const resource = App.nav.resource || { id: 'a2', title: 'Setting up push notifications', category: 'Configuration' };
            const resourceId = resource.id || 'unknown';
            const overviewCard = App.card([
                App.listRow({ title: resource.title, subtitle: (resource.category && resource.category.name) || resource.category || '', icon: 'article', tint: 'accent' }),
                // The creator, last update, and stats of a resource from the SDK. The placeholders are for the demo resources.
                App.listRow({ title: (resource.creator && (resource.creator.displayName || resource.creator.name)) || 'Priya Nair', subtitle: resource.modifiedTime ? 'Updated ' + formatDateTime(resource.modifiedTime) : 'Updated recently', icon: 'visitor', tint: 'secondary' }),
                App.listRow({ title: 'Stats', value: resource.stats ? resource.stats.liked + ' liked · ' + resource.stats.viewed + ' viewed' : '128 liked · 3.4k viewed' })
            ]);
            const contentCard = App.card([App.createElement('div', { class: 'card-pad', style: 'font-size:13px;color:var(--color-text-secondary);line-height:1.6' }, [
                // An article has content, and an FAQ has an answer, as on Android.
                (resource.type === 'FAQ' ? resource.answer : resource.content) || 'Register the device token at startup, then handle the SalesIQ payload in your messaging service. This article walks through FCM and APNs setup.'
            ])]);
            const openButton = App.button({ title: 'Open in SDK viewer', icon: 'knowledgeBase', variant: 'primary', onClick: () => {
                if (!requireInit()) { return; }
                const resourceType = App.kbResourceType();
                // Open this resource in the SDK's built-in resource viewer.
                ZohoSalesIQ.KnowledgeBase.open(resourceType, resourceId,
                    (result: any) => { App.toast('Opened in viewer', 'success'); App.showResult(screen, result || { opened: resourceId }); },
                    (error: any) => { App.toast('Failed to open' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error'); });
            }});
            const fetchButton = App.button({ title: 'View details (getSingleResource)', variant: 'ghost', onClick: () => {
                if (!requireInit()) { return; }
                const resourceType = App.kbResourceType();
                // Fetch the full details of a single resource by id.
                ZohoSalesIQ.KnowledgeBase.getSingleResource(resourceType, resourceId,
                    (result: any) => { App.showResult(screen, result || { id: resourceId }); },
                    (error: any) => { App.showResult(screen, App.normalizeError(error), 'error'); });
            }});
            const screen = App.screen(root, { title: resource.type === 'FAQ' ? 'FAQ' : 'Article', subtitle: resource.title }, [
                App.section('Overview', [overviewCard]),
                App.section('Content', [contentCard]),
                openButton, fetchButton
            ]);
            relabelBack(screen, 'Knowledge base', 'knowledgeBase');
        }
    });

    // ── Category / department drill-in (getResources filtered) ─────────────────
    App.registerPage('categoryDrill', {
        title: 'Category',
        render: function (root: HTMLElement) {
            const context = App.nav.category || { name: 'Configuration', type: 'category', id: null, departmentId: null };
            const listCard = App.card([]);
            const screen = App.screen(root, { title: context.name, subtitle: 'Resources in this ' + (context.type === 'department' ? 'department' : 'category') }, [listCard]);
            relabelBack(screen, 'Knowledge base', 'knowledgeBase');

            function resourceRow(resource: any) {
                return App.listRow({ title: resource.title || resource.name, subtitle: (resource.category && resource.category.name) || context.name, icon: 'article', tint: 'accent', chevron: true, onClick: () => {
                    App.nav.resource = resource; App.goToPage('resourceDetail');
                }});
            }
            const emptyOptions = { emptyIcon: 'article', emptyTitle: 'No articles here', emptySubtitle: 'This ' + (context.type === 'department' ? 'department' : 'category') + ' has no published articles' };
            function load() {
                App.asyncState(listCard, { loading: true, skeletonRows: 5 });
                if (!(window.ZohoSalesIQ && ZohoSalesIQ.KnowledgeBase)) {
                    App.asyncState(listCard, Object.assign({ empty: true, onRetry: load }, emptyOptions));
                    return;
                }
                const resourceType = App.kbResourceType();
                // Fetch resources filtered by this department and/or category (page 1, up to 99).
                ZohoSalesIQ.KnowledgeBase.getResources(resourceType, context.departmentId || null, context.type === 'category' ? context.id : null, 1, 99, null,
                    (response: any) => {
                        const list = (response && (response.data || response)) || [];
                        App.asyncState(listCard, Object.assign({
                            empty: !list.length, onRetry: load,
                            rows: () => list.map(resourceRow)
                        }, emptyOptions));
                    },
                    (error: any) => {
                        App.asyncState(listCard, { error: String((App.normalizeError(error) || {}).message || error), onRetry: load });
                    });
            }
            load();
        }
    });

    // ── Event detail (from Events console) ─────────────────────────────────────
    App.registerPage('eventDetail', {
        title: 'Event',
        render: function (root: HTMLElement) {
            const logEvent = App.nav.event || { name: 'CHAT_ATTENDED', source: 'chat', ts: Date.now(), payload: { event: 'CHAT_ATTENDED' } };
            const time = new Date(logEvent.ts).toLocaleTimeString([], { hour12: false });
            const payload = logEvent.payload == null ? {} : logEvent.payload;
            const copyButton = App.button({ title: 'Copy payload', variant: 'secondary', onClick: () => {
                let text; try { text = JSON.stringify(payload, null, 2); } catch (error) { text = String(payload); }
                if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(() => { App.toast('Payload copied', 'success'); }, () => { App.toast('Copy failed', 'danger'); }); }
                else { App.toast('Clipboard unavailable', 'warning'); }
            }});
            const screen = App.screen(root, { title: logEvent.name, subtitle: capitalize(logEvent.source || 'listener') + ' · ' + time }, [
                App.section('Payload', [App.resultBlock('', payload)]),
                copyButton
            ]);
            relabelBack(screen, 'Events', 'events');
        }
    });

    // ── Orders showcase (customChatId business case) ───────────────────────────
    const ORDERS = [
        { id: 'A-1024', status: 'Delivered', tone: 'success', price: '$129.00', faqs: ['Where is my package?', 'Start a return'] },
        { id: 'A-1057', status: 'Shipped', tone: 'primary', price: '$58.00', faqs: ['Change delivery address?'] }
    ];
    App.registerPage('orders', {
        title: 'Your orders',
        render: function (root: HTMLElement) {
            // Fallback: land the visitor in the order's conversation even if start fails.
            function presentOrderConversation(id: string) {
                // Present the chat conversation mapped to this order id.
                ZohoSalesIQ.present(ZohoSalesIQ.SIQConversationScreen.withId(id, ZohoSalesIQ.SIQSessionType.CHAT), false).catch(() => {});
            }
            const sections = [App.createElement('div', { class: 'section-footer' }, ['Demonstrates customChatId — the SDK opens (or resumes) the chat mapped to each order id.'])];
            ORDERS.forEach((order) => {
                const rows = [
                    App.listRow({ title: 'Order #' + order.id, subtitle: order.status + ' · ' + order.price, icon: 'homepage', tint: 'accent', trailing: App.badge(order.status, order.tone) })
                ];
                order.faqs.forEach((faq) => {
                    rows.push(App.listRow({
                        title: faq,
                        trailing: (() => {
                            const chatIcon = App.createElement('span', { class: 'list-row-icon tint-primary', style: 'width:30px;height:30px' }, [App.icon('chat')]);
                            return chatIcon;
                        })(),
                        onClick: () => {
                            if (!requireInit()) { return; }
                            // FAQ chat → Chat.start(question = FAQ, customChatId = order id)
                            ZohoSalesIQ.Chat.start(faq, order.id, null,
                                () => { App.toast('Chat opened for ' + order.id, 'success'); },
                                (error: any) => { App.toast('Failed' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error'); presentOrderConversation(order.id); });
                        }
                    }));
                });
                const chatButton = App.button({ title: 'Chat about this order', icon: 'chat', variant: 'primary', onClick: () => {
                    if (!requireInit()) { return; }
                    // "Chat about this order" → startWithTrigger(action, { customChatId = order id }) — no question.
                    ZohoSalesIQ.Chat.startWithTrigger('order_chat', { customChatId: order.id })
                        .then(() => { App.toast('Order chat started: ' + order.id, 'success'); })
                        .catch((error) => { App.toast('Failed' + App.reason(error), 'danger'); App.showResult(screen, App.normalizeError(error), 'error'); presentOrderConversation(order.id); });
                }});
                sections.push(App.section(null, [App.card(rows), chatButton]));
            });
            sections.push(App.createElement('div', { class: 'section-footer' }, ['FAQ chat → Chat.start(question, customChatId). "Chat about this order" → Chat.startWithTrigger(action, { customChatId }).']));

            const screen = App.screen(root, { title: 'Your orders', subtitle: 'A conversation per order' }, sections);
            relabelBack(screen, 'Chat', 'chat');
        }
    });

    // ── helpers ────────────────────────────────────────────────────────────────
    // Capitalize the first letter of a string.
    function capitalize(text: string): string { return text ? text.charAt(0).toUpperCase() + text.slice(1) : text; }
    // Repoint a screen's back button to a given label + destination page.
    function relabelBack(screen: any, label: string, key: string) {
        const back = screen.querySelector('.scaffold-back');
        if (!back) { return; }
        back.lastChild.textContent = label;
        back.onclick = () => { App.goToPage(key); };
    }

})(window.MQA);
