"use strict"; // No I18N
// Shared types, enums and helpers for the Cordova Zoho SalesIQ Mobilisten plugin family.
// Mirrors @react-native-zohosalesiq/mobilisten-core.
//
// This is the TypeScript SOURCE. It compiles (npm run build) to the shipped, Cordova-loadable
// www/ZohoSalesIQCore.js plus www/ZohoSalesIQCore.d.ts (the types consumers get).
Object.defineProperty(exports, "__esModule", { value: true }); // No I18N
exports.SalesIQCallsHelper = exports.MessageStatus = exports.UserType = exports.MediaStatus = exports.CallStatus = exports.ChatStatus = exports.SalesIQCallViewMode = exports.CommunicationMode = void 0;
exports.parseConversation = parseConversation;
exports.parseConversationList = parseConversationList;
exports.SalesIQConversationAttributes = SalesIQConversationAttributes;
exports.SalesIQDepartment = SalesIQDepartment;
exports.chatDepartments = chatDepartments;
exports.callDepartments = callDepartments;
exports.getBase64EncodedImage = getBase64EncodedImage;
exports.addEventListener = addEventListener;
exports.removeEventListenersForEvent = removeEventListenersForEvent;
exports.removeAllEventListeners = removeAllEventListeners;
exports.sendEventToJs = sendEventToJs;
/** The communication modes a department / conversation can support. */
exports.CommunicationMode = {
    /** Only text chat is supported. */
    CHAT: "CHAT", // No I18N
    /** Only calls are supported. */
    CALL: "CALL", // No I18N
    /** Both chat and calls are supported. */
    CHAT_AND_CALL: "CHAT_AND_CALL" // No I18N
};
/**
 * How an ongoing call is shown on Android when the visitor leaves the call screen. Pass it as
 * `androidCallViewMode` to `ZohoSalesIQ.initialize()`. The values match the React Native core.
 */
exports.SalesIQCallViewMode = {
    /** Show the ongoing call as a banner. */
    BANNER: "BANNER", // No I18N
    /** Show the ongoing call as a floating view. */
    FLOATING: "FLOATING" // No I18N
};
/** The status of a {@link SalesIQChatConversation}. */
exports.ChatStatus = {
    /** The chat is waiting in the queue for an operator. */
    WAITING: "WAITING", // No I18N
    /** An operator is attending the chat. */
    CONNECTED: "CONNECTED", // No I18N
    /** No operator answered, so the chat was missed. */
    MISSED: "MISSED", // No I18N
    /** The chat has ended. */
    CLOSED: "CLOSED", // No I18N
    /** A trigger started the chat. */
    TRIGGERED: "TRIGGERED", // No I18N
    /** The chat is proactive, which means that an operator started it. */
    PROACTIVE: "PROACTIVE" // No I18N
};
/** The status of a {@link SalesIQCallConversation}. */
exports.CallStatus = {
    /** The call is waiting to be answered. */
    WAITING: "WAITING", // No I18N
    /** The call is active. */
    CONNECTED: "CONNECTED", // No I18N
    /** The call was not answered. */
    MISSED: "MISSED", // No I18N
    /** The call has ended. */
    CLOSED: "CLOSED" // No I18N
};
/** The status of the media session of a conversation, which is a voice call. */
exports.MediaStatus = {
    /** The call ended normally. */
    ENDED: "ENDED", // No I18N
    /** The call was not answered. */
    MISSED: "MISSED", // No I18N
    /** The call was canceled before anyone answered it. */
    CANCELLED: "CANCELLED", // No I18N
    /** The call is active, and both sides are connected. */
    CONNECTED: "CONNECTED", // No I18N
    /** The other side is invited to join the call. */
    INVITED: "INVITED", // No I18N
    /** The call has started, but no one is invited yet and no one has answered. */
    INITIATED: "INITIATED", // No I18N
    /** The call invitation was accepted. */
    ACCEPTED: "ACCEPTED", // No I18N
    /** The call was rejected. iOS only: Android has no rejected status. */
    REJECTED: "REJECTED" // No I18N
};
/** Identifies who took an action on a media session or a conversation. */
exports.UserType = {
    /** The visitor in the conversation. */
    VISITOR: "VISITOR", // No I18N
    /** The operator who handles the conversation. */
    OPERATOR: "OPERATOR" // No I18N
};
/** The delivery status of a {@link SalesIQMessage}. */
exports.MessageStatus = {
    /** The SDK is sending the message to the server. */
    SENDING: "SENDING", // No I18N
    /** The SDK is uploading a file attachment. */
    UPLOADING: "UPLOADING", // No I18N
    /** The message reached the server. */
    SENT: "SENT", // No I18N
    /** The message could not be sent. */
    FAILED: "FAILED" // No I18N
};
/**
 * Returns a conversation object from the plugin's native code as a {@link SalesIQConversation}.
 * @param {Object} conversation The raw conversation object.
 * @returns The conversation, or null when the object has no ID or no known `type`.
 */
function parseConversation(conversation) {
    if (!conversation || typeof conversation !== "object") {
        return null;
    }
    const raw = conversation;
    if (!raw.id || (raw.type !== "chat" && raw.type !== "call")) {
        return null;
    }
    return conversation;
}
/**
 * Returns a conversation list from the plugin's native code as {@link SalesIQConversation} objects.
 * Entries that are not conversations are left out.
 * @param {Array} conversations The raw conversation list.
 * @returns The conversations, or an empty array when the input is not an array.
 */
function parseConversationList(conversations) {
    if (!Array.isArray(conversations)) {
        return [];
    }
    const list = [];
    for (let i = 0; i < conversations.length; i++) {
        const conversation = parseConversation(conversations[i]);
        if (conversation) {
            list.push(conversation);
        }
    }
    return list;
}
/**
 * Builds a {@link SalesIQConversationAttributes} object used when starting a conversation.
 * @param {Object} [opts] `{ name?, additionalInfo?, displayPicture?, departments? }`.
 */
function SalesIQConversationAttributes(opts) {
    opts = opts || {};
    return {
        name: opts.name || null,
        additionalInfo: opts.additionalInfo || null,
        displayPicture: opts.displayPicture || null,
        departments: opts.departments || null
    };
}
/**
 * Builds a {@link SalesIQDepartment} descriptor.
 * @param {string} id The department ID.
 * @param {string} name The department name.
 * @param {string} [communicationMode] One of {@link CommunicationMode} (defaults to CHAT).
 */
function SalesIQDepartment(id, name, communicationMode) {
    return {
        id: id || null,
        name: name || null,
        communicationMode: communicationMode || exports.CommunicationMode.CHAT
    };
}
/**
 * Filters a department list to those usable for **chat** — `communicationMode` is CHAT or CHAT_AND_CALL.
 * Null-safe (returns `[]`). Cross-platform counterpart of the Android SDK's
 * `List<SIQDepartment>.chatDepartments()` extension. Use it after `Conversation.getDepartments()`.
 * @param {Array} [departments] The departments to filter.
 */
function chatDepartments(departments) {
    if (!departments) {
        return [];
    }
    return departments.filter((department) => department.communicationMode === exports.CommunicationMode.CHAT ||
        department.communicationMode === exports.CommunicationMode.CHAT_AND_CALL);
}
/**
 * Filters a department list to those usable for **calls** — `communicationMode` is CALL or CHAT_AND_CALL.
 * Null-safe (returns `[]`). `CHAT_AND_CALL` departments intentionally appear in both {@link chatDepartments}
 * and this list.
 * @param {Array} [departments] The departments to filter.
 */
function callDepartments(departments) {
    if (!departments) {
        return [];
    }
    return departments.filter((department) => department.communicationMode === exports.CommunicationMode.CALL ||
        department.communicationMode === exports.CommunicationMode.CHAT_AND_CALL);
}
/** Holds the preferred call-status view mode. The plugin keeps it in JavaScript. */
let callStatusViewMode = exports.SalesIQCallViewMode.BANNER;
/**
 * Gets and sets how the call status appears, as a {@link SalesIQCallViewMode}. The plugin keeps this
 * setting in JavaScript.
 */
exports.SalesIQCallsHelper = {
    /** Sets the preferred call-status view mode. @param {string} mode One of {@link SalesIQCallViewMode}. */
    setCallStatusViewMode(mode) {
        callStatusViewMode = mode;
    },
    /** Gets the preferred call-status view mode. @returns One of {@link SalesIQCallViewMode}. */
    getCallStatusViewMode() {
        return callStatusViewMode;
    }
};
/**
 * Encodes an image reference into a base64 data URI. In the browser this fetches the URL and
 * reads it as a data URL; a value already in `data:` form is returned unchanged.
 * @param {string} imageRef A URL or `data:` URI referencing the image.
 * @returns A promise resolving to the data URI (or the input / null).
 */
function getBase64EncodedImage(imageRef) {
    return new Promise((resolve) => {
        if (!imageRef) {
            resolve(null);
            return;
        }
        if (typeof imageRef === "string" && imageRef.indexOf("data:") === 0) {
            resolve(imageRef);
            return;
        }
        if (typeof imageRef === "string") {
            try {
                fetch(imageRef)
                    .then((response) => response.blob())
                    .then((blob) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        resolve(reader.result);
                    };
                    reader.readAsDataURL(blob);
                })
                    .catch(() => {
                    resolve(imageRef);
                });
            }
            catch (e) {
                resolve(imageRef);
            }
            return;
        }
        resolve(null);
    });
}
let listeners = {};
/**
 * Registers a listener for a named event on the shared registry. The plugins do not send events to
 * this registry yet, so listen with `ZohoSalesIQ.addEventListener` or `ZohoSalesIQCalls.addListener`
 * instead.
 * @param {string} name The event name.
 * @param {Function} method Invoked with the (parsed) event body when the event fires.
 */
function addEventListener(name, method) {
    let list = listeners[name];
    if (!list) {
        list = [];
        listeners[name] = list;
    }
    list.push(method);
}
/**
 * Removes all listeners registered for a specific event on the shared registry.
 * @param {string} name The event name.
 */
function removeEventListenersForEvent(name) {
    if (listeners[name]) {
        delete listeners[name];
    }
}
/** Removes every listener registered on the shared registry. */
function removeAllEventListeners() {
    listeners = {};
}
function parseResult(input) {
    if (typeof input === "string") {
        try {
            const json = JSON.parse(input);
            return typeof json === "object" ? json : input; // No I18N
        }
        catch (e) {
            return input;
        }
    }
    return input;
}
/**
 * Internal API used by the mobilisten and mobilisten-calls native bridges to deliver
 * events back to JS subscribers on the shared registry.
 * @param {string} name The event name.
 * @param {*} body The event payload (JSON string or object).
 */
function sendEventToJs(name, body) {
    if (!name) {
        return;
    }
    const list = listeners[name];
    if (!list) {
        return;
    }
    const parsed = body ? parseResult(body) : body;
    for (let i = 0; i < list.length; i++) {
        list[i](parsed);
    }
}
