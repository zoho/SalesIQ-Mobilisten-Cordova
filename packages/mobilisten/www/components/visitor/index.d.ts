import type { SuccessCallback, ErrorCallback } from "../core";
/**
 * @deprecated Use `ZohoSalesIQ.Visitor.updateProfile({ name })` instead. Kept as a flat alias.
 * @param {string} name The visitor name.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function setVisitorName(name: string, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * @deprecated Use `ZohoSalesIQ.Visitor.updateProfile({ emailID })` instead. Kept as a flat alias.
 * @param {string} email The visitor email.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function setVisitorEmail(email: string, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * @deprecated Use `ZohoSalesIQ.Visitor.updateProfile({ phone })` instead. Kept as a flat alias.
 * @param {string} contact The visitor contact number.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function setVisitorContactNumber(contact: string, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * @deprecated Use `ZohoSalesIQ.Visitor.updateProfile({ location })` instead. Kept as a flat alias.
 * @param {Object} location Location fields: {latitude?, longitude?, city?, state?, country?, countryCode?, zipCode?}.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function setVisitorLocation(location: any, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * @deprecated Use `ZohoSalesIQ.Visitor.updateProfile({ customInfo: { [key]: value } })` instead. Kept as a flat alias.
 * @param {string} key The custom info key.
 * @param {string} value The custom info value.
 * @param {Function} [success] Kept from 8.x for compatibility. The SDK sends no result for this
 *   call, so it is not called.
 * @param {Function} [error] Kept from 8.x for compatibility. Called with a { code, message } object
 *   if the plugin cannot run the call.
 */
export declare function setVisitorAddInfo(key: string, value: string, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Registers a visitor with a unique ID.
 * @param {string} visitorUID The unique visitor ID.
 * @param {Function} [success] Invoked on success.
 * @param {Function} [error] Invoked with a { code, message } object on failure.
 */
export declare function registerVisitor(visitorUID: string, success?: SuccessCallback, error?: ErrorCallback): void;
/**
 * Unregisters the current visitor.
 * @param {Function} [success] Invoked on success.
 * @param {Function} [error] Invoked with a { code, message } object on failure.
 */
export declare function unregisterVisitor(success?: SuccessCallback, error?: ErrorCallback): void;
/** The salutation of a visitor, for {@link VisitorProfile}. */
export type VisitorSalutation = "mr" | "ms" | "mrs" | "dr" | "prof";
/** The visitor details that {@link Visitor.updateProfile} sends to SalesIQ. Every field is optional. */
export interface VisitorProfile {
    /** The salutation of the visitor. */
    salutation?: VisitorSalutation;
    /** The first name of the visitor. */
    firstName?: string;
    /** The last name of the visitor. */
    lastName?: string;
    /** The email address of the visitor. */
    emailID?: string;
    /** The ID of the visitor in your app. */
    userID?: string;
    /** The phone number of the visitor. */
    phone?: {
        code?: string;
        number?: string;
    };
    /** Your own key and value pairs about the visitor. */
    customInfo?: {
        [key: string]: string;
    };
    /** The location of the visitor. */
    location?: {
        countryCode?: string;
        latitude?: number;
        longitude?: number;
        city?: string;
        zipCode?: string;
        state?: string;
        country?: string;
    };
}
/**
 * Namespace for managing the current visitor — updating their profile and performing custom actions.
 */
export declare const Visitor: {
    /**
     * Updates the visitor's profile.
     * @param {Object} profile Profile fields: {salutation?, firstName?, lastName?, emailID?,
     *        userID?, phone?: {code, number}, customInfo?: {[key]: string},
     *        location?: {countryCode, latitude, longitude, city, zipCode, state, country}}.
     */
    updateProfile(profile: VisitorProfile): void;
    /**
     * Performs a custom action for the visitor.
     * @param {string} actionName The custom action name.
     */
    performCustomAction(actionName: string): void;
};
