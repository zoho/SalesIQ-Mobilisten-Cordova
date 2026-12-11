import exec = require("cordova/exec"); // No I18N
import { serviceName } from "../core"; // No I18N
import type { SuccessCallback, ErrorCallback } from "../core";

/**
 * Logger namespace and log-level constants.
 */
/** A log level: {@link Logger.INFO}, {@link Logger.WARNING}, or {@link Logger.ERROR}. */
export type LogLevel = "INFO" | "WARNING" | "ERROR";

export const Logger = {
  /** Informational log level. */
  INFO: "INFO" as LogLevel, // No I18N
  /** Warning log level. */
  WARNING: "WARNING" as LogLevel, // No I18N
  /** Error log level. */
  ERROR: "ERROR" as LogLevel, // No I18N

  /**
   * Enables or disables SDK logging.
   * @param {boolean} value Whether logging is enabled.
   */
  setEnabled: function (value: boolean) {
    exec(null, null, serviceName, "setLoggerEnabled", [value]); // No I18N
  },
  /**
   * Checks whether SDK logging is enabled.
   * @param {Function} [success] Called with whether logging is enabled: true or false on iOS, and 1
   *   or 0 on Android.
   */
  isEnabled(success?: SuccessCallback): void {
    exec(success, null, serviceName, "isLoggerEnabled", []); // No I18N
  },
  /**
   * Sets the file URL logs are written to. iOS only.
   * @param {string} url The destination file URL.
   */
  setPathForiOS: function (url: string) {
    exec(null, null, serviceName, "setLoggerPathForiOS", [url]); // No I18N
  },
  /**
   * Clears the written log file. iOS only.
   */
  clearLogsForiOS: function () {
    exec(null, null, serviceName, "clearLogsForiOS", []); // No I18N
  },
  /**
   * Writes a log line at the given level. iOS only.
   * @param {string} log The log message.
   * @param {string} level One of Logger.INFO / Logger.WARNING / Logger.ERROR.
   * @param {Function} [success] Called when the log line is written.
   * @param {Function} [error] Called with a { code, message } object on failure: code -1022 when iOS
   *   cannot write the log line, and -1025 on Android, which has no log file.
   */
  writeLogForiOS(log: string, level: LogLevel, success?: SuccessCallback, error?: ErrorCallback): void {
    exec(success, error, serviceName, "writeLogForiOS", [log, level]); // No I18N
  }
};
