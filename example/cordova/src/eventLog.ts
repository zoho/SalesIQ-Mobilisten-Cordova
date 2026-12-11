/**
 * eventLog.ts — a shared, in-memory log of everything the SalesIQ SDK reports.
 *
 * It subscribes to every chat event (ZohoSalesIQ.addEventListener over the whole
 * ZohoSalesIQ.EVENT list) and every call event (ZohoSalesIQCalls.addListener), and
 * keeps them in a list that the "Events" screen displays. It also tracks how many
 * events you haven't looked at yet, shown as a badge on the Home screen's Events console row.
 */
(function (global) {
    'use strict';

    const App = global.MQA = global.MQA || {};

    let entries: any[] = [];                             // newest first
    let unseenCount = 0;                                 // events not yet viewed on the Events screen
    let listeners: Array<(entry: any) => void> = [];     // functions notified whenever the log changes
    const MAX_ENTRIES = 200;                             // cap the log so memory stays bounded

    // Group events by source so the Events screen can colour-code them.
    function sourceStripe(source: string): string {
        if (source === 'chat') { return 'chat'; }
        if (source === 'calls') { return 'calls'; }
        return 'system';
    }

    // Update the little number badge on the Home screen's Events console row.
    function updateBadge(): void {
        const badge = document.getElementById('events-badge');
        if (!badge) { return; }
        if (unseenCount > 0) {
            badge.textContent = unseenCount > 99 ? '99+' : String(unseenCount);
            badge.classList.add('visible');
        } else {
            badge.classList.remove('visible');
        }
    }

    App.eventLog = {
        // Add one event to the log.
        push: (source: string, name: string, payload?: any): void => {
            const entry = {
                ts: Date.now(),
                source: source,
                stripe: sourceStripe(source),
                name: name,
                payload: payload
            };
            entries.unshift(entry);
            if (entries.length > MAX_ENTRIES) { entries.length = MAX_ENTRIES; }
            unseenCount++;
            updateBadge();
            listeners.forEach((listener) => { try { listener(entry); } catch (e) { /* A failing listener must not stop the others. */ } });
        },
        all: () => entries.slice(),
        // The most recent entry, optionally filtered by source (e.g. 'notification').
        latest: (source?: string) => {
            for (let i = 0; i < entries.length; i++) {
                if (!source || entries[i].source === source) { return entries[i]; }
            }
            return null;
        },
        clear: (): void => {
            entries = [];
            unseenCount = 0;
            updateBadge();
            listeners.forEach((listener) => { try { listener(null); } catch (e) { /* A failing listener must not stop the others. */ } });
        },
        markRead: (): void => { unseenCount = 0; updateBadge(); },
        unseenCount: (): number => unseenCount,
        refreshBadge: updateBadge,
        // Subscribe to log changes; returns a function that unsubscribes.
        subscribe: (listener: (entry: any) => void) => {
            listeners.push(listener);
            return function unsubscribe() {
                listeners = listeners.filter((registered) => registered !== listener);
            };
        }
    };

    // Listen to every chat / knowledge-base / notification event from the SDK.
    App.attachChatListeners = (): void => {
        if (!global.ZohoSalesIQ || !ZohoSalesIQ.EVENT) { return; }
        // ZohoSalesIQ.EVENT lists every event name; subscribe to each one.
        Object.keys(ZohoSalesIQ.EVENT).forEach((eventKey) => {
            try {
                ZohoSalesIQ.addEventListener(ZohoSalesIQ.EVENT[eventKey], (body: any) => {
                    App.eventLog.push(sourceForChatEvent(eventKey), eventKey, body);
                });
            } catch (e) { /* this event may not exist on the installed SDK version */ }
        });
    };

    // Decide which "source" bucket a chat event belongs to.
    function sourceForChatEvent(eventKey: string): string {
        if (eventKey.indexOf('NOTIFICATION') === 0) { return 'notification'; }
        if (eventKey.indexOf('ARTICLE') === 0 || eventKey.indexOf('RESOURCE') === 0) { return 'knowledgeBase'; }
        return 'chat';
    }

    // Listen to the full call-state stream from the Calls plugin.
    App.attachCallListeners = (): void => {
        if (!global.ZohoSalesIQCalls || !ZohoSalesIQCalls.addListener) { return; }
        ZohoSalesIQCalls.addListener((callEvent: any) => {
            if (!callEvent) { return; }
            App.eventLog.push('calls', callEvent.event || 'CALL_EVENT', callEvent.body);
        });
    };

})(window);
