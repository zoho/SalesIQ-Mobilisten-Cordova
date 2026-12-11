/**
 * Namespace for the SalesIQ Help Center — presenting it, optionally pre-filled with a question.
 */
export declare const HelpCenter: {
    /**
     * Opens the help center, optionally pre-filled with a question.
     * @param {string} [question] A question to pre-fill in the help center search.
     * @returns {Promise<boolean>} Resolves with true when the help center is opened; rejects on native error.
     */
    ask(question?: string): Promise<boolean>;
};
