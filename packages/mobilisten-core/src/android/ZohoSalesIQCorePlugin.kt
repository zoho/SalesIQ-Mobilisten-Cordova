package com.zohosalesiq.mobilisten.core

import android.util.Log
import com.google.gson.Gson
import com.zoho.livechat.android.modules.conversations.models.SalesIQConversation
import org.apache.cordova.CallbackContext
import org.apache.cordova.CordovaPlugin
import org.json.JSONArray
import org.json.JSONObject

/**
 * Cordova service for the @zoho-corp/cordova-salesiq-mobilisten-core plugin.
 *
 * The Core package is primarily a JS-only contract (shared types, helpers and
 * the cross-module listener registry) plus the `mobilisten-core` native AAR
 * dependency declared through `zohosalesiq-core.gradle`.
 *
 * The actual Cordova action APIs are exposed by the dependent plugins
 * (`@zoho-corp/cordova-salesiq-mobilisten` and `@zoho-corp/cordova-salesiq-mobilisten-calls`).
 * This service exists so the Cordova plugin discovery system picks up Core as
 * a runtime artefact and can route the optional `ping` no-op used by sample
 * apps to verify Core is installed. It also hosts serializers shared by the
 * dependent plugins (see [conversationToJson]).
 */
class ZohoSalesIQCorePlugin : CordovaPlugin() {

    override fun execute(action: String, args: JSONArray, callbackContext: CallbackContext): Boolean {
        return when (action) {
            "ping" -> {
                callbackContext.success("@zoho-corp/cordova-salesiq-mobilisten-core")
                true
            }
            else -> false
        }
    }

    companion object {
        private val gson = Gson()

        /**
         * Serializes a [SalesIQConversation] into the shared JSON shape used by both the
         * mobilisten and calls plugins: camelCase keys + a lowercase `type` discriminator
         * ("call" / "chat"), plus `senderId` on a chat's last message. Returns an empty object
         * for a null conversation. Single source of truth for conversation serialization across
         * the Cordova plugins.
         */
        @JvmStatic
        fun conversationToJson(conversation: SalesIQConversation?): JSONObject {
            if (conversation == null) return JSONObject()
            // The callers run inside SDK callbacks, where an exception would end the app.
            val out = try {
                toCamelCaseJson(JSONObject(gson.toJson(conversation)))
            } catch (e: Throwable) {
                Log.w("ZohoSalesIQCorePlugin", "The conversation could not be converted", e) // No I18N
                return JSONObject()
            }
            when (conversation) {
                is SalesIQConversation.Call -> out.put("type", "call") // No I18N
                is SalesIQConversation.Chat -> {
                    out.put("type", "chat") // No I18N
                    out.optJSONObject("lastSalesIQMessage")?.apply {
                        put("senderId", conversation.lastSalesIQMessage?.senderId) // No I18N
                        put("status", messageStatus(conversation.lastSalesIQMessage?.status?.name)) // No I18N
                    }
                }
            }
            return out
        }

        /** Maps a native message status name (Sending, Uploading, Sent, Failure) to the JS value. */
        private fun messageStatus(name: String?): String? = when (name) {
            "Sending" -> "SENDING" // No I18N
            "Uploading" -> "UPLOADING" // No I18N
            "Sent" -> "SENT" // No I18N
            "Failure" -> "FAILED" // No I18N
            else -> null
        }

        /** Recursively re-keys a JSON object's snake_case keys to camelCase, dropping nulls. */
        private fun toCamelCaseJson(obj: JSONObject): JSONObject {
            val result = JSONObject()
            val keys = obj.keys()
            while (keys.hasNext()) {
                val key = keys.next()
                if (obj.isNull(key)) continue
                val value = obj.get(key)
                result.put(camelCase(key), if (value is JSONObject) toCamelCaseJson(value) else value)
            }
            return result
        }

        private fun camelCase(input: String): String {
            val camelCaseKey = StringBuilder(input.length)
            var capitalizeNext = false
            for (character in input) {
                if (character == '_') {
                    capitalizeNext = true
                } else {
                    camelCaseKey.append(if (capitalizeNext) character.uppercaseChar() else character)
                    capitalizeNext = false
                }
            }
            return camelCaseKey.toString()
        }
    }
}
