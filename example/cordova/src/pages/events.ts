/**
 * Screen 10 — Events Console. Live feed of every SDK event across chat, calls,
 * launcher, KB, and notifications. Fed by App.eventLog (all addEventListener /
 * addListener streams). Marks events seen on entry; supports clear.
 */
(function (App) {
    'use strict';

    // Format a timestamp as a 24-hour clock time (e.g. "14:03:21").
    function formatTime(timestamp: number) {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour12: false });
    }
    // Turn an event's payload into a compact JSON string for display.
    function formatPayload(payload: any) {
        if (payload == null) { return '{}'; }
        try { return JSON.stringify(payload); } catch (e) { return String(payload); }
    }

    App.registerPage('events', {
        title: 'Events',
        render(root: HTMLElement) {
            const countElement = App.createElement('span', { class: 'events-count' });
            const clearButton = App.createElement('button', { class: 'events-clear', type: 'button' }, [App.icon('close'), 'Clear']);
            const header = App.createElement('div', { class: 'events-header' }, [countElement, clearButton]);
            const listCard = App.card([]);

            function renderList() {
                const events = App.eventLog.all();
                countElement.innerHTML = '';
                countElement.appendChild(App.createElement('b', {}, [String(events.length)]));
                countElement.appendChild(document.createTextNode(' events'));
                clearButton.disabled = events.length === 0;

                listCard.innerHTML = '';
                if (!events.length) {
                    listCard.appendChild(App.createElement('div', { class: 'empty-state' }, ['No events yet — interact with the SDK to see them appear here.']));
                    return;
                }
                events.forEach((event: any) => {
                    const row = App.createElement('div', { class: 'event-row', role: 'button', tabindex: '0' }, [
                        App.createElement('span', { class: 'event-stripe ' + event.stripe }),
                        App.createElement('div', { class: 'list-row-text' }, [
                            App.createElement('div', { class: 'event-name' }, [event.name]),
                            App.createElement('div', { class: 'event-payload' }, [formatPayload(event.payload)])
                        ]),
                        App.createElement('span', { class: 'event-time' }, [formatTime(event.ts)])
                    ]);
                    row.style.cursor = 'pointer';
                    // Tapping a row opens the full event detail screen.
                    row.addEventListener('click', () => { App.nav.event = event; App.goToPage('eventDetail'); });
                    listCard.appendChild(row);
                });
            }

            clearButton.addEventListener('click', () => { App.eventLog.clear(); renderList(); });

            // ── Listeners (removeEventListenersForEvent / removeAllEventListeners) ──
            let eventName = '';
            const eventNameField = App.field({ label: 'Event name', placeholder: 'e.g. CHAT_VIEW_OPENED', autocapitalize: 'characters', onInput: (value: string) => { eventName = value.trim(); } });
            const removeOneRow = App.listRow({ title: 'Remove listeners for event', subtitle: 'removeEventListenersForEvent', chevron: true, onClick: () => {
                if (!requirePlugin()) { return; }
                if (!eventName) { App.toast('Enter an event name first', 'warning'); return; }
                // Stop every app listener of this event, including the event log, from receiving it.
                ZohoSalesIQ.removeEventListenersForEvent(eventName);
                App.toast(eventName + ' listeners removed', 'success');
            }});
            const removeAllRow = App.listRow({ title: 'Remove all listeners', subtitle: 'removeAllEventListeners', chevron: true, onClick: () => {
                if (!requirePlugin()) { return; }
                // Remove every app listener. The event log stops until the listeners are attached again.
                ZohoSalesIQ.removeAllEventListeners();
                App.toast('All listeners removed', 'success');
            }});
            const reattachRow = App.listRow({ title: 'Attach listeners again', subtitle: 'addEventListener', chevron: true, onClick: () => {
                if (!requirePlugin()) { return; }
                // Start from no listeners, so that no event gets a second one.
                ZohoSalesIQ.removeAllEventListeners();
                App.attachChatListeners();
                if (App.attachPushListeners) { App.attachPushListeners(); }
                App.toast('Listeners attached', 'success');
            }});
            const listenersSection = App.section('Listeners',
                [App.card([eventNameField, removeOneRow, removeAllRow, reattachRow])],
                'Removing listeners also stops this log, until you attach them again.');

            App.screen(root, {
                title: 'Events',
                subtitle: 'Real-time SDK event stream'
            }, [header, listCard, listenersSection]);

            renderList();
            App.eventLog.markRead();

            // Live-update while this screen is mounted.
            const unsubscribe = App.eventLog.subscribe(() => {
                if (!document.body.contains(listCard)) { unsubscribe(); return; }
                renderList();
                App.eventLog.markRead();
            });
        }
    });

    function requirePlugin() {
        if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return false; }
        return true;
    }
})(window.MQA);
