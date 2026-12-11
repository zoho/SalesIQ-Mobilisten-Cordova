import type { SuccessCallback, ErrorCallback } from "../core";
/**
 * Logger namespace and log-level constants.
 */
/** A log level: {@link Logger.INFO}, {@link Logger.WARNING}, or {@link Logger.ERROR}. */
export type LogLevel = "INFO" | "WARNING" | "ERROR";
export declare const Logger: {
    /** Informational log level. */
    INFO: LogLevel;
    /** Warning log level. */
    WARNING: LogLevel;
    /** Error log level. */
    ERROR: LogLevel;
    /**
     * Enables or disables SDK logging.
     * @param {boolean} value Whether logging is enabled.
     */
    setEnabled: (value: boolean) => void;
    /**
     * Checks whether SDK logging is enabled.
     * @param {Function} [success] Called with whether logging is enabled: true or false on iOS, and 1
     *   or 0 on Android.
     */
    isEnabled(success?: SuccessCallback): void;
    /**
     * Sets the file URL logs are written to. iOS only.
     * @param {string} url The destination file URL.
     */
    setPathForiOS: (url: string) => void;
    /**
     * Clears the written log file. iOS only.
     */
    clearLogsForiOS: () => void;
    /**
     * Writes a log line at the given level. iOS only.
     * @param {string} log The log message.
     * @param {string} level One of Logger.INFO / Logger.WARNING / Logger.ERROR.
     * @param {Function} [success] Called when the log line is written.
     * @param {Function} [error] Called with a { code, message } object on failure: code -1022 when iOS
     *   cannot write the log line, and -1025 on Android, which has no log file.
     */
    writeLogForiOS(log: string, level: LogLevel, success?: SuccessCallback, error?: ErrorCallback): void;
};
