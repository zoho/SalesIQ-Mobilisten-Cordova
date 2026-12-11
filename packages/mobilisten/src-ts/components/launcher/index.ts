import exec = require("cordova/exec"); // No I18N
import { serviceName } from "../core"; // No I18N

/**
 * Launcher constants and the {@link Launcher} namespace. Groups the numeric static/floating
 * modes, the launcher edge positions, the {@link Launcher.VisibilityMode} constant object, and the
 * launcher control methods.
 */
const LauncherVisibilityMode = {
  /** The launcher is always shown. */
  ALWAYS: "LAUNCHER_VISIBILITY_MODE_ALWAYS", // No I18N
  /** The launcher is never shown. */
  NEVER: "LAUNCHER_VISIBILITY_MODE_NEVER", // No I18N
  /** The launcher is shown only while the visitor has an active chat. */
  WHEN_ACTIVE_CHAT: "LAUNCHER_VISIBILITY_MODE_WHEN_ACTIVE_CHAT" // No I18N
} as const;
/** One of {@link Launcher.VisibilityMode}. */
export type LauncherVisibilityMode =
  (typeof LauncherVisibilityMode)[keyof typeof LauncherVisibilityMode];

export const Launcher = {
  /** Static launcher mode — the launcher is docked to a fixed position. */
  STATIC_MODE: 1,
  /** Floating launcher mode — the launcher can be dragged around the screen. */
  FLOATING_MODE: 2,
  /** Docks the launcher to the left edge of the screen. */
  HORIZONTAL_LEFT: "LAUNCHER_HORIZONTAL_LEFT", // No I18N
  /** Docks the launcher to the right edge of the screen. */
  HORIZONTAL_RIGHT: "LAUNCHER_HORIZONTAL_RIGHT", // No I18N
  /** Docks the launcher to the top of the screen. */
  VERTICAL_TOP: "LAUNCHER_VERTICAL_TOP", // No I18N
  /** Docks the launcher to the bottom of the screen. */
  VERTICAL_BOTTOM: "LAUNCHER_VERTICAL_BOTTOM", // No I18N

  /**
   * When the launcher is shown. Passed to {@link Launcher.show} and
   * {@link Launcher.setVisibilityModeToCustomLauncher}.
   * @enum {string}
   */
  VisibilityMode: LauncherVisibilityMode,

  /**
   * Sets when the default SDK launcher is shown.
   * @param {string} visibilityMode One of {@link Launcher.VisibilityMode}.
   */
  show: function (visibilityMode: LauncherVisibilityMode) {
    exec(null, null, serviceName, "setLauncherVisibilityMode", // No I18N
      [visibilityMode]);
  },
  /**
   * Sets when a custom (host-app-owned) launcher should be shown; the SDK emits
   * {@link EVENT.HANDLE_CUSTOM_LAUNCHER_VISIBILITY} so the app can toggle its own view.
   * @param {string} visibilityMode One of {@link Launcher.VisibilityMode}.
   */
  setVisibilityModeToCustomLauncher: function (visibilityMode: LauncherVisibilityMode) {
    exec(null, null, serviceName, "setVisibilityModeToCustomLauncher", // No I18N
      [visibilityMode]);
  },
  /**
   * Enables or disables drag-to-dismiss for the floating launcher.
   * @param {boolean} enable Whether drag-to-dismiss is allowed.
   */
  enableDragToDismiss: function (enable: boolean) {
    exec(null, null, serviceName, "enableLauncherDragToDismiss", [enable]); // No I18N
  },
  /**
   * Sets the minimum long-press duration (in milliseconds) before the launcher can be dragged.
   * @param {number} duration Minimum press duration in milliseconds.
   */
  setMinimumPressDuration: function (duration: number) {
    exec(null, null, serviceName, "setLauncherMinimumPressDuration", // No I18N
      [duration]);
  },
  /**
   * Controls whether the operator's photo is shown on the launcher during an active chat.
   * @param {boolean} show `true` to show the operator image on the launcher, `false` to hide it.
   */
  showOperatorImage: function (show: boolean) {
    exec(null, null, serviceName, "showOperatorImageInLauncher", [show]); // No I18N
  },
  /**
   * Refreshes the launcher position/visibility (also invoked automatically on
   * orientation change).
   */
  refresh: function () {
    exec(null, null, serviceName, "refreshLauncher", []); // No I18N
  }
};
