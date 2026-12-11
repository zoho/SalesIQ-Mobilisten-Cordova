/**
 * Screen 03 — Launcher. Visibility mode, drag-to-dismiss, operator image, position.
 * Uses ZohoSalesIQ.Launcher.* (current API — no deprecated showLauncher(bool)).
 */
(function (App) {
    'use strict';

    // Human-friendly explanation shown under each visibility choice.
    const VISIBILITY_COPY = {
        always: 'Shown at all times, even without an active conversation.',
        activeChat: 'Only shown while the visitor has an active conversation.',
        never: 'The launcher never appears; present the SDK from your own UI.'
    };

    // Map our simple key ('always'/'activeChat'/'never') to the SDK's VisibilityMode
    // constant. Falls back to the plain key when the SDK isn't loaded (browser preview).
    type LauncherVisibilityMode = (typeof ZohoSalesIQ.Launcher.VisibilityMode)[keyof typeof ZohoSalesIQ.Launcher.VisibilityMode];
    function visibilityMode(key: string): LauncherVisibilityMode {
        const fallback = key === 'always' ? 'LAUNCHER_VISIBILITY_MODE_ALWAYS' : key === 'never' ? 'LAUNCHER_VISIBILITY_MODE_NEVER' : 'LAUNCHER_VISIBILITY_MODE_WHEN_ACTIVE_CHAT';
        const visibilityModes = window.ZohoSalesIQ && ZohoSalesIQ.Launcher && ZohoSalesIQ.Launcher.VisibilityMode;
        if (!visibilityModes) { return fallback; }
        return key === 'always' ? visibilityModes.ALWAYS : key === 'never' ? visibilityModes.NEVER : visibilityModes.WHEN_ACTIVE_CHAT;
    }

    App.registerPage('launcher', {
        title: 'Launcher',
        render(root: HTMLElement) {
            const state = { visibility: 'always', dragToDismiss: true, operatorImage: true, customLauncher: false, horizontal: 'Right', vertical: 'Bottom', minPress: 250 };

            const copyText = App.createElement('div', { class: 'section-footer' }, [VISIBILITY_COPY[state.visibility]]);
            const visibilityControl = App.segmentedControl({
                segments: [
                    { value: 'always', label: 'Always' },
                    { value: 'activeChat', label: 'Active chat' },
                    { value: 'never', label: 'Never' }
                ],
                value: state.visibility,
                onChange: (selected: string) => { state.visibility = selected; copyText.textContent = VISIBILITY_COPY[selected]; }
            });
            const visibilitySection = App.section('Visibility mode', [visibilityControl, copyText]);

            const behaviorCard = App.card([
                App.switchRow({ title: 'Drag to dismiss', subtitle: 'Let users swipe the launcher away', value: state.dragToDismiss, onValueChange: (isOn: boolean) => { state.dragToDismiss = isOn; } }),
                App.switchRow({ title: 'Operator image', subtitle: 'Show agent photo in launcher', value: state.operatorImage, onValueChange: (isOn: boolean) => { state.operatorImage = isOn; } }),
                App.switchRow({ title: 'Custom launcher', subtitle: 'Use your own trigger view', value: state.customLauncher, onValueChange: (isOn: boolean) => { state.customLauncher = isOn; } }),
                (() => {
                    const row = App.listRow({ title: 'Min press duration', subtitle: 'Long-press threshold', value: state.minPress + ' ms', onClick: () => {
                        state.minPress = state.minPress >= 1000 ? 100 : state.minPress + 250;
                        row.querySelector('.list-row-value').textContent = state.minPress + ' ms';
                    }});
                    return row;
                })()
            ]);

            const horizontalRow = App.listRow({ title: 'Horizontal', value: state.horizontal, onClick: () => {
                state.horizontal = state.horizontal === 'Left' ? 'Right' : 'Left';
                horizontalRow.querySelector('.list-row-value').textContent = state.horizontal;
            }});
            const verticalRow = App.listRow({ title: 'Vertical', value: state.vertical, onClick: () => {
                state.vertical = state.vertical === 'Top' ? 'Bottom' : 'Top';
                verticalRow.querySelector('.list-row-value').textContent = state.vertical;
            }});
            const positionSection = App.section('Position', [App.card([horizontalRow, verticalRow])], 'Android only.');

            const applyButton = App.button({ title: 'Apply launcher settings', icon: 'launcher', variant: 'primary', onClick: () => {
                if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return; }
                const launcher = ZohoSalesIQ.Launcher;
                const mode = visibilityMode(state.visibility);
                // Show the launcher: as a custom trigger view, or the standard launcher.
                if (state.customLauncher) { launcher.setVisibilityModeToCustomLauncher(mode); }
                else { launcher.show(mode); }
                // Remember the choice, so the app can show the launcher again after the Zylker store hides it.
                App.launcherState = { mode: mode, isCustom: state.customLauncher };
                // Allow (or block) swiping the launcher away.
                launcher.enableDragToDismiss(state.dragToDismiss);
                // Set the long-press duration needed to start dragging the launcher.
                if (launcher.setMinimumPressDuration) { launcher.setMinimumPressDuration(state.minPress); }
                // Show or hide the operator's photo on the launcher.
                launcher.showOperatorImage(state.operatorImage);
                // Position the launcher on screen (Android only).
                ZohoSalesIQ.setLauncherPropertiesForAndroid({
                    horizontalDirection: state.horizontal === 'Left' ? launcher.HORIZONTAL_LEFT : launcher.HORIZONTAL_RIGHT,
                    verticalDirection: state.vertical === 'Top' ? launcher.VERTICAL_TOP : launcher.VERTICAL_BOTTOM
                });
                App.toast('Launcher settings applied', 'success');
                App.showResult(scaffold, {
                    visibility: state.visibility, custom: state.customLauncher,
                    dragToDismiss: state.dragToDismiss, operatorImage: state.operatorImage,
                    minPressDuration: state.minPress,
                    position: { horizontal: state.horizontal, vertical: state.vertical }
                });
            }});

            const refreshButton = App.button({ title: 'Refresh launcher', variant: 'secondary', onClick: () => {
                if (!window.ZohoSalesIQ) { App.toast('SDK plugin unavailable', 'danger'); return; }
                // Draw the launcher again with its current position and visibility. The plugin also does
                // this by itself when the screen orientation changes.
                ZohoSalesIQ.Launcher.refresh();
                App.toast('Launcher refreshed', 'success');
            }});

            const scaffold = App.screen(root, {
                title: 'Launcher',
                subtitle: 'How and where the launcher appears'
            }, [visibilitySection, App.section('Behavior', [behaviorCard]), positionSection, applyButton, refreshButton]);
        }
    });
})(window.MQA);
