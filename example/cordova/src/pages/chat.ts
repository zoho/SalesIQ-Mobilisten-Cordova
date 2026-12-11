/**
 * Screen 05 — Chat (v3). Start / trigger, open, end, titles, waiting time,
 * feedback, chat actions, conversation attributes, full component visibility,
 * operator image (fetchAttenderImage), and the Orders (customChatId) showcase.
 *
 * Chat.start(question, chatId, department) routes a chat to a department.
 * Chat.start(question, { attributes }) and Chat.startWithTrigger(action, { attributes })
 * attach conversation attributes; Conversation.setAttributes(attrs) sets them for the
 * next conversation. This page keeps a single attributes editor for these APIs. The department chooser is a checkbox
 * modal fed by Conversation.getDepartments().
 */
(function (App) {
    'use strict';

    // Page-scoped event-log subscription (auto-fills the chat-action UUID from
    // PERFORM_CHATACTION events). Held at module scope so each render can dispose the
    // previous one before subscribing again.
    let unsubscribeActionListener: (() => void) | null = null;

    App.registerPage('chat', {
        title: 'Chat',
        render(root: HTMLElement) {
            const state = {
                question: '', triggerAction: '', chatId: '',
                onlineTitle: '', offlineTitle: '', waitingTime: 30, hideQueueTime: false, feedbackAfterSkip: true,
                chatActionName: '', chatActionTimeout: 30, chatActionUuid: '',
                attenderId: '', providerRegistered: false, conversationVisible: true, sdkOpensUrls: true
            };

            // A page-scoped subscription to the event log so a PERFORM_CHATACTION event can
            // auto-fill the "Action UUID" field below. Cleared and re-created on every render
            // so navigating back and forth never stacks duplicate listeners.
            if (unsubscribeActionListener) { unsubscribeActionListener(); unsubscribeActionListener = null; }

            // ── Conversation attribute editors (mirror RN ConversationAttributesEditor) ──
            // Full department list from Conversation.getDepartments(); each item is
            // { id, name, available, communicationMode }. A department without a
            // communicationMode defaults to CHAT when it is fed back into setAttributes.
            let departmentsCache: any[] = [];
            const editors: any[] = [];

            // Stable key for a department (id, or name when id is absent).
            function departmentKey(department: any): string {
                return String((department && (department.id || department.name)) || '');
            }
            function departmentSubtitle(department: any): string {
                const mode = department && department.communicationMode ? department.communicationMode + ' · ' : '';
                const availability = department && department.available ? 'online' : 'offline';
                return mode + availability;
            }

            // Fetch the department list once and refresh every editor's summary.
            function fetchDepartments(done?: () => void) {
                if (!(window.ZohoSalesIQ && ZohoSalesIQ.Conversation && ZohoSalesIQ.Conversation.getDepartments)) { if (done) { done(); } return; }
                ZohoSalesIQ.Conversation.getDepartments()
                    .then((list: any) => {
                        departmentsCache = (list && (list.data || list)) || [];
                        editors.forEach((editor) => editor.updateSummary());
                        if (done) { done(); }
                    })
                    .catch(() => { if (done) { done(); } });
            }

            // Checkbox multi-select modal (Apply commits, Cancel discards) — replaces the
            // old single-select department picker for the attribute editors.
            function openDepartmentPicker(currentKeys: string[], onApply: (keys: string[]) => void) {
                let tempKeys = currentKeys.slice();
                const listContainer = App.createElement('div', { class: 'modal-list' });

                function renderList() {
                    listContainer.innerHTML = '';
                    if (!departmentsCache.length) {
                        listContainer.appendChild(App.createElement('div', { class: 'empty-state' }, ['No departments loaded yet (fetched after init).']));
                        return;
                    }
                    departmentsCache.forEach((department) => {
                        const key = departmentKey(department);
                        const checked = tempKeys.indexOf(key) >= 0;
                        const box = App.createElement('span', { class: 'checkbox' + (checked ? ' checked' : '') }, [App.icon('check')]);
                        listContainer.appendChild(App.listRow({
                            title: department.name || department.id || key,
                            subtitle: departmentSubtitle(department),
                            trailing: box,
                            onClick: () => {
                                const index = tempKeys.indexOf(key);
                                if (index >= 0) { tempKeys.splice(index, 1); box.classList.remove('checked'); }
                                else { tempKeys.push(key); box.classList.add('checked'); }
                            }
                        }));
                    });
                }
                renderList();

                function close() { if (overlay.parentNode) { overlay.parentNode.removeChild(overlay); } }
                const caption = App.createElement('div', { class: 'modal-caption' }, [
                    departmentsCache.length ? 'Tick departments to route this conversation, then Apply.' : 'No departments loaded yet (fetched after init).'
                ]);
                const overlay = App.createElement('div', { class: 'modal-overlay', role: 'dialog', 'aria-modal': 'true' }, [
                    App.createElement('div', { class: 'modal-sheet' }, [
                        App.createElement('div', { class: 'modal-title' }, ['Select department(s)']),
                        caption,
                        listContainer,
                        App.createElement('div', { class: 'modal-actions' }, [
                            App.button({ title: 'Cancel', variant: 'ghost', onClick: () => { close(); } }),
                            App.button({ title: 'Apply', variant: 'primary', onClick: () => { onApply(tempKeys.slice()); close(); } })
                        ])
                    ])
                ]);
                // Tap the dimmed backdrop (but not the sheet) to dismiss.
                overlay.addEventListener('click', (event: any) => { if (event.target === overlay) { close(); } });
                document.body.appendChild(overlay);

                // Lazy-load departments the first time a picker is opened before init finished.
                if (!departmentsCache.length) {
                    fetchDepartments(() => { renderList(); caption.textContent = departmentsCache.length ? 'Tick departments to route this conversation, then Apply.' : 'No departments loaded yet (fetched after init).'; });
                }
            }

            /**
             * Builds one attribute editor (name / additionalInfo / displayPicture + a
             * "Select department(s)" checkbox chooser). Returns the rows to drop into a
             * card plus getAttributes(), which assembles a SalesIQConversationAttributes
             * with only the filled-in fields (or null when everything is empty).
             */
            function makeAttributesEditor() {
                const draft = { name: '', additionalInfo: '', displayPicture: '', departmentKeys: [] as string[] };

                const nameField = App.field({ label: 'Name', placeholder: 'Conversation display name', onInput: (value: string) => { draft.name = value; } });
                const infoField = App.field({ label: 'Additional info', placeholder: 'Any extra info to display', textarea: true, onInput: (value: string) => { draft.additionalInfo = value; } });
                const dpField = App.field({ label: 'Display picture (URL)', placeholder: 'https://…', autocapitalize: 'none', onInput: (value: string) => { draft.displayPicture = value; } });
                const deptRow = App.listRow({
                    title: 'Select department(s)', subtitle: 'Route the conversation', value: 'None', chevron: true,
                    onClick: () => { openDepartmentPicker(draft.departmentKeys, (keys) => { draft.departmentKeys = keys; updateSummary(); }); }
                });

                function updateSummary() {
                    const names = departmentsCache
                        .filter((department) => draft.departmentKeys.indexOf(departmentKey(department)) >= 0)
                        .map((department) => department.name || department.id || '');
                    const summary = names.length === 0 ? 'None' : (names.length <= 2 ? names.join(', ') : names.length + ' selected');
                    const valueEl = deptRow.querySelector('.list-row-value');
                    if (valueEl) { valueEl.textContent = summary; }
                }

                function getAttributes(): any {
                    // Resolve the selected keys to the departments from Conversation.getDepartments().
                    const selected = departmentsCache.filter((department) => draft.departmentKeys.indexOf(departmentKey(department)) >= 0);
                    if (!draft.name.trim() && !draft.additionalInfo.trim() && !draft.displayPicture.trim() && !selected.length) { return null; }
                    // Build the attributes with the core factories. An empty field becomes null, which the SDK
                    // ignores, and a department without a communication mode becomes a CHAT department.
                    return ZohoSalesIQCore.SalesIQConversationAttributes({
                        name: draft.name.trim(),
                        additionalInfo: draft.additionalInfo.trim(),
                        displayPicture: draft.displayPicture.trim(),
                        departments: selected.length
                            ? selected.map((department) => ZohoSalesIQCore.SalesIQDepartment(department.id, department.name, department.communicationMode))
                            : null
                    });
                }

                const editor = { rows: [nameField, infoField, dpField, deptRow], getAttributes, updateSummary };
                editors.push(editor);
                return editor;
            }

            // Single editor for the global Conversation.setAttributes API (below).
            const globalEditor = makeAttributesEditor();

            // ── Start chat ───────────────────────────────────────────────────
            function startConversation() {
                if (!requireInit()) { return; }
                // Start a new chat with the opening question. Routing (department) is set
                // separately via Conversation.setAttributes or by passing a department to start().
                ZohoSalesIQ.Chat.start(state.question || 'How can we help?', null, null,
                    (chat: any) => { App.toast('Conversation started', 'success'); App.showResult(scaffold, { chat: chat || true }); },
                    (error: any) => { App.toast('Failed to start chat' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }
            // Start a chat with the conversation attributes of the editor below. This overload
            // resolves with a SalesIQChatConversation, or null when the SDK returns none.
            function startWithAttributes() {
                if (!requireInit()) { return; }
                const attributes = globalEditor.getAttributes();
                if (!attributes) { App.toast('Fill at least one attribute first', 'warning'); return; }
                ZohoSalesIQ.Chat.start(state.question || 'How can we help?', { attributes: attributes })
                    .then((conversation: any) => { App.toast('Conversation started', 'success'); App.showResult(scaffold, { conversation: conversation }); })
                    .catch((error) => { App.toast('Failed to start chat' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }
            const startButton = App.button({ title: 'Start a conversation', icon: 'chat', variant: 'primary', onClick: startConversation });
            const ordersButton = App.button({ title: 'Orders demo — a chat per order', icon: 'homepage', variant: 'secondary', onClick: () => { App.goToPage('orders'); } });

            const questionField = App.field({ label: 'Question', placeholder: 'How can we help?', onInput: (value: string) => { state.question = value; } });
            const startRow = App.listRow({ title: 'Start conversation', subtitle: 'Chat.start(question)', brand: true, chevron: true, onClick: startConversation });
            const startWithAttributesRow = App.listRow({ title: 'Start with attributes', subtitle: 'Chat.start(question, { attributes })', brand: true, chevron: true, onClick: startWithAttributes });
            const startSection = App.section('Start chat',
                [App.card([questionField, startRow, startWithAttributesRow])],
                'Chat.start(question, chatId, department), or Chat.start(question, { customChatId, attributes }) with the attributes set below.');

            // ── Start with trigger ───────────────────────────────────────────
            function fireTrigger() {
                if (!requireInit()) { return; }
                if (!state.triggerAction.trim()) { App.toast('Enter a trigger action name', 'warning'); return; }
                // Start a chat via a named trigger action.
                ZohoSalesIQ.Chat.startWithTrigger(state.triggerAction.trim(), {})
                    .then(() => { App.toast('Trigger chat started', 'success'); App.showResult(scaffold, { trigger: state.triggerAction.trim() }); })
                    .catch((error) => { App.toast('Failed' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }
            const triggerField = App.field({ label: 'Trigger action name', placeholder: 'custom action name', autocapitalize: 'none', onInput: (value: string) => { state.triggerAction = value; } });
            const triggerRow = App.listRow({ title: 'Fire trigger', subtitle: 'Chat.startWithTrigger(action, options)', brand: true, chevron: true, onClick: fireTrigger });
            // Trigger.setDataProvider supplies visitor display fields each time the SDK starts a
            // trigger: app open, page open (every screen of this sample sets a page title), chat open,
            // or a custom action. Each request is logged on the Events screen. The state is kept on
            // App, so the switch shows the real state when this screen opens again.
            const triggerProviderRow = App.switchRow({ title: 'Trigger data provider', subtitle: 'Trigger.setDataProvider', icon: 'shield', tint: 'accent', value: !!App.triggerProviderRegistered, onValueChange: (isOn: boolean) => {
                if (!requireInit()) { return; }
                if (!(ZohoSalesIQ.Trigger && ZohoSalesIQ.Trigger.setDataProvider)) { App.toast('Trigger.setDataProvider unavailable', 'warning'); return; }
                App.triggerProviderRegistered = isOn;
                if (isOn) {
                    ZohoSalesIQ.Trigger.setDataProvider({
                        // Return the visitor details that the trigger's conditions check.
                        getDisplayFields: (trigger: any) => {
                            App.eventLog.push('chat', 'TRIGGER_DISPLAY_FIELDS_REQUEST', trigger);
                            return Promise.resolve({ plan: 'Pro', triggerSource: trigger.source.type });
                        }
                    });
                    App.toast('Trigger data provider registered', 'success');
                    App.showResult(scaffold, { triggerDataProvider: 'registered' });
                } else {
                    // Passing null removes the native provider.
                    ZohoSalesIQ.Trigger.setDataProvider(null);
                    App.toast('Trigger data provider cleared', 'success');
                    App.showResult(scaffold, { triggerDataProvider: 'cleared' });
                }
            }});
            const triggerSection = App.section('Start with trigger',
                [App.card([triggerField, triggerRow, triggerProviderRow])],
                'Chat.startWithTrigger(action, { customChatId, attributes }). Trigger.setDataProvider adds display fields to every trigger request.');

            // ── Global conversation attributes ───────────────────────────────
            function applyGlobal() {
                if (!requireInit()) { return; }
                const attrs = globalEditor.getAttributes();
                if (!attrs) { App.toast('Fill at least one attribute first', 'danger'); return; }
                // Attach the global attribute set to the current / next conversation.
                ZohoSalesIQ.Conversation.setAttributes(attrs);
                App.toast('Attributes set', 'success');
                App.showResult(scaffold, attrs);
            }
            const globalRow = App.listRow({ title: 'Set attributes', subtitle: 'Conversation.setAttributes', brand: true, chevron: true, onClick: applyGlobal });
            const globalSection = App.section('Global conversation attributes',
                [App.card(globalEditor.rows.concat([globalRow]))],
                'Conversation.setAttributes(attributes) — applies to the current / next conversation.');

            // ── Manage ───────────────────────────────────────────────────────
            const chatIdField = App.field({ label: 'Chat ID', placeholder: 'Paste a conversation ID', autocapitalize: 'none', onInput: (value: string) => { state.chatId = value; } });
            const openByIdRow = App.listRow({ title: 'Open by ID', brand: true, chevron: true, onClick: () => {
                if (!requireInit()) { return; }
                if (!state.chatId.trim()) { App.toast('Enter a chat ID first', 'danger'); return; }
                // Open a specific conversation by its ID.
                ZohoSalesIQ.present(ZohoSalesIQ.SIQConversationScreen.withId(state.chatId.trim(), ZohoSalesIQ.SIQSessionType.CHAT), false)
                    .then(() => { App.toast('Chat opened', 'success'); App.showResult(scaffold, { opened: state.chatId.trim() }); })
                    .catch((error) => { App.toast('Failed to open' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }});
            const getRow = App.listRow({ title: 'Get chat', subtitle: 'Chat.get(chatId)', brand: true, chevron: true, onClick: () => {
                if (!requireInit()) { return; }
                if (!state.chatId.trim()) { App.toast('Enter a chat ID first', 'danger'); return; }
                // Fetch one chat by its ID.
                ZohoSalesIQ.Chat.get(state.chatId.trim(),
                    (chat: any) => { App.toast('Chat fetched', 'success'); App.showResult(scaffold, { chat: chat }); },
                    (error: any) => { App.toast('Failed to get chat' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }});
            const listRow = App.listRow({ title: 'List chats', subtitle: 'Chat.getList()', brand: true, chevron: true, onClick: () => {
                if (!requireInit()) { return; }
                // Get every chat of the visitor. Pass a status, such as ZohoSalesIQ.ChatListFilter.OPEN, to filter them.
                // Each chat is a SalesIQConversation whose type is "chat".
                ZohoSalesIQ.Chat.getList()
                    .then((conversations: any[]) => {
                        App.toast(conversations.length + ' chat(s)', 'success');
                        App.showResult(scaffold, { conversations: conversations.map((conversation: any) => ({
                            id: conversation.id,
                            status: conversation.status,
                            question: conversation.question,
                            attenderName: conversation.attenderName,
                            unreadCount: conversation.unreadCount,
                            lastMessage: conversation.lastSalesIQMessage ? conversation.lastSalesIQMessage.text : undefined
                        })) });
                    })
                    .catch((error: any) => { App.toast('Failed to list chats' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }});
            const endRow = App.listRow({ title: 'End chat', brand: false, onClick: () => {
                if (!requireInit()) { return; }
                if (!state.chatId.trim()) { App.toast('Enter a chat ID to end', 'danger'); return; }
                // End a specific conversation by its ID.
                ZohoSalesIQ.Chat.end(state.chatId.trim())
                    .then(() => { App.toast('Chat ended'); App.showResult(scaffold, { ended: state.chatId.trim() }); })
                    .catch((error) => { App.toast('Failed to end' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }});
            endRow.querySelector('.list-row-title').style.color = 'var(--color-danger)';
            const manageSection = App.section('Manage',
                [App.card([chatIdField, openByIdRow, getRow, listRow, endRow])],
                'List the visitor\'s chats, or open, get, or end a chat by its ID.');

            // ── Behavior ─────────────────────────────────────────────────────
            const titleField = App.field({ label: 'Online / offline title', placeholder: "We're here · Leave a message", onInput: (value: string) => {
                const parts = value.split('·'); state.onlineTitle = (parts[0] || '').trim(); state.offlineTitle = (parts[1] || '').trim();
            }});
            const waitingRow = App.listRow({ title: 'Waiting time', value: state.waitingTime + ' s', onClick: () => {
                state.waitingTime = state.waitingTime >= 60 ? 15 : state.waitingTime + 15;
                waitingRow.querySelector('.list-row-value').textContent = state.waitingTime + ' s';
                // Set how long a visitor waits in queue before the queue message shows.
                if (window.ZohoSalesIQ && ZohoSalesIQ.Chat.setWaitingTime) { ZohoSalesIQ.Chat.setWaitingTime(state.waitingTime); }
            }});
            const hideQueueRow = App.switchRow({ title: 'Hide queue time', value: state.hideQueueTime, onValueChange: (isOn: boolean) => {
                state.hideQueueTime = isOn;
                // Show or hide the estimated queue time in the chat window.
                if (window.ZohoSalesIQ && ZohoSalesIQ.Chat.hideQueueTime) { ZohoSalesIQ.Chat.hideQueueTime(isOn); }
            }});
            const feedbackSkipRow = App.switchRow({ title: 'Show feedback after skip', value: state.feedbackAfterSkip, onValueChange: (isOn: boolean) => {
                state.feedbackAfterSkip = isOn;
                // Control whether the feedback form still shows after the visitor skips it.
                if (window.ZohoSalesIQ && ZohoSalesIQ.Chat.showFeedbackAfterSkip) { ZohoSalesIQ.Chat.showFeedbackAfterSkip(isOn); }
            }});
            const openUrlRow = App.switchRow({ title: 'Open links in the SDK', subtitle: 'Chat.shouldOpenUrl', value: state.sdkOpensUrls, onValueChange: (isOn: boolean) => {
                state.sdkOpensUrls = isOn;
                // Off: the SDK does not open links tapped in the chat. Each tap still fires HANDLE_URL, so the app can open it.
                if (window.ZohoSalesIQ && ZohoSalesIQ.Chat.shouldOpenUrl) { ZohoSalesIQ.Chat.shouldOpenUrl(isOn); }
            }});
            const applyBehaviorButton = App.button({ title: 'Apply titles & feedback', variant: 'secondary', onClick: () => {
                if (!requireInit()) { return; }
                // Set the chat window titles for when an operator is online and when no operator is
                // online. An empty field restores the SDK's default title for that state.
                if (ZohoSalesIQ.Chat.setTitle) { ZohoSalesIQ.Chat.setTitle(state.onlineTitle.trim() || null, state.offlineTitle.trim() || null); }
                // Preset the opening question shown at the start of the next chat.
                if (ZohoSalesIQ.Chat.setQuestion) { ZohoSalesIQ.Chat.setQuestion(state.question.trim() || 'How can we help?'); }
                // Reuse the offline title as the leave-a-message text, and show that form when one is set.
                if (ZohoSalesIQ.Chat.setOfflineMessage && state.offlineTitle) { ZohoSalesIQ.Chat.setOfflineMessage(state.offlineTitle); }
                if (ZohoSalesIQ.Chat.showOfflineMessage) { ZohoSalesIQ.Chat.showOfflineMessage(!!state.offlineTitle); }
                // Show the feedback form for chats that ended in the last 60 minutes.
                if (ZohoSalesIQ.Chat.showFeedback) { ZohoSalesIQ.Chat.showFeedback(60); }
                App.toast('Chat behavior applied', 'success');
            }});
            const behaviorSection = App.section('Behavior', [App.card([titleField, waitingRow, hideQueueRow, feedbackSkipRow, openUrlRow]), applyBehaviorButton]);

            // ── Chat actions (register → perform → complete → unregister) ─────
            // A registered chat action fires a PERFORM_CHATACTION event carrying a `uuid` when the
            // bot/operator triggers it; the app completes it by sending EVENT_COMPLETE_CHAT_ACTION
            // back with that uuid, a success flag, and a message. The UUID field auto-fills from the
            // most recent PERFORM_CHATACTION event.
            const chatActionField = App.field({ label: 'Chat action name', placeholder: 'e.g. verify_order', autocapitalize: 'none', onInput: (value: string) => { state.chatActionName = value; } });
            const uuidField = App.field({ label: 'Action UUID', value: state.chatActionUuid, placeholder: 'Auto-filled from PERFORM_CHATACTION', autocapitalize: 'none', onInput: (value: string) => { state.chatActionUuid = value; } });
            const chatActionTimeoutRow = App.listRow({ title: 'Chat action timeout', subtitle: 'ChatActions.setTimeout', value: state.chatActionTimeout + ' s', onClick: () => {
                state.chatActionTimeout = state.chatActionTimeout >= 60 ? 15 : state.chatActionTimeout + 15;
                chatActionTimeoutRow.querySelector('.list-row-value').textContent = state.chatActionTimeout + ' s';
                if (!window.ZohoSalesIQ) { return; }
                // Set how long a registered chat action has to complete before it auto-times-out.
                if (ZohoSalesIQ.ChatActions && ZohoSalesIQ.ChatActions.setTimeout) { ZohoSalesIQ.ChatActions.setTimeout(state.chatActionTimeout); }
            }});
            const registerActionButton = App.button({ title: 'Register', variant: 'primary', onClick: () => {
                if (!requireInit()) { return; }
                if (!state.chatActionName.trim()) { App.toast('Enter a chat action name', 'warning'); return; }
                // Register a named chat action the bot/operator can invoke.
                ZohoSalesIQ.ChatActions.register(state.chatActionName.trim());
                App.toast('Chat action registered', 'success');
                App.showResult(scaffold, { registered: state.chatActionName.trim() });
            }});
            const unregisterActionButton = App.button({ title: 'Unregister', variant: 'ghost', onClick: () => {
                if (!requireInit()) { return; }
                if (!state.chatActionName.trim()) { App.toast('Enter a chat action name', 'warning'); return; }
                // Unregister one named chat action.
                ZohoSalesIQ.ChatActions.unregister(state.chatActionName.trim());
                App.toast('Chat action unregistered', 'success');
                App.showResult(scaffold, { unregistered: state.chatActionName.trim() });
            }});
            const unregisterAllButton = App.button({ title: 'Unregister all', variant: 'ghost', onClick: () => {
                if (!requireInit()) { return; }
                // Unregister every custom chat action.
                ZohoSalesIQ.ChatActions.unregisterAll();
                App.toast('All chat actions unregistered', 'success');
                App.showResult(scaffold, { unregisteredAll: true });
            }});
            function completeAction(successful: boolean) {
                if (!requireInit()) { return; }
                const uuid = state.chatActionUuid.trim();
                if (!uuid) { App.toast('No action UUID — trigger the action first', 'warning'); return; }
                const message = successful ? 'Action completed' : 'Action failed';
                // Complete the pending chat action: this drains the SDK's pending action and
                // shows the message in the chat window (mirrors the golden RN/Flutter wrappers).
                ZohoSalesIQ.sendEvent(ZohoSalesIQ.Event.COMPLETE_CHAT_ACTION, uuid, successful, message);
                App.toast(successful ? 'Action completed' : 'Action marked failed', successful ? 'success' : 'warning');
                App.showResult(scaffold, { completed: uuid, success: successful, message: message });
            }
            const completeSuccessButton = App.button({ title: 'Complete (success)', icon: 'check', variant: 'secondary', onClick: () => { completeAction(true); } });
            const completeFailureButton = App.button({ title: 'Complete (failure)', variant: 'ghost', onClick: () => { completeAction(false); } });
            const chatActionsSection = App.section('Chat actions',
                [
                    App.card([chatActionField, uuidField, chatActionTimeoutRow]),
                    App.buttonRow([registerActionButton, unregisterActionButton]),
                    App.buttonRow([completeSuccessButton, completeFailureButton]),
                    unregisterAllButton
                ],
                'Register a custom action, then complete it with EVENT_COMPLETE_CHAT_ACTION when it is performed.');

            // Auto-fill the UUID from the newest PERFORM_CHATACTION event (existing + future).
            function extractActionUuid(payload: any): string {
                if (!payload) { return ''; }
                if (typeof payload === 'string') { try { payload = JSON.parse(payload); } catch (e) { return ''; } }
                return String((payload && (payload.uuid || payload.actionUUID || payload.id)) || '');
            }
            if (App.eventLog) {
                const latestAction = App.eventLog.all().filter((entry: any) => entry.name === 'PERFORM_CHATACTION')[0];
                if (latestAction) {
                    const uuid = extractActionUuid(latestAction.payload);
                    if (uuid) { state.chatActionUuid = uuid; uuidField.setValue(uuid); }
                }
                unsubscribeActionListener = App.eventLog.subscribe((entry: any) => {
                    if (!entry || entry.name !== 'PERFORM_CHATACTION') { return; }
                    const uuid = extractActionUuid(entry.payload);
                    if (uuid) { state.chatActionUuid = uuid; uuidField.setValue(uuid); App.toast('Chat action performed — UUID captured', 'primary'); }
                });
            }

            // ── Visible components (full ChatComponent set) ──────────────────
            const chatComponents: any = (window.ZohoSalesIQ && ZohoSalesIQ.ChatComponent) || {};
            // Returns an onValueChange handler that shows/hides one chat component.
            function toggle(component: any) { return (isOn: boolean) => { if (window.ZohoSalesIQ) { ZohoSalesIQ.Chat.setVisibility(component, isOn); } }; }
            const componentDefs = [
                { component: chatComponents.OPERATOR_IMAGE, title: 'Operator image', defaultOn: true },
                { component: chatComponents.RATING, title: 'Rating', defaultOn: true },
                { component: chatComponents.FEEDBACK, title: 'Feedback', defaultOn: true },
                { component: chatComponents.FILE_SHARE, title: 'File sharing', defaultOn: true },
                { component: chatComponents.PRE_CHAT_FORM, title: 'Pre-chat form', defaultOn: false },
                { component: chatComponents.VISITOR_NAME, title: 'Visitor name', defaultOn: true },
                { component: chatComponents.EMAIL_TRANSCRIPT, title: 'Email transcript', defaultOn: true },
                { component: chatComponents.SCREENSHOT, title: 'Screenshot', defaultOn: true },
                { component: chatComponents.TAKE_PHOTO, title: 'Take photo', defaultOn: true },
                { component: chatComponents.RECORD_VIDEO, title: 'Record video', defaultOn: true },
                { component: chatComponents.MEDIA_LIBRARY, title: 'Media library', defaultOn: true },
                { component: chatComponents.CALL, title: 'Call', defaultOn: true },
                { component: chatComponents.REOPEN, title: 'Reopen', defaultOn: true },
                { component: chatComponents.END, title: 'End', defaultOn: true },
                { component: chatComponents.END_WHEN_IN_QUEUE, title: 'End · when in queue', defaultOn: true },
                { component: chatComponents.END_WHEN_BOT_CONNECTED, title: 'End · when bot connected', defaultOn: true },
                { component: chatComponents.END_WHEN_OPERATOR_CONNECTED, title: 'End · when operator connected', defaultOn: true },
                { component: chatComponents.FILE_SHARING_WHEN_BOT_CONNECTED, title: 'File sharing · when bot connected', defaultOn: true },
                { component: chatComponents.VOICE_NOTE_WHEN_BOT_CONNECTED, title: 'Voice note · when bot connected', defaultOn: true }
            ].filter((definition) => definition.component);
            const componentsCard = App.card(componentDefs.map((definition) =>
                App.switchRow({ title: definition.title, value: definition.defaultOn, onValueChange: toggle(definition.component) })
            ));

            // ── Operator image (fetchAttenderImage) ──────────────────────────
            const attenderField = App.field({ label: 'Attender ID', placeholder: 'operator id', autocapitalize: 'none', onInput: (value: string) => { state.attenderId = value; } });
            const avatarRow = App.listRow({ title: 'Fetched avatar', subtitle: 'fetchAttenderImage', icon: 'visitor', tint: 'secondary', value: 'Fetch', onClick: () => {
                if (!requireInit()) { return; }
                if (!state.attenderId.trim()) { App.toast('Enter an attender ID', 'warning'); return; }
                // Fetch the operator's profile image by their attender ID.
                ZohoSalesIQ.Chat.fetchAttenderImage(state.attenderId.trim(), true)
                    .then((image) => {
                        App.toast('Operator image fetched', 'success');
                        const out = (typeof image === 'string' && image.length > 40) ? { imageLength: image.length, base64Preview: image.slice(0, 32) + '…' } : (image || { fetched: true });
                        App.showResult(scaffold, out);
                    })
                    .catch((error) => { App.toast('Fetch failed' + App.reason(error), 'danger'); App.showResult(scaffold, App.normalizeError(error), 'error'); });
            }});
            const operatorImageSection = App.section('Operator image', [App.card([attenderField, avatarRow])]);

            // ── Conversation data provider + visibility ──────────────────────
            // Conversation.setDataProvider registers async callbacks the native SDK pulls on demand
            // to supply per-conversation secret and display fields. Re-trigger it from Core › Refresh
            // data. Mirrors the RN/Flutter SalesIQConversationDataProvider (getSecretFields /
            // getDisplayFields). Works on both platforms.
            const providerRow = App.switchRow({ title: 'Register data provider', subtitle: 'setDataProvider', icon: 'shield', tint: 'primary', value: state.providerRegistered, onValueChange: (isOn: boolean) => {
                if (!requireInit()) { return; }
                if (!(ZohoSalesIQ.Conversation && ZohoSalesIQ.Conversation.setDataProvider)) { App.toast('setDataProvider unavailable', 'warning'); return; }
                state.providerRegistered = isOn;
                if (isOn) {
                    ZohoSalesIQ.Conversation.setDataProvider({
                        // Return the confidential fields the operator should never see in plain text.
                        getSecretFields: (chat: any) => Promise.resolve({ token: 'secret_123', chatId: (chat && chat.id) || '' }),
                        // Return the extra fields shown to the operator alongside the conversation.
                        getDisplayFields: () => Promise.resolve({ topic: 'Support Request', plan: 'Pro' })
                    });
                    App.toast('Data provider registered', 'success');
                    App.showResult(scaffold, { dataProvider: 'registered', secretFields: true, displayFields: true });
                } else {
                    // Passing a provider with neither callback clears/disables the native provider.
                    ZohoSalesIQ.Conversation.setDataProvider({});
                    App.toast('Data provider cleared', 'success');
                    App.showResult(scaffold, { dataProvider: 'cleared' });
                }
            }});
            const conversationVisibleRow = App.switchRow({ title: 'Show conversation list', subtitle: 'Conversation.setVisibility', icon: 'chat', tint: 'secondary', value: state.conversationVisible, onValueChange: (isOn: boolean) => {
                if (!requireInit()) { return; }
                if (!(ZohoSalesIQ.Conversation && ZohoSalesIQ.Conversation.setVisibility)) { App.toast('setVisibility unavailable', 'warning'); return; }
                state.conversationVisible = isOn;
                // Show or hide the conversation-list screen in the SDK UI.
                ZohoSalesIQ.Conversation.setVisibility(isOn);
                App.toast(isOn ? 'Conversation list shown' : 'Conversation list hidden', 'success');
            }});
            const conversationSection = App.section('Conversation',
                [App.card([providerRow, conversationVisibleRow])],
                'setDataProvider feeds secret / display fields on demand; re-trigger it from Core › Refresh data.');

            const scaffold = App.screen(root, {
                title: 'Chat',
                subtitle: 'Conversations & window components'
            }, [
                startButton, ordersButton,
                App.createElement('div', { class: 'section-footer' }, ['customChatId maps a chat to a business entity (order / ticket). See the Orders showcase →']),
                startSection, triggerSection, globalSection,
                manageSection, behaviorSection, chatActionsSection,
                App.section('Visible components', [componentsCard], 'Full ChatComponent set.'),
                operatorImageSection, conversationSection
            ]);

            // Prefetch departments so each editor's summary + the picker are ready on init.
            fetchDepartments();
        }
    });

    function requireInit() {
        if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return false; }
        if (App.initStatus === 'keysRequired') { App.toast('Add keys in Settings first', 'warning'); App.goToPage('settings'); return false; }
        return true;
    }
})(window.MQA);
