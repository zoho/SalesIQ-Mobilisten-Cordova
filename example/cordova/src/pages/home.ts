/**
 * Screen 01 — Home. Dashboard for every module; the hero reflects automatic SDK init.
 */
(function (App) {
    'use strict';

    // Choose the hero banner's dot colour + text based on how SDK startup went.
    function heroCopy() {
        switch (App.initStatus) {
            case 'initialized':
                return { dot: 'ok', title: 'SDK initialized at launch', body: 'Brand online · chat & calls available' };
            case 'keysRequired':
                return { dot: 'warn', title: 'Keys required', body: 'Add your app key and access key in Settings to initialize' };
            case 'failed':
                return { dot: 'err', title: 'Initialization failed', body: (App.initError && App.initError.message) ? App.initError.message : 'Check Settings for details' };
            default:
                return { dot: 'warn', title: 'Initializing…', body: 'The SDK starts automatically at launch' };
        }
    }

    App.registerPage('home', {
        title: 'Home',
        render(root: HTMLElement) {
            const copy = heroCopy();

            const heroDot = App.createElement('span', { class: 'hero-dot ' + copy.dot });
            const heroTitle = App.createElement('span', { class: 'hero-title' }, [copy.title]);
            const heroBody = App.createElement('div', { class: 'hero-body' }, [copy.body]);
            const heroElement = App.createElement('div', { class: 'hero' }, [
                App.createElement('div', { class: 'hero-line' }, [heroDot, heroTitle]),
                heroBody
            ]);

            // SDK init runs asynchronously at launch, so the hero must react to status
            // changes (initializing -> initialized / failed) instead of showing a stale
            // snapshot. Subscribe to init-status updates and repaint the hero in place.
            // There is no per-page teardown hook, so the listener self-unsubscribes once
            // the hero node has been detached (i.e. the user navigated to another screen).
            if (typeof App.onInitStatus === 'function') {
                const unsubscribe = App.onInitStatus(function () {
                    if (!document.contains(heroElement)) { unsubscribe(); return; }
                    const next = heroCopy();
                    heroDot.className = 'hero-dot ' + next.dot;
                    heroTitle.textContent = next.title;
                    heroBody.textContent = next.body;
                });
            }

            // Each list row navigates to another screen when tapped.
            const demoSection = App.section('Demo app', [App.card([
                App.listRow({ title: 'Zylker store', subtitle: 'A shopping app with SalesIQ built in', icon: 'store', tint: 'primary', chevron: true, onClick: () => { App.goToPage('store'); } })
            ])]);

            const engageSection = App.section('Engage', [App.card([
                App.listRow({ title: 'Chat', subtitle: 'Start & manage conversations', icon: 'chat', tint: 'primary', chevron: true, onClick: () => { App.goToPage('chat'); } }),
                App.listRow({ title: 'Calls', subtitle: 'Voice calls & history', icon: 'calls', tint: 'secondary', chevron: true, onClick: () => { App.goToPage('calls'); } }),
                App.listRow({ title: 'Launcher', subtitle: 'Visibility & position', icon: 'launcher', tint: 'accent', chevron: true, onClick: () => { App.goToPage('launcher'); } })
            ])]);

            const audienceSection = App.section('Audience & content', [App.card([
                App.listRow({ title: 'Visitor', icon: 'visitor', tint: 'secondary', chevron: true, onClick: () => { App.goToPage('visitor'); } }),
                App.listRow({ title: 'Knowledge base', icon: 'knowledgeBase', tint: 'accent', chevron: true, onClick: () => { App.goToPage('knowledgeBase'); } }),
                App.listRow({ title: 'Homepage & help center', icon: 'homepage', tint: 'primary', chevron: true, onClick: () => { App.goToPage('homepage'); } })
            ])]);

            const systemSection = App.section('System', [App.card([
                App.listRow({ title: 'Core & configuration', icon: 'core', tint: 'primary', chevron: true, onClick: () => { App.goToPage('core'); } }),
                App.listRow({ title: 'Notifications', icon: 'notifications', tint: 'accent', chevron: true, onClick: () => { App.goToPage('notifications'); } }),
                // The badge counts the SDK events that you have not seen yet on the Events console.
                App.listRow({ title: 'Events console', icon: 'events', tint: 'secondary', chevron: true, trailing: App.createElement('span', { class: 'row-badge', id: 'events-badge' }, ['0']), onClick: () => { App.goToPage('events'); } })
            ])]);

            App.screen(root, {
                title: 'Mobilisten',
                subtitle: 'SalesIQ SDK showcase',
                showBack: false,
                headerAction: { icon: 'settings', label: 'Settings', onClick: () => { App.goToPage('settings'); } }
            }, [heroElement, demoSection, engageSection, audienceSection, systemSection]);

            // The badge lives on the Events console row; refresh it now that it exists.
            if (App.eventLog) { App.eventLog.refreshBadge(); }
        }
    });
})(window.MQA);
