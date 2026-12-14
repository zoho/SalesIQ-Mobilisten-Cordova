package com.zohosalesiq.mobilisten.calls

import android.app.Application
import android.util.Log
import com.zoho.livechat.android.SIQDepartment
import com.zoho.livechat.android.modules.common.ui.result.entities.CallError
import com.zoho.livechat.android.modules.common.ui.result.entities.SalesIQError
import com.zoho.livechat.android.modules.conversations.models.CommunicationMode
import com.zoho.livechat.android.modules.conversations.models.SalesIQConversation
import com.zoho.salesiq.core.modules.conversations.models.SalesIQConversationAttributes
import com.zoho.salesiq.mobilisten.calls.apis.ZohoSalesIQCalls
import com.zohosalesiq.mobilisten.core.ZohoSalesIQCorePlugin
import com.zoho.salesiq.mobilisten.calls.apis.interfaces.SalesIQCallsListener
import org.apache.cordova.CallbackContext
import org.apache.cordova.CordovaPlugin
import org.apache.cordova.PluginResult
import org.json.JSONArray
import org.json.JSONObject

/**
 * Cordova bridge for the @zoho-corp/cordova-salesiq-mobilisten-calls package.
 *
 * Translated from React Native's RNZohoSalesIQCalls. All Calls APIs available
 * to JS via the `ZohoSalesIQCalls` clobber are dispatched through this plugin.
 */
class ZohoSalesIQCallsPlugin : CordovaPlugin() {

    companion object {
        private const val TAG = "ZohoSalesIQCallsPlugin"
        private const val EVENT_STATE_CHANGED = "EVENT_STATE_CHANGED"
        private const val EVENT_QUEUE_POSITION_CHANGED = "EVENT_QUEUE_POSITION_CHANGED"
        private const val EVENT_ERROR = "EVENT_ERROR"

        // Plugin-created Calls error codes (see CONVENTIONS.md): -2000 unknown, -2001 not available.
        private const val UNKNOWN_ERROR_CODE = -2000
        private const val CALLS_NOT_AVAILABLE_CODE = -2001

        // The page's event callback, and the plugin instance (page) that added it. A page reload or a
        // destroyed activity clears both, so events never go to a page that is gone.
        @Volatile
        private var listenerCallbackContext: CallbackContext? = null
        @Volatile
        private var listenerOwner: ZohoSalesIQCallsPlugin? = null
        private var isCallbacksRegistered = false

        @JvmStatic
        private fun emit(event: String, body: JSONObject?) {
            val eventCallbackContext = listenerCallbackContext ?: return
            val envelope = JSONObject()
            envelope.put("event", event)
            if (body != null) envelope.put("body", body)
            val result = PluginResult(PluginResult.Status.OK, envelope)
            result.keepCallback = true
            eventCallbackContext.sendPluginResult(result)
        }

        /**
         * Registers the Calls SDK listener, so that no call event is missed. Call it from the app's
         * Application class, in onCreate(), because a push can start the app without loading the plugin.
         * The plugin also calls it when it loads. It runs only once.
         *
         * @param application The application of the app.
         */
        @JvmStatic
        fun registerCallbacks(application: Application?) {
            if (isCallbacksRegistered || application == null) return
            ZohoSalesIQCalls.addListener(object : SalesIQCallsListener {
                override fun onCallStateChanged(callState: ZohoSalesIQCalls.SalesIQCallState) {
                    // The full SalesIQCallStatus, including ON_HOLD, is passed through as-is, the
                    // same as in the React Native and Flutter wrappers.
                    emit(EVENT_STATE_CHANGED, callStateToJson(callState))
                }

                override fun onQueuePositionChanged(conversationId: String, position: Int) {
                    val body = JSONObject()
                    body.put("conversationId", conversationId)
                    body.put("position", position)
                    emit(EVENT_QUEUE_POSITION_CHANGED, body)
                }

                override fun onError(error: CallError) {
                    // Forwards native call failures to JS as an ERROR event, with the same
                    // { code, message } shape as iOS (didFailWithError).
                    val body = JSONObject()
                    body.put("code", error.code)
                    body.put("message", error.message ?: "")
                    emit(EVENT_ERROR, body)
                }
            })
            isCallbacksRegistered = true
            Log.d(TAG, "SalesIQCallsListener registered for ${application.packageName}")
        }

        // { status, isIncomingCall }, the same shape as the iOS bridge. NONE when no call is in progress.
        // Before initialize(), the SDK reports INVALID with no call ID, which also means no call.
        private fun callStateToJson(state: ZohoSalesIQCalls.SalesIQCallState?): JSONObject {
            val callStateJson = JSONObject()
            val status = state?.status
            val hasNoCall = status == null ||
                (status == ZohoSalesIQCalls.SalesIQCallStatus.INVALID && ZohoSalesIQCalls.currentCallId == null)
            callStateJson.put("status", if (hasNoCall) "NONE" else status?.name)
            callStateJson.put("isIncomingCall", state?.isIncomingCall ?: false)
            return callStateJson
        }
    }

    override fun pluginInitialize() {
        super.pluginInitialize()
        registerCallbacks(cordova.activity?.application)
    }

    // A page reload: the new page adds its own listener.
    override fun onReset() {
        super.onReset()
        clearListener()
    }

    override fun onDestroy() {
        clearListener()
        super.onDestroy()
    }

    private fun clearListener() {
        if (listenerOwner === this) {
            listenerCallbackContext = null
            listenerOwner = null
        }
    }

    override fun execute(action: String, args: JSONArray, callbackContext: CallbackContext): Boolean {
        return try {
            dispatch(action, args, callbackContext)
        } catch (e: Throwable) {
            // A value of the wrong type, or an error in the SDK. Report it with the plugin's code, instead of
            // letting Cordova pass the Java exception text to JavaScript.
            Log.w(TAG, "Invalid arguments for $action", e)
            callbackContext.error(errorJson(UNKNOWN_ERROR_CODE, "Invalid arguments for $action"))
            true
        }
    }

    private fun dispatch(action: String, args: JSONArray, callbackContext: CallbackContext): Boolean {
        return when (action) {
            "isEnabled" -> { isEnabled(callbackContext); true }
            "getCurrentCallId" -> { getCurrentCallId(callbackContext); true }
            "getCurrentCallState" -> { getCurrentCallState(callbackContext); true }
            "enterFullScreenMode" -> { ZohoSalesIQCalls.enterFullScreenMode(); true }
            "enterFloatingViewMode" -> { ZohoSalesIQCalls.enterFloatingViewMode(); true }
            "setTitle" -> { setTitle(args); true }
            "start" -> { startCall(args, callbackContext); true }
            "end" -> { endCall(callbackContext); true }
            "setAndroidReplyMessages" -> { setAndroidReplyMessages(args); true }
            "setVisibility" -> { setVisibility(args); true }
            "getList" -> { getList(callbackContext); true }
            "setCallKitIcon" -> true // iOS-only; fire-and-forget, so there is no result to send.
            "initialiseForiOS" -> true // iOS-only; fire-and-forget, so there is no result to send.
            // enableVoIP/handleVOIPNotificationAction are iOS-only (PushKit); Android delivers
            // call notifications through FCM (ZohoSalesIQ.Notification.registerPush) instead.
            "enableVoIP" -> true
            "handleVOIPNotificationAction" -> { callbackContext.success(); true }
            "addListener" -> { addListener(callbackContext); true }
            else -> false
        }
    }

    private fun addListener(callbackContext: CallbackContext) {
        listenerCallbackContext = callbackContext
        listenerOwner = this
        val noResult = PluginResult(PluginResult.Status.NO_RESULT)
        noResult.keepCallback = true
        callbackContext.sendPluginResult(noResult)
    }

    private fun isEnabled(callbackContext: CallbackContext) =
        callbackContext.sendPluginResult(PluginResult(PluginResult.Status.OK, ZohoSalesIQCalls.isEnabled))

    // Resolves null (not Cordova's default "OK" message) when no call is in progress.
    private fun getCurrentCallId(callbackContext: CallbackContext) =
        callbackContext.sendPluginResult(PluginResult(PluginResult.Status.OK, ZohoSalesIQCalls.currentCallId))

    private fun getCurrentCallState(callbackContext: CallbackContext) =
        callbackContext.success(callStateToJson(ZohoSalesIQCalls.currentState))

    private fun setTitle(args: JSONArray) {
        val onlineTitle = args.optStringOrNull(0)
        val offlineTitle = args.optStringOrNull(1)
        ZohoSalesIQCalls.setTitle(onlineTitle, offlineTitle)
    }

    private fun setAndroidReplyMessages(args: JSONArray) {
        val messagesArray = args.optJSONArray(0) ?: JSONArray()
        val messages = (0 until messagesArray.length()).mapNotNull { messagesArray.optStringOrNull(it) }
        ZohoSalesIQCalls.setReplyMessages(messages)
    }

    private fun setVisibility(args: JSONArray) {
        val component = getCallComponent(args.optStringOrNull(0))
        val isVisible = args.optBoolean(1, true)
        if (component != null) ZohoSalesIQCalls.setVisibility(component, isVisible)
    }

    private fun startCall(args: JSONArray, callbackContext: CallbackContext) {
        // The native start() returns without calling back when the SDK is not initialized, so
        // reject up front instead of leaving the JavaScript Promise pending.
        if (!ZohoSalesIQCalls.isEnabled) {
            callbackContext.error(errorJson(CALLS_NOT_AVAILABLE_CODE, "Calls are not enabled, or the SDK is not initialized"))
            return
        }
        val id = args.optStringOrNull(0)
        val displayActiveCall = if (args.isNull(1)) true else args.optBoolean(1, true)
        val attributes = if (args.isNull(2)) null else args.optJSONObject(2)
        ZohoSalesIQCalls.start(id, displayActiveCall, buildConversationAttributes(attributes)) { result ->
            settle(callbackContext) {
                if (result.isSuccess) callbackContext.success(conversationToJson(result.data))
                else callbackContext.error(errorJson(result.error))
            }
        }
    }

    private fun endCall(callbackContext: CallbackContext) {
        // With no call in progress, the SDK waits 30 seconds and then fails. Resolve with no call at once,
        // as documented. A call ID means a call may still exist, so the SDK ends it.
        if (!ZohoSalesIQCalls.currentState.status.isCallActive && ZohoSalesIQCalls.currentCallId == null) {
            callbackContext.sendPluginResult(PluginResult(PluginResult.Status.OK, null as String?))
            return
        }
        ZohoSalesIQCalls.end { result ->
            settle(callbackContext) {
                if (result.isSuccess) callbackContext.success(conversationToJson(result.data))
                else callbackContext.error(errorJson(result.error))
            }
        }
    }

    private fun getList(callbackContext: CallbackContext) {
        ZohoSalesIQCalls.getList { result ->
            settle(callbackContext) {
                if (result.isSuccess) {
                    val conversationsArray = JSONArray()
                    result.data?.forEach { conversationsArray.put(conversationToJson(it)) }
                    callbackContext.success(conversationsArray)
                } else callbackContext.error(errorJson(result.error))
            }
        }
    }

    // Runs code that settles a call in an SDK callback, where an exception would end the app. A failure
    // rejects the call instead.
    private inline fun settle(callbackContext: CallbackContext, block: () -> Unit) {
        try {
            block()
        } catch (e: Throwable) {
            Log.w(TAG, "A Calls result could not be sent", e)
            callbackContext.error(errorJson(UNKNOWN_ERROR_CODE, e.message))
        }
    }

    private fun errorJson(error: SalesIQError?): JSONObject =
        errorJson(error?.code ?: UNKNOWN_ERROR_CODE, error?.message ?: "Unknown error")

    private fun errorJson(code: Int, message: String?): JSONObject = JSONObject().apply {
        put("code", code)
        put("message", message ?: "")
    }

    // JSONArray/JSONObject.optString() returns the text "null" for a JS null, so check isNull first.
    private fun JSONArray.optStringOrNull(index: Int): String? =
        if (isNull(index)) null else optString(index).takeIf { it.isNotEmpty() }

    private fun JSONObject.optStringOrNull(key: String): String? =
        if (isNull(key)) null else optString(key).takeIf { it.isNotEmpty() }

    private fun getCallComponent(name: String?): ZohoSalesIQCalls.CallComponent? = when (name) {
        "OPERATOR_NAME" -> ZohoSalesIQCalls.CallComponent.OperatorName
        "OPERATOR_IMAGE" -> ZohoSalesIQCalls.CallComponent.OperatorImage
        "PRE_CHAT_FORM" -> ZohoSalesIQCalls.CallComponent.PreChatForm
        "QUEUE_POSITION" -> ZohoSalesIQCalls.CallComponent.QueuePosition
        else -> null
    }

    private fun buildConversationAttributes(attributesJson: JSONObject?): SalesIQConversationAttributes? {
        if (attributesJson == null) return null
        return SalesIQConversationAttributes.Builder().apply {
            attributesJson.optStringOrNull("name")?.let { setName(it) }
            attributesJson.optStringOrNull("additionalInfo")?.let { setAdditionalInfo(it) }
            attributesJson.optStringOrNull("displayPicture")?.let { setDisplayPicture(it) }
            attributesJson.optJSONArray("departments")?.let { departmentsArray ->
                // Each entry is a department name or a { id, name, communicationMode } object. An entry
                // with neither an ID nor a name is skipped, and the mode defaults to CALL, as on iOS.
                val departments = (0 until departmentsArray.length()).mapNotNull { index ->
                    val departmentJson = departmentsArray.optJSONObject(index)
                    when {
                        departmentJson != null -> {
                            val id = departmentJson.optStringOrNull("id")
                            val name = departmentJson.optStringOrNull("name")
                            if (id == null && name == null) null
                            else SIQDepartment(
                                id = id,
                                name = name,
                                communicationMode = parseCommunicationMode(departmentJson.opt("communicationMode"))
                                    ?: CommunicationMode.CALL
                            )
                        }
                        departmentsArray.isNull(index) -> null
                        else -> departmentsArray.optString(index).takeIf { it.isNotEmpty() }?.let { name ->
                            SIQDepartment(id = null, name = name, communicationMode = CommunicationMode.CALL)
                        }
                    }
                }
                if (departments.isNotEmpty()) setDepartments(departments)
            }
        }.build()
    }

    private fun parseCommunicationMode(value: Any?): CommunicationMode? = when (value) {
        is Int -> CommunicationMode.entries.getOrNull(value)
        is String -> runCatching { CommunicationMode.valueOf(value) }.getOrNull()
        else -> null
    }

    private fun conversationToJson(conversation: SalesIQConversation?): JSONObject =
        ZohoSalesIQCorePlugin.conversationToJson(conversation)
}
