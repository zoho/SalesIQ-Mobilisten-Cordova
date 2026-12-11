/**
 * Icon vocabulary — one shared set across every framework (per DESIGN_SYSTEM.md).
 * 24x24 grid, 2px safe inset, 1.7 stroke, rendered with a proper viewport.
 * Each entry is the inner markup of an <svg viewBox="0 0 24 24">. Consumers wrap
 * it via App.icon(name) which returns a themed <svg> element.
 */
(function (global) {
    'use strict';

    const App = global.MQA = global.MQA || {};

    const PATHS = {
        // core vocabulary
        core: '<path d="M13 3.5 5 14h6l-1 6.5L18 10h-6z"/>',                                   // bolt
        launcher: '<circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2.3"/>',       // target
        visitor: '<circle cx="12" cy="8.4" r="3.2"/><path d="M5.5 19.5c0-3.4 2.9-5.5 6.5-5.5s6.5 2.1 6.5 5.5"/>',
        chat: '<path d="M5 6h14v9.5h-8.5L7 19v-3.5H5z"/>',
        calls: '<path d="M6.2 4.5h3l1.3 3.8-2 1.5a11.5 11.5 0 0 0 5.7 5.7l1.5-2 3.8 1.3v3a1.8 1.8 0 0 1-2 1.8A15.5 15.5 0 0 1 4.4 6.5a1.8 1.8 0 0 1 1.8-2z"/>',
        knowledgeBase: '<path d="M5.5 5h9.5a2 2 0 0 1 2 2v12H7.5a2 2 0 0 0-2 2z"/><path d="M17 19H7.5"/>',   // book
        article: '<path d="M5.5 5h9.5a2 2 0 0 1 2 2v12H7.5a2 2 0 0 0-2 2z"/><path d="M17 19H7.5"/>',
        homepage: '<rect x="4.5" y="4.5" width="6.4" height="6.4" rx="1.6"/><rect x="13.1" y="4.5" width="6.4" height="6.4" rx="1.6"/><rect x="4.5" y="13.1" width="6.4" height="6.4" rx="1.6"/><rect x="13.1" y="13.1" width="6.4" height="6.4" rx="1.6"/>',
        help: '<circle cx="12" cy="12" r="7.8"/><path d="M9.8 9.6a2.3 2.3 0 1 1 3.2 2.6c-.8.4-1 .9-1 1.8"/><circle cx="12" cy="16.6" r=".4" fill="currentColor" stroke="none"/>',
        notifications: '<path d="M7 9.5a5 5 0 0 1 10 0c0 4 1.8 4.8 1.8 4.8H5.2S7 13.5 7 9.5z"/><path d="M10.2 19.2a1.9 1.9 0 0 0 3.6 0"/>',
        // slashed "notifications-off" bell — reads as "notifications are off / needs attention".
        notificationsOff: '<path d="M8.6 5.6A5 5 0 0 1 17 9.5c0 2 .5 3.2 1 4M6.4 8.9C7 12.4 5.2 14.3 5.2 14.3H15M10.2 19.2a1.9 1.9 0 0 0 3.6 0"/><path d="M4.5 4.5l15 15"/>',
        events: '<path d="M4 12h3.5l2.2-6 4 12 2.2-6H20"/>',
        settings: '<circle cx="12" cy="12" r="2.8"/><path d="M12 4.5v2M12 17.5v2M5.5 8.2l1.7 1M16.8 14.8l1.7 1M5.5 15.8l1.7-1M16.8 9.2l1.7-1"/>',
        logs: '<path d="M7 4.5h7l3.5 3.5v11.5H7z"/><path d="M14 4.5V8h3.5M9.5 12h5M9.5 15.5h5"/>',

        // affordances
        chevron: '<path d="M9.5 6.5 15 12l-5.5 5.5"/>',
        back: '<path d="M14.5 6.5 9 12l5.5 5.5"/>',
        check: '<path d="M5.5 12.5l4 4L18.5 7.5"/>',
        plus: '<path d="M12 5.5v13M5.5 12h13"/>',
        search: '<circle cx="11" cy="11" r="6.2"/><path d="M19 19l-3.4-3.4"/>',
        alert: '<path d="M12 4 2.7 20h18.6z"/><path d="M12 10v4.5"/><path d="M12 17.6v.01"/>',
        department: '<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
        cart: '<circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/><path d="M3 4h2l2.2 11.2a1 1 0 0 0 1 .8h8.4a1 1 0 0 0 1-.8L20 8H6"/>',
        store: '<path d="M4 9l1-4h14l1 4"/><path d="M5 9v10h14V9"/><path d="M4 9a2.4 2.4 0 0 0 4.7 0 2.4 2.4 0 0 0 4.7 0 2.4 2.4 0 0 0 4.7 0"/><path d="M9.5 19v-4.5h5V19"/>',
        package: '<path d="M12 3 4 7v10l8 4 8-4V7z"/><path d="M4 7l8 4 8-4"/><path d="M12 11v10"/>',
        headphones: '<path d="M5 14v-2a7 7 0 0 1 14 0v2"/><rect x="3.5" y="13.5" width="3.5" height="6.5" rx="1.5"/><rect x="17" y="13.5" width="3.5" height="6.5" rx="1.5"/>',
        watch: '<rect x="7.5" y="7.5" width="9" height="9" rx="2.5"/><path d="M9 7.5 9.5 4h5l.5 3.5"/><path d="M9 16.5 9.5 20h5l.5-3.5"/>',
        speaker: '<rect x="6" y="3" width="12" height="18" rx="2.5"/><circle cx="12" cy="14" r="3.2"/><circle cx="12" cy="7" r="1"/>',
        camera: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/>',
        globe: '<circle cx="12" cy="12" r="7.8"/><path d="M4.2 12h15.6"/><path d="M12 4.2c2.6 2.6 2.6 13 0 15.6M12 4.2c-2.6 2.6-2.6 13 0 15.6"/>',
        key: '<circle cx="8.5" cy="15.5" r="3"/><path d="M10.6 13.4 19 5M15.8 8.2l2 2M13 11l2 2"/>',
        close: '<path d="M7 7l10 10M17 7 7 17"/>',

        // v3 additions
        nav: '<path d="M4.5 6.5h15M4.5 12h15M4.5 17.5h9"/>',
        shield: '<path d="M12 3.5l6.5 2.5v5c0 4.2-2.8 7.3-6.5 8.5C8.3 18.3 5.5 15.2 5.5 11V6z"/><path d="M9.3 12l1.9 1.9 3.5-3.7"/>',
        gear: '<circle cx="12" cy="12" r="2.8"/><path d="M12 4.5v2M12 17.5v2M5.5 8.2l1.7 1M16.8 14.8l1.7 1M5.5 15.8l1.7-1M16.8 9.2l1.7-1"/>',
        sun: '<circle cx="12" cy="12" r="3.6"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M5.9 5.9l1.4 1.4M16.7 16.7l1.4 1.4M18.1 5.9l-1.4 1.4M7.3 16.7l-1.4 1.4"/>',
        doc: '<path d="M7 4.5h7l3.5 3.5v11.5H7z"/><path d="M14 4.5V8h3.5M9.5 12h5M9.5 15.5h5"/>',
        clock: '<circle cx="12" cy="12" r="7.8"/><path d="M12 8v4.3l2.8 1.7"/>',
        link: '<path d="M10 14a3.5 3.5 0 0 0 5 0l2.5-2.5a3.5 3.5 0 0 0-5-5L11 8"/><path d="M14 10a3.5 3.5 0 0 0-5 0L6.5 12.5a3.5 3.5 0 0 0 5 5L13 16"/>',
        history: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3M4.5 5v3.2h3.2M12 8v4.3l2.6 1.6"/>',
        refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M17.5 3.5v3.5h-3.5"/>',
        phone: '<path d="M6.2 4.5h3l1.3 3.8-2 1.5a11.5 11.5 0 0 0 5.7 5.7l1.5-2 3.8 1.3v3a1.8 1.8 0 0 1-2 1.8A15.5 15.5 0 0 1 4.4 6.5a1.8 1.8 0 0 1 1.8-2z"/>',
        user: '<circle cx="12" cy="8.4" r="3.2"/><path d="M5.5 19.5c0-3.4 2.9-5.5 6.5-5.5s6.5 2.1 6.5 5.5"/>',
        bolt: '<path d="M13 3.5 5 14h6l-1 6.5L18 10h-6z"/>'
    };

    /**
     * Returns a themed <svg> element for the named icon. `stroke` inherits via
     * currentColor unless the caller's CSS sets `stroke` explicitly (list-row-icon does).
     */
    App.icon = (name: string, options?: any): SVGSVGElement => {
        options = options || {};
        const svg = document.createElementNS('http' + '://www.w3.org/2000/svg', 'svg'); // No I18N
        svg.setAttribute('viewBox', '0 0 24 24');
        svg.setAttribute('fill', 'none');
        svg.setAttribute('stroke-width', '1.7');
        svg.setAttribute('stroke-linecap', 'round');
        svg.setAttribute('stroke-linejoin', 'round');
        svg.setAttribute('aria-hidden', 'true');
        svg.innerHTML = (PATHS as any)[name] || PATHS.core;
        if (options.class) { svg.setAttribute('class', options.class); }
        return svg as SVGSVGElement;
    };

    App.hasIcon = (name: string): boolean => !!(PATHS as any)[name];

})(window);
