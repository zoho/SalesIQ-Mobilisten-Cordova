/**
 * Launcher constants and the {@link Launcher} namespace. Groups the numeric static/floating
 * modes, the launcher edge positions, the {@link Launcher.VisibilityMode} constant object, and the
 * launcher control methods.
 */
declare const LauncherVisibilityMode: {
    /** The launcher is always shown. */
    readonly ALWAYS: "LAUNCHER_VISIBILITY_MODE_ALWAYS";
    /** The launcher is never shown. */
    readonly NEVER: "LAUNCHER_VISIBILITY_MODE_NEVER";
    /** The launcher is shown only while the visitor has an active chat. */
    readonly WHEN_ACTIVE_CHAT: "LAUNCHER_VISIBILITY_MODE_WHEN_ACTIVE_CHAT";
};
/** One of {@link Launcher.VisibilityMode}. */
export type LauncherVisibilityMode = (typeof LauncherVisibilityMode)[keyof typeof LauncherVisibilityMode];
export declare const Launcher: {
    /** Static launcher mode — the launcher is docked to a fixed position. */
    STATIC_MODE: number;
    /** Floating launcher mode — the launcher can be dragged around the screen. */
    FLOATING_MODE: number;
    /** Docks the launcher to the left edge of the screen. */
    HORIZONTAL_LEFT: string;
    /** Docks the launcher to the right edge of the screen. */
    HORIZONTAL_RIGHT: string;
    /** Docks the launcher to the top of the screen. */
    VERTICAL_TOP: string;
    /** Docks the launcher to the bottom of the screen. */
    VERTICAL_BOTTOM: string;
    /**
     * When the launcher is shown. Passed to {@link Launcher.show} and
     * {@link Launcher.setVisibilityModeToCustomLauncher}.
     * @enum {string}
     */
    VisibilityMode: {
        /** The launcher is always shown. */
        readonly ALWAYS: "LAUNCHER_VISIBILITY_MODE_ALWAYS";
        /** The launcher is never shown. */
        readonly NEVER: "LAUNCHER_VISIBILITY_MODE_NEVER";
        /** The launcher is shown only while the visitor has an active chat. */
        readonly WHEN_ACTIVE_CHAT: "LAUNCHER_VISIBILITY_MODE_WHEN_ACTIVE_CHAT";
    };
    /**
     * Sets when the default SDK launcher is shown.
     * @param {string} visibilityMode One of {@link Launcher.VisibilityMode}.
     */
    show: (visibilityMode: LauncherVisibilityMode) => void;
    /**
     * Sets when a custom (host-app-owned) launcher should be shown; the SDK emits
     * {@link EVENT.HANDLE_CUSTOM_LAUNCHER_VISIBILITY} so the app can toggle its own view.
     * @param {string} visibilityMode One of {@link Launcher.VisibilityMode}.
     */
    setVisibilityModeToCustomLauncher: (visibilityMode: LauncherVisibilityMode) => void;
    /**
     * Enables or disables drag-to-dismiss for the floating launcher.
     * @param {boolean} enable Whether drag-to-dismiss is allowed.
     */
    enableDragToDismiss: (enable: boolean) => void;
    /**
     * Sets the minimum long-press duration (in milliseconds) before the launcher can be dragged.
     * @param {number} duration Minimum press duration in milliseconds.
     */
    setMinimumPressDuration: (duration: number) => void;
    /**
     * Controls whether the operator's photo is shown on the launcher during an active chat.
     * @param {boolean} show `true` to show the operator image on the launcher, `false` to hide it.
     */
    showOperatorImage: (show: boolean) => void;
    /**
     * Refreshes the launcher position/visibility (also invoked automatically on
     * orientation change).
     */
    refresh: () => void;
};
export {};
