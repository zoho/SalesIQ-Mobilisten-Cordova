package com.zohosalesiq.mobilisten;

import com.zoho.livechat.android.MobilistenActivityLifecycleCallbacks;
import com.zoho.salesiq.core.modules.conversations.models.SalesIQConversationAttributes;
import com.zohosalesiq.mobilisten.core.ZohoSalesIQCorePlugin;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.Application;
import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.drawable.Drawable;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.text.TextUtils;
import android.util.Base64;
import android.view.View;
import android.webkit.WebView;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.content.res.AppCompatResources;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonParser;
import com.zoho.commons.ChatComponent;
import com.zoho.commons.LauncherModes;
import com.zoho.commons.LauncherProperties;
import com.zoho.livechat.android.NotificationListener;
import com.zoho.livechat.android.SIQDepartment;
import com.zoho.livechat.android.SIQVisitor;
import com.zoho.livechat.android.SIQVisitorLocation;
import com.zoho.livechat.android.SalesIQCustomAction;
import com.zoho.livechat.android.VisitorChat;
import com.zoho.livechat.android.config.DeviceConfig;
import com.zoho.livechat.android.constants.ConversationType;
import com.zoho.livechat.android.constants.SalesIQConstants;
import com.zoho.livechat.android.listeners.ConversationListener;
import com.zoho.livechat.android.listeners.DepartmentListener;
import com.zoho.livechat.android.listeners.InitListener;
import com.zoho.livechat.android.listeners.OperatorImageListener;
import com.zoho.livechat.android.listeners.RegisterListener;
import com.zoho.livechat.android.listeners.SalesIQActionListener;
import com.zoho.livechat.android.listeners.SalesIQChatListener;
import com.zoho.livechat.android.listeners.SalesIQCustomActionListener;
import com.zoho.livechat.android.listeners.SalesIQListener;
import com.zoho.livechat.android.listeners.UnRegisterListener;
import com.zoho.livechat.android.modules.conversations.models.CommunicationMode;
import com.zoho.livechat.android.modules.conversations.models.SalesIQConversation;
import com.zoho.livechat.android.modules.conversations.providers.DataProviderCallback;
import com.zoho.livechat.android.modules.conversations.providers.SalesIQConversationDataProvider;
import com.zoho.livechat.android.modules.triggers.models.SalesIQTrigger;
import com.zoho.livechat.android.modules.triggers.models.SalesIQTriggerSource;
import com.zoho.livechat.android.modules.triggers.providers.SalesIQTriggerDataProvider;
import com.zoho.salesiq.core.models.SalesIQData;
import com.zoho.livechat.android.modules.common.DataModule;
import com.zoho.livechat.android.modules.common.data.local.MobilistenEncryptedSharedPreferences;
import com.zoho.livechat.android.modules.common.domain.entities.DebugInfoData;
import com.zoho.livechat.android.modules.common.ui.LauncherUtil;
import com.zoho.livechat.android.modules.common.ui.LoggerUtil;
import com.zoho.livechat.android.modules.common.ui.entities.PresentOptions;
import com.zoho.livechat.android.modules.common.ui.result.entities.SalesIQError;
import com.zoho.livechat.android.modules.commonpreferences.data.local.CommonPreferencesLocalDataSource;
import com.zoho.livechat.android.modules.authentication.domain.entities.SalesIQAuth;
import com.zoho.livechat.android.modules.deeplinking.models.SalesIQUriScheme;
import com.zoho.livechat.android.modules.knowledgebase.ui.entities.Resource;
import com.zoho.livechat.android.modules.knowledgebase.ui.entities.ResourceCategory;
import com.zoho.livechat.android.modules.knowledgebase.ui.entities.ResourceDepartment;
import com.zoho.livechat.android.modules.knowledgebase.ui.listeners.OpenResourceListener;
import com.zoho.livechat.android.modules.knowledgebase.ui.listeners.ResourceCategoryListener;
import com.zoho.livechat.android.modules.knowledgebase.ui.listeners.ResourceDepartmentsListener;
import com.zoho.livechat.android.modules.knowledgebase.ui.listeners.ResourceListener;
import com.zoho.livechat.android.modules.knowledgebase.ui.listeners.ResourcesListener;
import com.zoho.livechat.android.modules.knowledgebase.ui.listeners.SalesIQKnowledgeBaseListener;
import com.zoho.livechat.android.modules.notifications.sdk.entities.SalesIQNotificationPayload;
import com.zoho.livechat.android.modules.visitor.models.SalesIQVisitorProfile;
import com.zoho.livechat.android.utils.LiveChatUtil;
import com.zoho.commons.Fonts;
import com.zoho.salesiq.core.config.SalesIQConfig;
import com.zoho.salesiq.core.models.SalesIQTimeoutType;
import com.zoho.salesiqembed.MobilistenApiHandler;
import com.zoho.salesiqembed.ZohoSalesIQ;
import com.zoho.salesiqembed.android.tracking.UTSAdapter;
import com.zoho.salesiqembed.android.tracking.UTSUtil;
import com.zoho.salesiqembed.ktx.GsonExtensionsKt;
import com.zoho.salesiqembed.models.SalesIQConfiguration;

import org.apache.cordova.CallbackContext;
import org.apache.cordova.CordovaPlugin;
import org.apache.cordova.PluginResult;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Date;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Hashtable;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

public class ZohoSalesIQPlugin extends CordovaPlugin {

    private static String fcmToken = null;
    private static Boolean isTestDevice = true;

    // Custom font paths set via setCustomFont(); applied at initialize() as a fallback when the
    // initialize() configuration does not itself supply fonts (mirrors the Flutter/RN wrappers,
    // which stash the font and apply it during initialization). The pinned Android SDK exposes no
    // runtime font setter, so these are consumed by SalesIQConfiguration.Builder.setFont at init.
    private static String customRegularFontPath = null;
    private static String customMediumFontPath = null;

    private static final String SUPPORT_OPENED = "SUPPORT_OPENED";         // No I18N
    private static final String SUPPORT_CLOSED = "SUPPORT_CLOSED";         // No I18N
    private static final String CHATVIEW_OPENED = "CHATVIEW_OPENED";         // No I18N
    private static final String CHATVIEW_CLOSED = "CHATVIEW_CLOSED";         // No I18N
    private static final String CHAT_ATTENDED = "CHAT_ATTENDED";         // No I18N
    private static final String CHAT_MISSED = "CHAT_MISSED";         // No I18N
    private static final String CHAT_OPENED = "CHAT_OPENED";         // No I18N
    private static final String CHAT_CLOSED = "CHAT_CLOSED";         // No I18N
    private static final String CHAT_REOPENED = "CHAT_REOPENED";         // No I18N
    private static final String CHAT_EXPIRED = "CHAT_EXPIRED";         // No I18N
    private static final String NOTIFICATION_CLICKED = "NOTIFICATION_CLICKED";         // No I18N
    private static final String OPERATORS_ONLINE = "OPERATORS_ONLINE";         // No I18N
    private static final String OPERATORS_OFFLINE = "OPERATORS_OFFLINE";         // No I18N
    private static final String VISITOR_IPBLOCKED = "VISITOR_IPBLOCKED";         // No I18N
    private static final String FEEDBACK_RECEIVED = "FEEDBACK_RECEIVED";         // No I18N
    private static final String RATING_RECEIVED = "RATING_RECEIVED";         // No I18N
    private static final String PERFORM_CHATACTION = "PERFORM_CHATACTION";         // No I18N
    private static final String CUSTOMTRIGGER = "CUSTOMTRIGGER";         // No I18N
    private static final String BOT_TRIGGER = "BOT_TRIGGER";         // No I18N
    private static final String HANDLE_CUSTOM_LAUNCHER_VISIBILITY = "HANDLE_CUSTOM_LAUNCHER_VISIBILITY";         // No I18N
    private static final String VISITOR_REGISTRATION_FAILURE = "VISITOR_REGISTRATION_FAILURE";         // No I18N
    private static final String CHAT_QUEUE_POSITION_CHANGED =
            "CHAT_QUEUE_POSITION_CHANGED";         // No I18N
    private static final String HANDLE_URL = "HANDLE_URL";         // No I18N
    private static final String NOTIFICATION_BADGE_COUNT_CHANGED = "NOTIFICATION_BADGE_COUNT_CHANGED";         // No I18N

    private static final String TYPE_OPEN = "OPEN";         // No I18N
    private static final String TYPE_CONNECTED = "CONNECTED";         // No I18N
    private static final String TYPE_CLOSED = "CLOSED";         // No I18N
    private static final String TYPE_ENDED = "ENDED";         // No I18N
    private static final String TYPE_MISSED = "MISSED";         // No I18N
    private static final String TYPE_WAITING = "WAITING";         // No I18N

    // Plugin-created error codes. They are negative, so they never clash with the codes of the
    // native SDK, and each failure has its own code. Keep them in sync with the iOS plugin
    // (ZohoSalesIQPlugin.m) and the Error codes table in docs-site/docs/troubleshooting.md.
    private static final int ERROR_UNKNOWN = -1000;
    private static final int ERROR_APP_KEY_EMPTY = -1001;
    private static final int ERROR_NO_COMMUNICATION_MODE = -1002;
    private static final int ERROR_ATTENDER_IMAGE = -1003;
    private static final int ERROR_HELP_CENTER = -1004;
    private static final int ERROR_INVALID_RESOURCE_TYPE = -1005;
    private static final int ERROR_UNKNOWN_SCREEN = -1006;
    private static final int ERROR_NO_APPLICATION = -1007;
    private static final int ERROR_INITIALIZATION_FAILED = -1008;
    private static final int ERROR_INVALID_CONFIGURATION = -1009;
    private static final int ERROR_PRESENT_FAILED = -1010;
    private static final int ERROR_INVALID_ARGUMENTS = -1011;
    private static final int ERROR_NO_ACTIVITY = -1012;
    private static final int ERROR_CHAT_START_FAILED = -1013;
    private static final int ERROR_TRIGGERED_CHAT_START_FAILED = -1014;
    private static final int ERROR_CHAT_FETCH_FAILED = -1015;
    private static final int ERROR_PUSH_TOKEN_EMPTY = -1018;
    private static final int ERROR_NOTIFICATION_PAYLOAD_EMPTY = -1019;
    private static final int ERROR_NOT_SALESIQ_NOTIFICATION = -1020;
    private static final int ERROR_LEGACY_INIT_FAILED = -1021;
    private static final int ERROR_DEPARTMENTS_FETCH_FAILED = -1023;
    private static final int ERROR_INVALID_FILTER = -1024;
    private static final int ERROR_NOT_SUPPORTED_ON_ANDROID = -1025;
    private static final int ERROR_REFRESH_DATA_TYPE_MISSING = -1200;
    private static final int ERROR_REFRESH_DATA_ID_MISSING = -1201;
    private static final int ERROR_REFRESH_DATA_TYPE_UNSUPPORTED = -1202;
    private static final int ERROR_REFRESH_DATA_FAILED = -1203;
    private static final String INVALID_FILTER_TYPE = "invalid filter type";         // No I18N
    private static final String CHAT_LIST_FAILED = "The chats could not be read";         // No I18N

    private static final String LAUNCHER_HORIZONTAL_LEFT = "LAUNCHER_HORIZONTAL_LEFT";  // No I18N
    private static final String LAUNCHER_HORIZONTAL_RIGHT = "LAUNCHER_HORIZONTAL_RIGHT";    // No I18N
    private static final String LAUNCHER_VERTICAL_TOP = "LAUNCHER_VERTICAL_TOP";    // No I18N
    private static final String LAUNCHER_VERTICAL_BOTTOM = "LAUNCHER_VERTICAL_BOTTOM";  // No I18N
    private static final String LAUNCHER_VISIBILITY_MODE_ALWAYS = "LAUNCHER_VISIBILITY_MODE_ALWAYS";    // No I18N
    private static final String LAUNCHER_VISIBILITY_MODE_NEVER = "LAUNCHER_VISIBILITY_MODE_NEVER";  // No I18N
    private static final String LAUNCHER_VISIBILITY_MODE_WHEN_ACTIVE_CHAT = "LAUNCHER_VISIBILITY_MODE_WHEN_ACTIVE_CHAT";    // No I18N

    private static final String EVENT_OPEN_URL = "EVENT_OPEN_URL";  // No I18N
    private static final String EVENT_COMPLETE_CHAT_ACTION = "EVENT_COMPLETE_CHAT_ACTION";// No I18N
    private static final String EVENT_VISITOR_REGISTRATION_FAILURE = "EVENT_VISITOR_REGISTRATION_FAILURE";// No I18N

    private static final String EVENT_RESOURCE_LIKED = "RESOURCE_LIKED";         // No I18N
    private static final String EVENT_RESOURCE_DISLIKED = "RESOURCE_DISLIKED";         // No I18N
    private static final String EVENT_RESOURCE_OPENED = "RESOURCE_OPENED";         // No I18N
    private static final String EVENT_RESOURCE_CLOSED = "RESOURCE_CLOSED";         // No I18N

    // Conversation data-provider round-trip events (native -> JS request, JS -> native response).
    private static final String CONVERSATION_SECRET_FIELDS_REQUEST = "conversationSecretFieldsRequest";         // No I18N
    private static final String CONVERSATION_SECRET_FIELDS_RESPONSE = "conversationSecretFieldsResponse";         // No I18N
    private static final String CONVERSATION_DISPLAY_FIELDS_REQUEST = "conversationDisplayFieldsRequest";         // No I18N
    private static final String CONVERSATION_DISPLAY_FIELDS_RESPONSE = "conversationDisplayFieldsResponse";         // No I18N

    // Trigger data-provider round-trip events (native -> JS request, JS -> native response).
    private static final String TRIGGER_DISPLAY_FIELDS_REQUEST = "triggerDisplayFieldsRequest";         // No I18N
    private static final String TRIGGER_DISPLAY_FIELDS_RESPONSE = "triggerDisplayFieldsResponse";         // No I18N

    private static final Handler HANDLER = new Handler(Looper.getMainLooper());

    private static Hashtable<String, SalesIQCustomActionListener> actionsList = new Hashtable<>();

    private static boolean shouldOpenUrl = true;

    // The plugin instance that delivers SDK events to JavaScript. The SDK listeners are static
    // (see registerCallbacks), so events that arrive before the page can receive them wait in
    // PENDING_EVENTS. The page can receive events after its first call to the plugin (isJsReady).
    // A NOTIFICATION_CLICKED event waits until the page adds a listener for it, as on iOS.
    @Nullable
    private static ZohoSalesIQPlugin sharedInstance = null;
    private static final List<PendingEvent> PENDING_EVENTS = new ArrayList<>();
    private static boolean isJsReady = false;
    private static boolean isNotificationListenerReady = false;
    private static final int MAX_PENDING_EVENTS = 100;

    // An unanswered data-provider request is dropped after this time, as on iOS.
    private static final long PENDING_REQUEST_TIMEOUT_MILLIS = 120_000L;

    // Actions that only the iOS bridge implements. Android accepts them instead of rejecting them as
    // unknown actions: the actions without a result do nothing, and writeLogForiOS rejects with
    // ERROR_NOT_SUPPORTED_ON_ANDROID (see acceptIOSOnlyAction).
    private static final Set<String> IOS_ONLY_ACTIONS = new HashSet<>(Arrays.asList(
            "setPlatform",    // No I18N
            "openChat",    // No I18N
            "setThemeForiOS",    // No I18N
            "registerLocalizationFile",    // No I18N
            "setLoggerPathForiOS",    // No I18N
            "clearLogsForiOS",    // No I18N
            "writeLogForiOS"    // No I18N
    ));
    private static boolean isCallbacksRegistered = false;

    private static final class PendingEvent {
        final String event;
        @Nullable
        final Object value;

        PendingEvent(String event, @Nullable Object value) {
            this.event = event;
            this.value = value;
        }
    }

    // Conversation data-provider state. requestId -> the SDK's pending secret/display callback, kept
    // until JS replies with the fields. Enabled flags mirror the JS-supplied capability config.
    private final ConcurrentHashMap<String, DataProviderCallback<Map<String, String>>> pendingSecretFieldsCallbacks =
            new ConcurrentHashMap<>();
    private final ConcurrentHashMap<String, DataProviderCallback<Map<String, String>>> pendingDisplayFieldsCallbacks =
            new ConcurrentHashMap<>();

    private volatile boolean isSecretFieldsProviderEnabled = false;
    private volatile boolean isDisplayFieldsProviderEnabled = false;

    // Bridges the native SDK's on-demand field requests to JS: generate a requestId, stash the SDK
    // callback, and fire a REQUEST event with { requestId, chat }. JS computes the fields and replies
    // via the sendEvent RESPONSE handler, which drains the pending map and fulfils the callback.
    private final SalesIQConversationDataProvider conversationDataProvider = new SalesIQConversationDataProvider() {
        @Override
        public void getSecretFields(SalesIQConversation conversation, DataProviderCallback<Map<String, String>> callback) {
            if (!isSecretFieldsProviderEnabled) {
                callback.onResult(null);
                return;
            }
            String requestId = UUID.randomUUID().toString();
            pendingSecretFieldsCallbacks.put(requestId, callback);
            HANDLER.postDelayed(() -> pendingSecretFieldsCallbacks.remove(requestId), PENDING_REQUEST_TIMEOUT_MILLIS);
            fireConversationFieldsRequest(CONVERSATION_SECRET_FIELDS_REQUEST, requestId, conversation);
        }

        @Override
        public void getDisplayFields(SalesIQConversation conversation, DataProviderCallback<Map<String, String>> callback) {
            if (!isDisplayFieldsProviderEnabled) {
                callback.onResult(null);
                return;
            }
            String requestId = UUID.randomUUID().toString();
            pendingDisplayFieldsCallbacks.put(requestId, callback);
            HANDLER.postDelayed(() -> pendingDisplayFieldsCallbacks.remove(requestId), PENDING_REQUEST_TIMEOUT_MILLIS);
            fireConversationFieldsRequest(CONVERSATION_DISPLAY_FIELDS_REQUEST, requestId, conversation);
        }
    };

    // Trigger data-provider state. requestId -> the SDK's pending display-fields callback, kept until
    // JS replies with the fields. The enabled flag mirrors the JS-supplied capability config.
    private final ConcurrentHashMap<String, DataProviderCallback<Map<String, String>>> pendingTriggerDisplayFieldsCallbacks =
            new ConcurrentHashMap<>();

    private volatile boolean isTriggerDisplayFieldsProviderEnabled = false;

    // Bridges the SDK's trigger display-field requests to JS, the same way as the conversation
    // provider: stash the SDK callback under a requestId, and fire a REQUEST event with
    // { requestId, trigger }. JS replies via the sendEvent RESPONSE handler.
    private final SalesIQTriggerDataProvider triggerDataProvider = new SalesIQTriggerDataProvider() {
        @Override
        public void getDisplayFields(@NonNull SalesIQTrigger trigger, @NonNull DataProviderCallback<Map<String, String>> callback) {
            if (!isTriggerDisplayFieldsProviderEnabled) {
                callback.onResult(null);
                return;
            }
            String requestId = UUID.randomUUID().toString();
            pendingTriggerDisplayFieldsCallbacks.put(requestId, callback);
            HANDLER.postDelayed(() -> pendingTriggerDisplayFieldsCallbacks.remove(requestId), PENDING_REQUEST_TIMEOUT_MILLIS);
            fireTriggerFieldsRequest(requestId, trigger);
        }
    };

    @Override
    protected void pluginInitialize() {
        super.pluginInitialize();
        Activity activity = cordova.getActivity();
        registerCallbacks(activity != null ? activity.getApplication() : null);
        // The start page is not loaded yet, so queued events wait until it calls the plugin.
        synchronized (PENDING_EVENTS) {
            sharedInstance = this;
            isJsReady = false;
            isNotificationListenerReady = false;
        }
    }

    // A page reload or navigation. Events still go to the page, as before, but a notification tap waits
    // until the new page adds its listener. The new page also has no data provider yet.
    @Override
    public void onReset() {
        super.onReset();
        synchronized (PENDING_EVENTS) {
            if (sharedInstance != this) {
                return;
            }
            isNotificationListenerReady = false;
        }
        resetConversationDataProvider();
        resetTriggerDataProvider();
    }

    // The activity is gone, so the next plugin instance delivers the events. Until then, they wait.
    @Override
    public void onDestroy() {
        boolean wasSharedInstance;
        synchronized (PENDING_EVENTS) {
            wasSharedInstance = sharedInstance == this;
            if (wasSharedInstance) {
                sharedInstance = null;
                isJsReady = false;
                isNotificationListenerReady = false;
            }
        }
        if (wasSharedInstance) {
            resetConversationDataProvider();
            resetTriggerDataProvider();
        }
        super.onDestroy();
    }

    // Answers the waiting data-provider requests with no fields and turns the provider off. The page
    // turns it on again with setDataProvider.
    private void resetConversationDataProvider() {
        if (isSecretFieldsProviderEnabled || isDisplayFieldsProviderEnabled) {
            isSecretFieldsProviderEnabled = false;
            isDisplayFieldsProviderEnabled = false;
            clearPendingConversationProviderCallbacks();
            ZohoSalesIQ.Conversation.setDataProvider(null);
        }
    }

    // Answers the waiting trigger requests with no fields and turns the trigger provider off. The page
    // turns it on again with Trigger.setDataProvider.
    private void resetTriggerDataProvider() {
        if (isTriggerDisplayFieldsProviderEnabled) {
            isTriggerDisplayFieldsProviderEnabled = false;
            clearPendingTriggerProviderCallbacks();
            ZohoSalesIQ.Trigger.setDataProvider(null);
        }
    }

    // Called on every call from JavaScript. The first call shows that the page has loaded the plugin,
    // so the queued events can be delivered. They are sent under the lock, so a new event cannot
    // arrive before them.
    private void onJsCall(final String action) {
        synchronized (PENDING_EVENTS) {
            if (sharedInstance != this) {
                return;
            }
            isJsReady = true;
            if ("registerNotificationListener".equals(action)) {
                isNotificationListenerReady = true;
            }
            Iterator<PendingEvent> iterator = PENDING_EVENTS.iterator();
            while (iterator.hasNext()) {
                PendingEvent pendingEvent = iterator.next();
                if (isNotificationListenerReady || !NOTIFICATION_CLICKED.equals(pendingEvent.event)) {
                    eventEmitter(pendingEvent.event, pendingEvent.value);
                    iterator.remove();
                }
            }
        }
    }

    /**
     * Registers the SDK's activity lifecycle callbacks and listeners, so that the SDK has the application,
     * and no event is missed before the app initializes the SDK. Call it from the app's Application class,
     * first in onCreate(), before super.onCreate(), where a native app calls
     * MobilistenActivityLifecycleCallbacks.register(). A push can start the app without its activity, and
     * then the plugin does not load. The plugin also calls it when it loads. It runs only once.
     *
     * @param application The application of the app.
     */
    public static void registerCallbacks(@Nullable Application application) {
        if (!isCallbacksRegistered && application != null) {
            MobilistenActivityLifecycleCallbacks.register(application);
            ZohoSalesIQPluginListener pluginListener = new ZohoSalesIQPluginListener();
            ZohoSalesIQ.setListener(pluginListener);
            ZohoSalesIQ.Chat.setListener(pluginListener);
            ZohoSalesIQ.KnowledgeBase.setListener(pluginListener);
            ZohoSalesIQ.ChatActions.setListener(pluginListener);
            ZohoSalesIQ.Notification.setListener(pluginListener);
            isCallbacksRegistered = true;
            LiveChatUtil.log("ZohoSalesIQPlugin - Callbacks registered");    // No I18N
        }
    }

    // Delivers an SDK event to JavaScript, or keeps it until the page can receive it.
    private static void emitEvent(String event, @Nullable Object value) {
        synchronized (PENDING_EVENTS) {
            boolean isTap = NOTIFICATION_CLICKED.equals(event);
            if (sharedInstance == null || !isJsReady || (isTap && !isNotificationListenerReady)) {
                if (isTap) {
                    // Only the latest tap is kept, as on iOS.
                    Iterator<PendingEvent> iterator = PENDING_EVENTS.iterator();
                    while (iterator.hasNext()) {
                        if (NOTIFICATION_CLICKED.equals(iterator.next().event)) {
                            iterator.remove();
                        }
                    }
                }
                if (PENDING_EVENTS.size() >= MAX_PENDING_EVENTS) {
                    PENDING_EVENTS.remove(0);
                }
                PENDING_EVENTS.add(new PendingEvent(event, value));
                return;
            }
            sharedInstance.eventEmitter(event, value);
        }
    }

    @Override
    public boolean execute(String action, JSONArray data, CallbackContext callbackContext) {
        onJsCall(action);
        try {
            return dispatch(action, data, callbackContext);
        } catch (Throwable e) {
            // A missing argument, a value of the wrong type, or an error in the SDK. Report -1011, as iOS
            // does, instead of letting Cordova pass the Java exception text to JavaScript.
            LiveChatUtil.log(e);
            callbackContext.error(getErrorJson(ERROR_INVALID_ARGUMENTS, "Invalid arguments for " + action));    // No I18N
            return true;
        }
    }

    private boolean dispatch(String action, JSONArray data, CallbackContext callbackContext) throws JSONException {
        if (action != null) {
            if (IOS_ONLY_ACTIONS.contains(action)) {
                acceptIOSOnlyAction(action, callbackContext);
            } else if (action.equalsIgnoreCase("init")) {
                this.init(stringArg(data, 0), stringArg(data, 1), callbackContext);
            } else if (action.equals("initialize")) {
                this.initialize(data.optJSONObject(0), callbackContext);
            } else if (action.equals("registerNotificationListener")) {
                // JS sends this when the app adds a NOTIFICATION_CLICKED listener. onJsCall has already
                // delivered a tap that was waiting for it. Fire-and-forget, so there is no result to send.
                LiveChatUtil.log("ZohoSalesIQPlugin - notification listener registered");    // No I18N
            } else if (action.equals("presentSDK")) {
                this.presentSDK(data.optJSONObject(0), boolArg(data, 1, false), callbackContext);
            } else if (action.equals("show")) {
                this.presentSDK(null, false, callbackContext);
            } else if (action.equals("enableScreenshotOption")) {
                this.enableScreenshotOption();
            } else if (action.equals("disableScreenshotOption")) {
                this.disableScreenshotOption();
            } else if (action.equals("enablePreChatForms")) {
                this.enablePreChatForms();
            } else if (action.equals("disablePreChatForms")) {
                this.disablePreChatForms();
            } else if (action.equals("setVisitorNameVisibility")) {
                this.setVisitorNameVisibility(boolArg(data, 0, false));
            } else if (action.equals("setChatTitle")) {
                this.setChatTitle(data);
            } else if (action.equals("setLanguage")) {
                this.setLanguage(stringArg(data, 0));
            } else if (action.equals("setDepartment")) {
                this.setDepartment(stringArg(data, 0));
            } else if (action.equals("setDepartments")) {
                this.setDepartments(data.optJSONArray(0));
            } else if (action.equals("setOperatorEmail")) {
                this.setOperatorEmail(stringArg(data, 0));
            } else if (action.equals("showOperatorImageInChat")) {
                this.showOperatorImageInChat(boolArg(data, 0, false));
            } else if (action.equals("setFeedbackVisibility")) {
                this.setFeedbackVisibility(boolArg(data, 0, false));
            } else if (action.equals("setRatingVisibility")) {
                this.setRatingVisibility(boolArg(data, 0, false));
            } else if (action.equals("showOperatorImageInLauncher")) {
                this.showOperatorImageInLauncher(boolArg(data, 0, false));
            } else if (action.equals("showOfflineMessage")) {
                this.showOfflineMessage(boolArg(data, 0, false));
            } else if (action.equals("setVisitorName")) {
                this.setVisitorName(stringArg(data, 0));
            } else if (action.equals("setVisitorEmail")) {
                this.setVisitorEmail(stringArg(data, 0));
            } else if (action.equals("setVisitorContactNumber")) {
                this.setVisitorContactNumber(stringArg(data, 0));
            } else if (action.equals("setVisitorAddInfo")) {
                this.setVisitorAddInfo(stringArg(data, 0), stringArg(data, 1));
            } else if (action.equals("setQuestion")) {
                this.setQuestion(stringArg(data, 0));
            } else if (action.equals("setConversationVisibility")) {
                this.setConversationVisibility(boolArg(data, 0, false));
            } else if (action.equals("setConversationListTitle")) {
                this.setConversationListTitle(stringArg(data, 0));
            } else if (action.equals("setAttributes")) {
                this.setAttributes(data.optJSONObject(0));
            } else if (action.equals("fetchDepartments")) {
                this.fetchDepartments(callbackContext);
            } else if (action.equals("registerVisitor")) {
                this.registerVisitor(stringArg(data, 0), callbackContext);
            } else if (action.equals("unregisterVisitor")) {
                this.unregisterVisitor(callbackContext);
            } else if (action.equals("updateProfile")) {
                this.updateProfile(data.optJSONObject(0));
            } else if (action.equals("setPageTitle")) {
                this.setPageTitle(stringArg(data, 0));
            } else if (action.equals("performCustomAction")) {
                this.performCustomAction(stringArg(data, 0), boolArg(data, 1, false));
            } else if (action.equals("enableInAppNotification")) {
                this.enableInAppNotification(boolArg(data, 0, false));
            } else if (action.equals("setThemeColorforiOS")) {
                // The theme color is set from the Android theme (setThemeForAndroid), so there is nothing to do.
                LiveChatUtil.log("ZohoSalesIQPlugin - setThemeColorforiOS is supported only on iOS");    // No I18N
            } else if (action.equals("fetchAttenderImage")) {
                this.fetchAttenderImage(stringArg(data, 0), boolArg(data, 1, false), callbackContext);
            } else if (action.equals("getChats")) {
                this.getChats(callbackContext);
            } else if (action.equals("getChatsWithFilter")) {
                this.getChatsWithFilter(stringArg(data, 0), callbackContext);
            } else if (action.equals("getDepartments")) {
                this.getDepartments(callbackContext);
            } else if (action.equals("registerChatAction")) {
                this.registerChatAction(stringArg(data, 0));
            } else if (action.equals("unregisterChatAction")) {
                this.unregisterChatAction(stringArg(data, 0));
            } else if (action.equals("unregisterAllChatActions")) {
                this.unregisterAllChatActions();
            } else if (action.equals("setChatActionTimeout")) {
                this.setChatActionTimeout(numberArg(data, 0));
            } else if (action.equals("completeChatAction")) {
                this.completeChatAction(stringArg(data, 0));
            } else if (action.equals("completeChatActionWithMessage")) {
                this.completeChatActionWithMessage(stringArg(data, 0), boolArg(data, 1, false), stringArg(data, 2));
            } else if (action.equals("setVisitorLocation")) {
                this.setVisitorLocation(data.optJSONObject(0));
            } else if (action.equals("syncThemeWithOSForAndroid")) {
                this.syncThemeWithOS(boolArg(data, 0, false));
            } else if (action.equals("isMultipleOpenChatRestricted")) {
                this.isMultipleOpenChatRestricted(callbackContext);
            } else if (action.equals("getCommunicationMode")) {
                this.getCommunicationMode(callbackContext);
            } else if (action.equals("setThemeSource")) {
                this.setThemeSource(stringArg(data, 0));
            } else if (action.equals("setUriScheme")) {
                this.setUriScheme(data.optJSONObject(0));
            } else if (action.equals("setSessionId")) {
                this.setSessionId(stringArg(data, 0));
            } else if (action.equals("updateConfiguration")) {
                this.updateConfiguration(stringArg(data, 0), data.optJSONObject(1));
            } else if (action.equals("setTimeout")) {
                this.setTimeout(stringArg(data, 0), data.opt(1));
            } else if (action.equals("disablePush")) {
                this.disablePush();
            } else if (action.equals("reRegisterPush")) {
                this.reRegisterPush();
            } else if (action.equals("registerPush")) {
                this.registerPush(data, callbackContext);
            } else if (action.equals("processNotificationMessage")) {
                this.processNotificationMessage(data.optJSONObject(0));
            } else if (action.equals("getBadgeCount")) {
                this.getBadgeCount(callbackContext);
            } else if (action.equals("setHomepageEnabled")) {
                this.setHomepageEnabled(boolArg(data, 0, false));
            } else if (action.equals("setHomepageWidgetVisibility")) {
                this.setHomepageWidgetVisibility(stringArg(data, 0), boolArg(data, 1, false));
            } else if (action.equals("helpCenterAsk")) {
                this.helpCenterAsk(stringArg(data, 0), callbackContext);
            } else if (action.equals("sendEvent")) {
                JSONArray values = data.optJSONArray(1);
                this.sendEvent(stringArg(data, 0), values != null ? values : new JSONArray());
            } else if (action.equals("shouldOpenUrl")) {
                this.shouldOpenUrl(boolArg(data, 0, false));
            } else if (action.equals("setLoggerEnabled")) {
                this.setLoggerEnabled(boolArg(data, 0, false));
            } else if (action.equals("isLoggerEnabled")) {
                this.isLoggerEnabled(callbackContext);
            } else if (action.equals("setLauncherPropertiesForAndroid")) {
                this.setLauncherPropertiesForAndroid(data.optJSONObject(0));
            } else if (action.equals("refreshLauncher")) {
                this.refreshLauncher();
            } else if (action.equals("setThemeForAndroid")) {
                this.setThemeForAndroid(stringArg(data, 0));
            } else if (action.equals("dismissUI")) {
                this.dismissUI();
            } else if (action.equals("setCustomFont")) {
                this.setCustomFont(data.optJSONObject(0));
            } else if (action.equals("setDataProvider")) {
                this.setDataProvider(data.optJSONObject(0));
            } else if (action.equals("setTriggerDataProvider")) {
                this.setTriggerDataProvider(data.optJSONObject(0));
            } else if (action.equals("handlePushNotificationAction")) {
                this.handlePushNotificationAction(callbackContext);
            } else if (action.equals("refreshData")) {
                this.refreshData(data.optJSONObject(0), callbackContext);
            } else if (action.equals("isSDKMessage")) {
                this.isSDKMessage(data.optJSONObject(0), callbackContext);
            } else if (action.equals("getNotificationPayload")) {
                this.getNotificationPayload(data.optJSONObject(0), callbackContext);
            } else if (action.equals("setNotificationActionSource")) {
                this.setNotificationActionSource(stringArg(data, 0));
            } else if (action.contains("Chat")) {
                return Chat.handleMethodCalls(action, data, callbackContext);
            } else if (action.contains("Launcher")) {
                return Launcher.handleMethodCalls(action, data, callbackContext);
            } else if (action.contains("KnowledgeBase")) {
                return KnowledgeBase.handleKnowledgeBaseCalls(action, data, callbackContext);
            } else {
                // An action this plugin does not implement: returning false makes Cordova reject the
                // call with INVALID_ACTION instead of leaving the JavaScript Promise pending.
                return false;
            }
            return true;
        }
        return false;
    }

    static class Chat {
        /**
         * Handles the chat actions routed here by {@link #execute}; returns false for an unknown action.
         */
        public static boolean handleMethodCalls(String action, JSONArray data, CallbackContext callbackContext) {
            switch (action) {
                case "showChatFeedbackAfterSkip":
                    ZohoSalesIQ.Chat.showFeedbackAfterSkip(boolArg(data, 0, false));
                    break;
                case "showChatFeedbackUpTo":
                    ZohoSalesIQ.Chat.showFeedback(intArg(data, 0, 0));
                    break;
                case "isChatEnabled":
                    isChatEnabled(callbackContext);
                    break;
                case "setChatWaitingTime":
                    ZohoSalesIQ.Chat.setWaitingTime(intArg(data, 0, 0));
                    break;
                case "startNewChat": {
                    // A missing question starts the chat with no question, as on iOS.
                    final String question = stringArg(data, 0);
                    final String customChatId = stringArg(data, 1);
                    final String department = stringArg(data, 2);
                    ZohoSalesIQ.Chat.start(question != null ? question : "", customChatId, department, chatResult -> {
                        if (chatResult.isSuccess()) {
                            callbackContext.success(getAsJSONObject(chatResult.getData()));
                        } else {
                            sendError(callbackContext, chatResult.getError(), ERROR_CHAT_START_FAILED, "The chat could not be started");    // No I18N
                        }
                    });
                    break;
                }
                case "startNewChatWithAttributes": {
                    final String question = stringArg(data, 0);
                    startWithAttributes(question != null ? question : "", stringArg(data, 1),
                            getConversationAttributes(data.optJSONObject(2)), callbackContext);
                    break;
                }
                case "startNewChatWithTrigger": {
                    // The 8.x form, startWithTrigger(customChatId, departmentName, success, error).
                    final String customChatId = stringArg(data, 0);
                    final String departmentName = stringArg(data, 1);
                    ZohoSalesIQ.Chat.startWithTrigger(customChatId, departmentName, chatResult -> {
                        if (chatResult.isSuccess()) {
                            callbackContext.success(getAsJSONObject(chatResult.getData()));
                        } else {
                            sendError(callbackContext, chatResult.getError(), ERROR_TRIGGERED_CHAT_START_FAILED, "The triggered chat could not be started");    // No I18N
                        }
                    });
                    break;
                }
                case "startNewChatWithTriggerAttributes": {
                    final String actionName = stringArg(data, 0);
                    startWithTriggerAttributes(actionName != null ? actionName : "", stringArg(data, 1),
                            getConversationAttributes(data.optJSONObject(2)), callbackContext);
                    break;
                }
                case "getChat": {
                    final String chatId = stringArg(data, 0);
                    if (chatId == null) {
                        callbackContext.error(getErrorJson(ERROR_INVALID_ARGUMENTS, "Invalid arguments for getChat: the chat ID is missing"));    // No I18N
                        break;
                    }
                    ZohoSalesIQ.Chat.get(chatId, chatResult -> {
                        if (chatResult.isSuccess()) {
                            callbackContext.success(getAsJSONObject(chatResult.getData()));
                        } else {
                            sendError(callbackContext, chatResult.getError(), ERROR_CHAT_FETCH_FAILED, "The chat could not be fetched");    // No I18N
                        }
                    });
                    break;
                }
                case "endChat":
                    final String chatId = stringArg(data, 0);
                    if (chatId == null) {
                        callbackContext.error(getErrorJson(ERROR_INVALID_ARGUMENTS, "Invalid arguments for endChat: the chat ID is missing"));    // No I18N
                        break;
                    }
                    // endChat removes the SDK's floating views, which works only on the main thread.
                    HANDLER.post(() -> {
                        ZohoSalesIQ.Chat.endChat(chatId);
                        sendEmptyResult(callbackContext);
                    });
                    break;
                case "setChatOfflineMessage":
                    // Setting the offline-form message is an iOS-only native API
                    // (ZohoSalesIQ.Chat.setOfflineMessage(message)). The Android SDK has no
                    // equivalent, so this is a documented no-op here, as in the RN and Flutter wrappers.
                    LiveChatUtil.log("ZohoSalesIQPlugin - setOfflineMessage is not supported on Android");    // No I18N
                    break;
                case "hideChatQueueTime":
                    final boolean hideQueueTime = boolArg(data, 0, false);
                    ZohoSalesIQ.Chat.hideQueueTime(hideQueueTime);
                    break;
                case "setChatComponentVisibility":
                    final ChatComponent component = getChatComponentByName(stringArg(data, 0));
                    final boolean isVisible = boolArg(data, 1, false);
                    if (component != null) {
                        ZohoSalesIQ.Chat.setVisibility(component, isVisible);
                    } else {
                        LiveChatUtil.log("ZohoSalesIQPlugin - Invalid chat component: " + stringArg(data, 0));    // No I18N
                    }
                    break;
                default:
                    return false;
            }
            return true;
        }

        private static void isChatEnabled(CallbackContext callbackContext) {
            boolean status = ZohoSalesIQ.isSDKEnabled();
            if (callbackContext != null) {
                callbackContext.sendPluginResult(new PluginResult(PluginResult.Status.OK, status));
            }
        }

        // Chat.start(question, { customChatId, attributes }): the native overload with conversation
        // attributes returns a SalesIQConversation, so JS receives a SalesIQChatConversation.
        private static void startWithAttributes(final String question, @Nullable final String customChatId,
                                                @Nullable final SalesIQConversationAttributes attributes, final CallbackContext callbackContext) {
            ZohoSalesIQ.Chat.start(question, customChatId, attributes, conversationResult -> {
                if (conversationResult.isSuccess()) {
                    sendConversation(callbackContext, conversationResult.getData());
                } else {
                    sendError(callbackContext, conversationResult.getError(), ERROR_CHAT_START_FAILED, "The chat could not be started");    // No I18N
                }
            });
        }

        // Chat.startWithTrigger(actionName, { customChatId, attributes }): returns a SalesIQConversation.
        private static void startWithTriggerAttributes(final String actionName, @Nullable final String customChatId,
                                                       @Nullable final SalesIQConversationAttributes attributes, final CallbackContext callbackContext) {
            ZohoSalesIQ.Chat.startWithTrigger(actionName, customChatId, attributes, conversationResult -> {
                if (conversationResult.isSuccess()) {
                    sendConversation(callbackContext, conversationResult.getData());
                } else {
                    sendError(callbackContext, conversationResult.getError(), ERROR_TRIGGERED_CHAT_START_FAILED, "The triggered chat could not be started");    // No I18N
                }
            });
        }

        // Resolves the Promise with the conversation, or with no value when the SDK returns none.
        private static void sendConversation(final CallbackContext callbackContext, @Nullable final SalesIQConversation conversation) {
            if (conversation != null) {
                callbackContext.success(ZohoSalesIQCorePlugin.conversationToJson(conversation));
            } else {
                sendEmptyResult(callbackContext);
            }
        }
    }

    // Resolves with no value. callbackContext.success() would resolve with the text "OK".
    private static void sendEmptyResult(final CallbackContext callbackContext) {
        callbackContext.sendPluginResult(new PluginResult(PluginResult.Status.OK, (String) null));
    }

    // Rejects with the native error, or with the plugin's own code when the SDK gives no error.
    private static void sendError(final CallbackContext callbackContext, @Nullable final SalesIQError error,
                                  final int fallbackCode, final String fallbackMessage) {
        if (callbackContext == null) {
            return;
        }
        if (error != null) {
            callbackContext.error(getErrorJson(error.getCode(), error.getMessage() != null ? error.getMessage() : fallbackMessage));
        } else {
            callbackContext.error(getErrorJson(fallbackCode, fallbackMessage));
        }
    }

    // Builds the conversation attributes from JS. Returns null when JS passes no attributes.
    @Nullable
    private static SalesIQConversationAttributes getConversationAttributes(@Nullable final JSONObject attributesJson) {
        if (attributesJson == null) {
            return null;
        }
        return applyConversationAttributes(new SalesIQConversationAttributes.Builder(), attributesJson).build();
    }

    // Copies { name, additionalInfo, displayPicture, departments } into the builder. Each department is
    // a department name or a { id, name, communicationMode } object.
    private static SalesIQConversationAttributes.Builder applyConversationAttributes(
            final SalesIQConversationAttributes.Builder builder, final JSONObject attributesJson) {
        try {
            if (attributesJson.has("name") && !attributesJson.isNull("name")) {
                builder.setName(attributesJson.getString("name"));
            }
            if (attributesJson.has("additionalInfo") && !attributesJson.isNull("additionalInfo")) {
                builder.setAdditionalInfo(attributesJson.getString("additionalInfo"));
            }
            if (attributesJson.has("displayPicture") && !attributesJson.isNull("displayPicture")) {
                builder.setDisplayPicture(attributesJson.getString("displayPicture"));
            }
            if (attributesJson.has("departments") && !attributesJson.isNull("departments")) {
                JSONArray departmentsArray = attributesJson.getJSONArray("departments");    // No I18N
                ArrayList<SIQDepartment> departments = new ArrayList<>();
                for (int i = 0; i < departmentsArray.length(); i++) {
                    Object departmentValue = departmentsArray.opt(i);
                    if (departmentValue instanceof String) {
                        departments.add(new SIQDepartment((String) departmentValue, CommunicationMode.CHAT));
                    } else if (departmentValue instanceof JSONObject) {
                        JSONObject departmentJson = (JSONObject) departmentValue;
                        String departmentId = getStringOrNull(departmentJson.opt("id"));    // No I18N
                        String departmentName = getStringOrNull(departmentJson.opt("name"));    // No I18N
                        CommunicationMode communicationMode = parseCommunicationMode(getStringOrNull(departmentJson.opt("communicationMode")));    // No I18N
                        departments.add(new SIQDepartment(departmentId, departmentName,
                                communicationMode != null ? communicationMode : CommunicationMode.CHAT));
                    }
                }
                builder.setDepartments(departments);
            }
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
        return builder;
    }

    static class Launcher {

        // Returns null for a missing or unknown mode, so the call is ignored, as on iOS.
        private static @Nullable ZohoSalesIQ.Launcher.VisibilityMode getVisibilityMode(@Nullable final String mode) {
            if (LAUNCHER_VISIBILITY_MODE_ALWAYS.equals(mode)) {
                return ZohoSalesIQ.Launcher.VisibilityMode.ALWAYS;
            }
            if (LAUNCHER_VISIBILITY_MODE_WHEN_ACTIVE_CHAT.equals(mode)) {
                return ZohoSalesIQ.Launcher.VisibilityMode.WHEN_ACTIVE_CHAT;
            }
            if (LAUNCHER_VISIBILITY_MODE_NEVER.equals(mode)) {
                return ZohoSalesIQ.Launcher.VisibilityMode.NEVER;
            }
            return null;
        }

        /**
         * Handles the launcher actions routed here by {@link #execute}; returns false for an unknown action.
         */
        public static boolean handleMethodCalls(final String action, final JSONArray data, final CallbackContext callbackContext) {
            switch (action) {
                case "setLauncherVisibilityMode": {
                    ZohoSalesIQ.Launcher.VisibilityMode mode = getVisibilityMode(stringArg(data, 0));
                    if (mode != null) {
                        ZohoSalesIQ.Launcher.show(mode);
                    }
                    break;
                }
                case "setVisibilityModeToCustomLauncher": {
                    ZohoSalesIQ.Launcher.VisibilityMode mode = getVisibilityMode(stringArg(data, 0));
                    if (mode != null) {
                        ZohoSalesIQ.Launcher.setVisibilityModeToCustomLauncher(mode);
                    }
                    break;
                }
                case "enableLauncherDragToDismiss":
                    ZohoSalesIQ.Launcher.enableDragToDismiss(boolArg(data, 0, false));
                    break;
                case "setLauncherMinimumPressDuration":
                    ZohoSalesIQ.Launcher.setMinimumPressDuration(intArg(data, 0, 0));
                    break;
                default:
                    return false;
            }
            return true;
        }
    }

    // The SDK is initialized on the main thread, as a native app does in Application.onCreate(). Its
    // initialization starts the calls library and the floating views, and cancels an initialization
    // that is still running, so it must not run on two threads at once.
    private void init(@Nullable final String appKey, @Nullable final String accessKey,
                      final CallbackContext callbackContext) {
        final Application context = this.cordova.getActivity().getApplication();
        HANDLER.post(() -> {
            // The SDK listeners are already registered in pluginInitialize (registerCallbacks).
            initSalesIQ(context, appKey, accessKey, callbackContext);
        });
    }

    // Runs on the main thread, as init() does.
    private void initialize(@Nullable final JSONObject configuration, final CallbackContext callbackContext) {
        if (configuration == null) {
            callbackContext.error(getErrorJson(ERROR_INVALID_CONFIGURATION, "The initialize() configuration is missing"));    //No I18N
            return;
        }
        final Application application = this.cordova.getActivity().getApplication();
        final Activity activity = this.cordova.getActivity();
        HANDLER.post(() -> {
            try {
                String appKey = textOrNull(configuration.opt("appKey"));    // No I18N
                String accessKey = textOrNull(configuration.opt("accessKey"));    // No I18N
                if (application == null) {
                    callbackContext.error(getErrorJson(ERROR_NO_APPLICATION, "The SDK could not be initialized because the application is not available yet. Call initialize() after the deviceready event."));    //No I18N
                    return;
                }
                // SalesIQConfiguration.Builder takes no null key, and build() throws on an empty key.
                if (appKey == null || appKey.isEmpty() || accessKey == null || accessKey.isEmpty()) {
                    callbackContext.error(getErrorJson(ERROR_APP_KEY_EMPTY, "App and access key must not be empty"));    //No I18N
                    return;
                }
                SalesIQConfiguration.Builder configurationBuilder = new SalesIQConfiguration.Builder(appKey, accessKey);

                if (configuration.has("androidCallViewMode") && !configuration.isNull("androidCallViewMode")) {
                    String viewMode = configuration.getString("androidCallViewMode");
                    if ("BANNER".equals(viewMode)) {
                        configurationBuilder.setCallViewMode(SalesIQConfiguration.SalesIQCallViewMode.BANNER);
                    } else if ("FLOATING".equals(viewMode)) {
                        configurationBuilder.setCallViewMode(SalesIQConfiguration.SalesIQCallViewMode.FLOATING);
                    }
                }

                ZohoSalesIQ.setPlatformName("Cordova-Android");    // No I18N

                // auth/userId are intentionally NOT handled at initialize — a dedicated
                // authentication API will handle registered-visitor identity (mirrors RN/Flutter).

                String regularFontPath = null;
                String mediumFontPath = null;
                if (configuration.has("fonts") && !configuration.isNull("fonts")) {
                    JSONObject fonts = configuration.getJSONObject("fonts");
                    if (fonts.has("regular") && !fonts.isNull("regular")) {
                        JSONObject regular = fonts.getJSONObject("regular");
                        if (regular.has("path") && !regular.isNull("path")) {
                            String path = regular.getString("path");
                            if (!path.isEmpty()) {
                                regularFontPath = path;
                            }
                        }
                    }
                    if (fonts.has("medium") && !fonts.isNull("medium")) {
                        JSONObject medium = fonts.getJSONObject("medium");
                        if (medium.has("path") && !medium.isNull("path")) {
                            String path = medium.getString("path");
                            if (!path.isEmpty()) {
                                mediumFontPath = path;
                            }
                        }
                    }
                }
                // Fall back to a font set earlier via setCustomFont() (mirrors Flutter/RN).
                if (regularFontPath == null) {
                    regularFontPath = customRegularFontPath;
                }
                if (mediumFontPath == null) {
                    mediumFontPath = customMediumFontPath;
                }
                if (regularFontPath != null && !regularFontPath.isEmpty()) {
                    configurationBuilder.setFont(Fonts.REGULAR, regularFontPath);
                }
                if (mediumFontPath != null && !mediumFontPath.isEmpty()) {
                    configurationBuilder.setFont(Fonts.MEDIUM, mediumFontPath);
                }

                SalesIQConfiguration salesIQConfiguration = configurationBuilder.build();
                ZohoSalesIQ.initialize(application, salesIQConfiguration, result -> {
                    if (result.isSuccess()) {
                        if (fcmToken != null) {
                            ZohoSalesIQ.Notification.enablePush(fcmToken, Boolean.TRUE.equals(isTestDevice));
                        }
                        if (activity != null) {
                            LauncherUtil.refreshLauncher();
                        }
                        callbackContext.success();
                    } else {
                        sendError(callbackContext, result.getError(), ERROR_INITIALIZATION_FAILED, "The SDK could not be initialized");    //No I18N
                    }
                });
            } catch (Throwable e) {
                LiveChatUtil.log(e);
                callbackContext.error(getErrorJson(ERROR_INVALID_CONFIGURATION, "The initialize() configuration is not valid: " + e.getMessage()));    //No I18N
            }
        });
    }

    private static PresentOptions.ConversationsListFilter parseConversationFilter(@Nullable String value) {
        if ("ongoing".equals(value)) {
            return PresentOptions.ConversationsListFilter.ONGOING;
        }
        if ("ended".equals(value)) {
            return PresentOptions.ConversationsListFilter.ENDED;
        }
        return PresentOptions.ConversationsListFilter.ALL;
    }

    private static PresentOptions.ConversationList parseConversationList(@Nullable JSONObject list) throws JSONException {
        String type = (list != null && list.has("type") && !list.isNull("type")) ? list.getString("type") : "all";
        PresentOptions.ConversationsListFilter filter = parseConversationFilter(
                (list != null && list.has("filter") && !list.isNull("filter")) ? list.getString("filter") : null);
        if ("chat".equals(type)) {
            return new PresentOptions.ConversationList.Chat(filter);
        }
        if ("call".equals(type)) {
            return new PresentOptions.ConversationList.Call(filter);
        }
        if ("none".equals(type)) {
            return PresentOptions.ConversationList.None;
        }
        return new PresentOptions.ConversationList.All(filter);
    }

    private static @Nullable PresentOptions.Screen.Conversation.SessionType parseSessionType(@Nullable String value) {
        if ("chat".equals(value)) {
            return PresentOptions.Screen.Conversation.SessionType.CHAT;
        }
        if ("call".equals(value)) {
            return PresentOptions.Screen.Conversation.SessionType.CALL;
        }
        return null;
    }

    private static PresentOptions.Screen.Conversation.SessionBehavior parseSessionBehavior(@Nullable JSONObject behavior) throws JSONException {
        PresentOptions.Screen.Conversation.SessionType sessionType = parseSessionType(
                (behavior != null && behavior.has("sessionType") && !behavior.isNull("sessionType")) ? behavior.getString("sessionType") : null);
        if (sessionType == null) {
            sessionType = PresentOptions.Screen.Conversation.SessionType.CHAT;
        }
        String type = (behavior != null && behavior.has("type") && !behavior.isNull("type")) ? behavior.getString("type") : null;
        if ("alwaysNew".equals(type)) {
            return new PresentOptions.Screen.Conversation.SessionBehavior.AlwaysNew(sessionType);
        }
        if ("continueOrNew".equals(type)) {
            return new PresentOptions.Screen.Conversation.SessionBehavior.ContinueOrNew(sessionType);
        }
        return PresentOptions.Screen.Conversation.SessionBehavior.None.INSTANCE;
    }

    // Presents the SDK UI. A null or empty screen opens the default UI, so present() and show() need
    // no arguments.
    private void presentSDK(@Nullable final JSONObject screen, final boolean showHomepage, final CallbackContext callbackContext) {
        try {
            String screenType = (screen != null && screen.has("screenType") && !screen.isNull("screenType")) ? screen.getString("screenType") : null;    // No I18N
            if (screenType == null) {
                ZohoSalesIQ.present(null, result -> {
                    if (result.isSuccess()) {
                        callbackContext.sendPluginResult(new PluginResult(PluginResult.Status.OK, true));
                    } else {
                        sendError(callbackContext, result.getError(), ERROR_PRESENT_FAILED, "The SDK UI could not be presented");    //No I18N
                    }
                });
                return;
            }
            PresentOptions.Screen siqScreen;
            if ("conversation".equals(screenType)) {
                String id = (screen.has("id") && !screen.isNull("id")) ? screen.getString("id") : null;
                JSONObject listMap = screen.has("list") ? screen.optJSONObject("list") : null;
                JSONObject sessionBehaviorMap = screen.has("sessionBehavior") ? screen.optJSONObject("sessionBehavior") : null;
                String sessionTypeStr = (screen.has("sessionType") && !screen.isNull("sessionType")) ? screen.getString("sessionType") : null;

                PresentOptions.ConversationList conversationList = parseConversationList(listMap);
                PresentOptions.Screen.Conversation.SessionBehavior sessionBehavior = parseSessionBehavior(sessionBehaviorMap);
                PresentOptions.Screen.Conversation.SessionType sessionType = parseSessionType(sessionTypeStr);

                if (id != null) {
                    siqScreen = new PresentOptions.Screen.Conversation(id, sessionType != null ? sessionType : PresentOptions.Screen.Conversation.SessionType.CHAT, conversationList);
                } else {
                    siqScreen = new PresentOptions.Screen.Conversation(conversationList, sessionBehavior);
                }
            } else if ("knowledgeBase".equals(screenType)) {
                String id = (screen.has("id") && !screen.isNull("id")) ? screen.getString("id") : null;
                String kbType = (screen.has("resourceType") && !screen.isNull("resourceType")) ? screen.getString("resourceType") : null;    // No I18N
                PresentOptions.Screen.KnowledgeBase.ResourceType kbResourceType = PresentOptions.Screen.KnowledgeBase.ResourceType.ARTICLES;
                if ("faqs".equals(kbType)) {    // No I18N
                    kbResourceType = PresentOptions.Screen.KnowledgeBase.ResourceType.FAQ;
                } else if ("both".equals(kbType)) {    // No I18N
                    kbResourceType = PresentOptions.Screen.KnowledgeBase.ResourceType.BOTH;
                }
                siqScreen = new PresentOptions.Screen.KnowledgeBase(kbResourceType, id);
            } else {
                callbackContext.error(getErrorJson(ERROR_UNKNOWN_SCREEN, "Unknown screenType: " + screenType));    //No I18N
                return;
            }

            PresentOptions presentOptions = new PresentOptions(siqScreen, showHomepage);
            ZohoSalesIQ.present(presentOptions, result -> {
                if (result.isSuccess()) {
                    callbackContext.sendPluginResult(new PluginResult(PluginResult.Status.OK, true));
                } else {
                    sendError(callbackContext, result.getError(), ERROR_PRESENT_FAILED, "The SDK UI could not be presented");    //No I18N
                }
            });
        } catch (Throwable e) {
            LiveChatUtil.log(e);
            callbackContext.error(getErrorJson(ERROR_INVALID_ARGUMENTS, "Invalid arguments for present: " + e.getMessage()));    //No I18N
        }
    }

    private void enableScreenshotOption() {
        ZohoSalesIQ.Chat.setVisibility(ChatComponent.screenshot, true);
    }

    private void disableScreenshotOption() {
        ZohoSalesIQ.Chat.setVisibility(ChatComponent.screenshot, false);
    }

    private void enablePreChatForms() {
        ZohoSalesIQ.Chat.setVisibility(ChatComponent.prechatForm, true);
    }

    private void disablePreChatForms() {
        ZohoSalesIQ.Chat.setVisibility(ChatComponent.prechatForm, false);
    }

    private void setVisitorNameVisibility(final boolean visibility) {
        ZohoSalesIQ.Chat.setVisibility(ChatComponent.visitorName, visibility);
    }

    // Chat.setTitle(online, offline) always sends both titles. The deprecated flat setChatTitle(title)
    // sends one, which sets only the online title.
    private void setChatTitle(final JSONArray data) throws JSONException {
        // A JS null arrives as JSONObject.NULL: map it to "" so the SDK shows its default title for
        // that state (never the literal "null"), matching the React Native bridge's orEmpty().
        final String title = data.isNull(0) ? "" : data.get(0).toString();
        final String offline = data.length() > 1 ? (data.isNull(1) ? "" : data.get(1).toString()) : null;
        if (offline != null) {
            ZohoSalesIQ.Chat.setTitle(title, offline);
        } else {
            //noinspection deprecation
            ZohoSalesIQ.Chat.setTitle(title);
        }
    }

    private void setLanguage(@Nullable final String code) {
        if (code == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setLanguage called without a language code");    // No I18N
            return;
        }
        ZohoSalesIQ.Chat.setLanguage(code);
    }

    // A missing department clears it, as on iOS.
    private void setDepartment(@Nullable final String department) {
        ZohoSalesIQ.Chat.setDepartment(department);
    }

    // A missing list clears the departments, and entries that are not text are skipped, as on iOS.
    private void setDepartments(@Nullable final JSONArray department) {
        final ArrayList<String> departmentList = new ArrayList<>();
        if (department != null) {
            for (int i = 0; i < department.length(); i++) {
                String name = textOrNull(department.opt(i));
                if (name != null) {
                    departmentList.add(name);
                }
            }
        }
        ZohoSalesIQ.Chat.setDepartments(departmentList);
    }

    private void setOperatorEmail(@Nullable final String email) {
        if (email == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setOperatorEmail called without an email address");    // No I18N
            return;
        }
        try {
            ZohoSalesIQ.Chat.setOperatorEmail(email);
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
    }

    private void showOperatorImageInChat(final Boolean visible) {
        ZohoSalesIQ.Chat.setVisibility(ChatComponent.operatorImage, visible);
    }

    private void setFeedbackVisibility(final Boolean visible) {
        ZohoSalesIQ.Chat.setVisibility(ChatComponent.feedback, visible);
    }

    private void setRatingVisibility(final Boolean visible) {
        ZohoSalesIQ.Chat.setVisibility(ChatComponent.rating, visible);
    }

    private void showOperatorImageInLauncher(final Boolean show) {
        Activity activity = cordova.getActivity();
        if (activity != null) {
            ZohoSalesIQ.Chat.showOperatorImageInLauncher(show);
        }
    }

    // ZohoSalesIQ.Chat.show() no longer exists as of the mobilisten 9.x major release.
    // present()/Launcher.show()/Chat.start() are the new lower-level building blocks that
    // replace it, but there is no 1:1 mapping — removed entirely rather than reinvented (user-decided).


    // ZohoSalesIQ.Chat.openNewChat() no longer exists as of the mobilisten 9.x major release.
    // present()/Launcher.show()/Chat.start() are the new lower-level building blocks that
    // replace it, but there is no 1:1 mapping — removed entirely rather than reinvented (user-decided).

    private void showOfflineMessage(final Boolean show) {
        ZohoSalesIQ.Chat.showOfflineMessage(show);
    }

    /**
     * Accepts an action that only the iOS bridge implements.
     *
     * @param action          The name of the iOS-only action.
     * @param callbackContext The callback of the call. Only writeLogForiOS returns a Promise in
     *                        JavaScript. It is rejected, so the app knows that no log was written.
     */
    private static void acceptIOSOnlyAction(String action, CallbackContext callbackContext) {
        if (action.equals("setPlatform")) {
            // Android sets the platform name ("Cordova-Android") natively during initialization.
            return;
        }
        LiveChatUtil.log("ZohoSalesIQPlugin - " + action + " is not supported on Android");    // No I18N
        if (action.equals("writeLogForiOS")) {
            callbackContext.error(getErrorJson(ERROR_NOT_SUPPORTED_ON_ANDROID, "writeLogForiOS is supported only on iOS"));    // No I18N
        }
    }

    // iOS only: the Android SDK handles notification taps and actions itself. The call resolves, as a
    // completion with no result does on the other platform (ADR-013).
    private void handlePushNotificationAction(final CallbackContext callbackContext) {
        LiveChatUtil.log("ZohoSalesIQPlugin - handlePushNotificationAction is not supported on Android");    // No I18N
        callbackContext.success();
    }

    private void reRegisterPush() {
        // iOS only: re-registers the device for push via ZohoSalesIQ.reregisterPushNotification().
        // The Android native SDK has no equivalent API, so this is a no-op here (mirrors the
        // Flutter/RN Android wrappers).
        LiveChatUtil.log("ZohoSalesIQPlugin - reRegisterPush is not supported on Android");    // No I18N
    }

    private void setCustomFont(final JSONObject font) {
        // Stash the font paths so initialize() can apply them (the pinned Android SDK has no runtime
        // font setter; fonts are applied through SalesIQConfiguration.Builder.setFont at init).
        // Mirrors the Flutter/RN wrappers' setCustomFont, which store a Font and apply it at init.
        String regularPath = null;
        String mediumPath = null;
        if (font != null) {
            try {
                if (font.has("regular") && !font.isNull("regular")) {
                    JSONObject regular = font.getJSONObject("regular");
                    if (regular.has("path") && !regular.isNull("path")) {
                        String path = regular.getString("path");
                        if (!path.isEmpty()) {
                            regularPath = path;
                        }
                    }
                }
                if (font.has("medium") && !font.isNull("medium")) {
                    JSONObject medium = font.getJSONObject("medium");
                    if (medium.has("path") && !medium.isNull("path")) {
                        String path = medium.getString("path");
                        if (!path.isEmpty()) {
                            mediumPath = path;
                        }
                    }
                }
            } catch (Throwable e) {
                LiveChatUtil.log(e);
            }
        }
        customRegularFontPath = regularPath;
        customMediumFontPath = mediumPath;
    }

    // ZohoSalesIQ.showLauncher(boolean) no longer exists as of the mobilisten 9.x major release.
    // present()/Launcher.show()/Chat.start() are the new lower-level building blocks that
    // replace it, but there is no 1:1 mapping — removed entirely rather than reinvented (user-decided).

    private void setVisitorName(@Nullable final String name) {
        if (name == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setVisitorName called without a name");    // No I18N
            return;
        }
        ZohoSalesIQ.Visitor.setName(name);
    }

    private void setVisitorEmail(@Nullable final String email) {
        if (email == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setVisitorEmail called without an email address");    // No I18N
            return;
        }
        ZohoSalesIQ.Visitor.setEmail(email);
    }

    private void setVisitorContactNumber(@Nullable final String number) {
        if (number == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setVisitorContactNumber called without a number");    // No I18N
            return;
        }
        ZohoSalesIQ.Visitor.setContactNumber(number);
    }

    private void setVisitorAddInfo(@Nullable final String key, @Nullable final String value) {
        if (key == null || value == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setVisitorAddInfo called without a key or a value");    // No I18N
            return;
        }
        ZohoSalesIQ.Visitor.addInfo(key, value);
    }

    private void setQuestion(@Nullable final String question) {
        if (question == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setQuestion called without a question");    // No I18N
            return;
        }
        ZohoSalesIQ.Chat.setQuestion(question);
    }

    private void setConversationVisibility(final Boolean visible) {
        ZohoSalesIQ.Conversation.setVisibility(visible);
    }

    private void setConversationListTitle(@Nullable final String title) {
        if (title == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setConversationListTitle called without a title");    // No I18N
            return;
        }
        ZohoSalesIQ.Conversation.setTitle(title);
    }

    private void setAttributes(@Nullable final JSONObject attributesJson) {
        if (attributesJson == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setAttributes called without attributes");    // No I18N
            return;
        }
        ZohoSalesIQ.Conversation.setAttributes(builder -> applyConversationAttributes(builder, attributesJson));
    }

    private void fetchDepartments(final CallbackContext callbackContext) {
        ZohoSalesIQ.Conversation.getDepartments(result -> {
            if (result.isSuccess()) {
                List<SIQDepartment> departments = result.getData();
                ArrayList<HashMap> array = new ArrayList<>();
                if (departments != null) {
                    for (SIQDepartment department : departments) {
                        array.add(getDepartmentMapObject(department));
                    }
                }
                callbackContext.success(new JSONArray(array));
            } else {
                sendError(callbackContext, result.getError(), ERROR_DEPARTMENTS_FETCH_FAILED, "The departments could not be fetched");    //No I18N
            }
        });
    }

    // Each field is read on its own, so a field of the wrong type is skipped and the rest are still
    // sent, as on iOS.
    private void updateProfile(@Nullable final JSONObject profile) {
        if (profile == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - updateProfile called without a profile");    // No I18N
            return;
        }
        SalesIQVisitorProfile siqProfile = new SalesIQVisitorProfile();
        String salutation = textOrNull(profile.opt("salutation"));    // No I18N
        if (salutation != null) {
            switch (salutation.toLowerCase(Locale.ROOT)) {
                case "mr":
                    siqProfile.setSalutation(SalesIQVisitorProfile.Salutation.Mr);
                    break;
                case "ms":
                    siqProfile.setSalutation(SalesIQVisitorProfile.Salutation.Ms);
                    break;
                case "mrs":
                    siqProfile.setSalutation(SalesIQVisitorProfile.Salutation.Mrs);
                    break;
                case "dr":
                    siqProfile.setSalutation(SalesIQVisitorProfile.Salutation.Dr);
                    break;
                case "prof":
                    siqProfile.setSalutation(SalesIQVisitorProfile.Salutation.Prof);
                    break;
                default:
                    siqProfile.setSalutation(SalesIQVisitorProfile.Salutation.None);
                    break;
            }
        }
        String firstName = textOrNull(profile.opt("firstName"));    // No I18N
        if (firstName != null) {
            siqProfile.setFirstName(firstName);
        }
        String lastName = textOrNull(profile.opt("lastName"));    // No I18N
        if (lastName != null) {
            siqProfile.setLastName(lastName);
        }
        String email = textOrNull(profile.opt("emailID"));    // No I18N
        if (email != null) {
            siqProfile.setEmail(email);
        }
        JSONObject phone = profile.optJSONObject("phone");    // No I18N
        if (phone != null) {
            String code = textOrNull(phone.opt("code"));    // No I18N
            String number = textOrNull(phone.opt("number"));    // No I18N
            if ((code != null && !code.isEmpty()) || (number != null && !number.isEmpty())) {
                siqProfile.setPhoneNumber(new SalesIQVisitorProfile.PhoneNumber(code != null ? code : "", number != null ? number : ""));
            }
        }
        JSONObject customInfo = profile.optJSONObject("customInfo");    // No I18N
        if (customInfo != null) {
            siqProfile.setCustomInfo(new HashMap<>(toStringMap(customInfo)));
        }
        JSONObject location = profile.optJSONObject("location");    // No I18N
        if (location != null) {
            siqProfile.setLocation(getVisitorLocation(location));
        }
        ZohoSalesIQ.Visitor.updateProfile(siqProfile);
    }

    // Reads a visitor location. Fields that are missing, null, or of the wrong type are left out.
    private static SIQVisitorLocation getVisitorLocation(final JSONObject location) {
        SIQVisitorLocation siqVisitorLocation = new SIQVisitorLocation();
        String countryCode = textOrNull(location.opt("countryCode"));    // No I18N
        if (countryCode != null) {
            siqVisitorLocation.setCountryCode(countryCode);
        }
        String city = textOrNull(location.opt("city"));    // No I18N
        if (city != null) {
            siqVisitorLocation.setCity(city);
        }
        String zipCode = textOrNull(location.opt("zipCode"));    // No I18N
        if (zipCode != null) {
            siqVisitorLocation.setZipCode(zipCode);
        }
        String state = textOrNull(location.opt("state"));    // No I18N
        if (state != null) {
            siqVisitorLocation.setState(state);
        }
        String country = textOrNull(location.opt("country"));    // No I18N
        if (country != null) {
            siqVisitorLocation.setCountry(country);
        }
        Double latitude = toDoubleOrNull(location.opt("latitude"));    // No I18N
        if (latitude != null) {
            siqVisitorLocation.setLatitude(latitude);
        }
        Double longitude = toDoubleOrNull(location.opt("longitude"));    // No I18N
        if (longitude != null) {
            siqVisitorLocation.setLongitude(longitude);
        }
        return siqVisitorLocation;
    }

    private void getCommunicationMode(final CallbackContext callbackContext) {
        Object communicationMode = ZohoSalesIQ.getCommunicationMode();
        if (communicationMode != null) {
            callbackContext.success(communicationMode.toString());
        } else {
            callbackContext.error(getErrorJson(ERROR_NO_COMMUNICATION_MODE, "No communication mode found"));    //No I18N
        }
    }

    private void setThemeSource(@Nullable final String source) {
        if ("portal".equals(source)) {
            ZohoSalesIQ.setThemeSource(ZohoSalesIQ.ThemeSource.SalesIQPortalConfiguration);
        } else if ("sdk".equals(source)) {
            ZohoSalesIQ.setThemeSource(ZohoSalesIQ.ThemeSource.SdkConfiguration);
        }
    }

    private void setUriScheme(@Nullable final JSONObject schemeMap) {
        if (schemeMap == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setUriScheme called without a scheme configuration");    // No I18N
            return;
        }
        try {
            String scheme = (schemeMap.has("scheme") && !schemeMap.isNull("scheme")) ? schemeMap.getString("scheme") : null;
            if (scheme == null || scheme.isEmpty()) {
                LiveChatUtil.log("ZohoSalesIQPlugin - setUriScheme called without a scheme");    //No I18N
                return;
            }
            SalesIQUriScheme uriScheme = new SalesIQUriScheme(scheme);
            if (schemeMap.has("hosts") && !schemeMap.isNull("hosts")) {
                JSONArray hostsArray = schemeMap.getJSONArray("hosts");
                String[] hosts = new String[hostsArray.length()];
                for (int i = 0; i < hostsArray.length(); i++) {
                    hosts[i] = hostsArray.getString(i);
                }
                if (hosts.length > 0) {
                    uriScheme.addHosts(hosts);
                }
            }
            if (schemeMap.has("paths") && !schemeMap.isNull("paths")) {
                JSONArray pathsArray = schemeMap.getJSONArray("paths");
                for (int i = 0; i < pathsArray.length(); i++) {
                    JSONObject pathMap = pathsArray.getJSONObject(i);
                    String value = pathMap.has("value") ? pathMap.getString("value") : null;
                    String pathType = pathMap.has("type") ? pathMap.getString("type") : null;
                    if (value == null || pathType == null) {
                        continue;
                    }
                    SalesIQUriScheme.PathMatcher matcher = null;
                    switch (pathType) {
                        case "exact":
                            matcher = new SalesIQUriScheme.PathMatcher.Exact(value);
                            break;
                        case "prefix":
                            matcher = new SalesIQUriScheme.PathMatcher.Prefix(value);
                            break;
                        case "suffix":
                            matcher = new SalesIQUriScheme.PathMatcher.Suffix(value);
                            break;
                        case "pattern":
                            matcher = new SalesIQUriScheme.PathMatcher.Pattern(value);
                            break;
                    }
                    if (matcher != null) {
                        uriScheme.addPaths(matcher);
                    }
                }
            }
            ZohoSalesIQ.setUriScheme(uriScheme);
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
    }

    // A missing ID sets an empty one, as on iOS.
    private void setSessionId(@Nullable final String id) {
        ZohoSalesIQ.setSessionID(id != null ? id : "");
    }

    // Applies a configuration flag from updateConfiguration(key, value). The JS keys are the same as
    // in the iOS plugin and the React Native wrapper. Each Android key maps to a typed option of the
    // native SDK. The iOS-only keys are logged and ignored. Any other key is written as a system
    // property, because the native SDK still reads its legacy keys from the system properties.
    private void updateConfiguration(@Nullable final String key, @Nullable final JSONObject config) {
        if (key == null || config == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - updateConfiguration called without a key or a configuration");    // No I18N
            return;
        }
        try {
            String type = config.optString("type", "");    // No I18N
            Object value;
            if ("boolean".equals(type)) {
                value = config.getBoolean("value");    // No I18N
            } else if ("string".equals(type)) {
                value = config.getString("value");
            } else if ("number".equals(type)) {
                value = config.getDouble("value");    // No I18N
            } else {
                LiveChatUtil.log("ZohoSalesIQPlugin - Invalid configuration type: " + type);    //No I18N
                return;
            }
            applyConfiguration(key, value);
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
    }

    private static void applyConfiguration(final String key, final Object value) {
        switch (key) {
            case "NeutralRatingDisabled":
                ZohoSalesIQ.setConfig(new SalesIQConfig.BinaryRating(toBoolean(value)));
                break;
            case "ChatBotCarousalCardPropertiesOrientation":
                ZohoSalesIQ.setConfig(new SalesIQConfig.CarouselCardOrientation(String.valueOf(value).toLowerCase()));
                break;
            case "ChatBotCarousalCardImageVisibility":
                ZohoSalesIQ.setConfig(new SalesIQConfig.CarouselCardImageVisibility(toBoolean(value)));
                break;
            case "ChatFallbackDepartmentsOnReopenIfOffline":
                ZohoSalesIQ.setConfig(new SalesIQConfig.FallbackDepartmentsOnReopenIfOffline(toBoolean(value)));
                break;
            case "BypassCreditCardMaskingConsent":
                ZohoSalesIQ.setConfig(new SalesIQConfig.BypassCreditCardMaskingConsent(toBoolean(value)));
                break;
            case "IncludeVisitorInfoWithDisplayFields":
                ZohoSalesIQ.setConfig(new SalesIQConfig.IncludeVisitorInfoWithDisplayFields(toBoolean(value)));
                break;
            case "EnableHomePageBackStackForChatInitiation":
                ZohoSalesIQ.setConfig(new SalesIQConfig.EnableHomePageBackStackForChatInitiation(toBoolean(value)));
                break;
            case "SecretFieldsProviderTimeout":
                ZohoSalesIQ.setTimeout(SalesIQTimeoutType.SECRET_FIELDS, toLong(value));
                break;
            case "DisplayFieldsProviderTimeout":
                ZohoSalesIQ.setTimeout(SalesIQTimeoutType.DISPLAY_FIELDS, toLong(value));
                break;
            case "ConnectionUIDelayDuration":
                ZohoSalesIQ.setConfig(new SalesIQConfig.ConnectionUIDelayDuration(toLong(value)));
                break;
            case "StopAVLibraryInitialization":
                ZohoSalesIQ.setConfig(new SalesIQConfig.StopAVLibraryInitialization(toBoolean(value)));
                break;
            case "FeedbackCardsDeletionExpiryDuration":
                ZohoSalesIQ.setConfig(new SalesIQConfig.FeedbackCardsDeletionExpiryDuration(toLong(value)));
                break;
            case "ReplyEnabled":
                ZohoSalesIQ.setConfig(new SalesIQConfig.ReplyEnabled(toBoolean(value)));
                break;
            case "AllowTriggersInsideSDKChatWidget":
                ZohoSalesIQ.setConfig(new SalesIQConfig.AllowTriggersInsideSDKChatWidget(toBoolean(value)));
                break;
            case "TrackStorageSpace":
            case "TrackAppInstalledTime":
            case "TrackAppUpdatedTime":
            case "ShowEndSessionInInAppNotification":
                LiveChatUtil.log("ZohoSalesIQPlugin - " + key + " is supported only on iOS");    //No I18N
                break;
            default:
                LiveChatUtil.log("ZohoSalesIQPlugin - " + key + " is not a known configuration key. It is written as a system property.");    //No I18N
                System.setProperty(key, value instanceof Double && ((Double) value) % 1 == 0
                        ? String.valueOf(((Double) value).longValue()) : String.valueOf(value));
                break;
        }
    }

    private static boolean toBoolean(final Object value) {
        if (value instanceof Boolean) {
            return (Boolean) value;
        }
        if (value instanceof Number) {
            return ((Number) value).intValue() != 0;
        }
        return Boolean.parseBoolean(String.valueOf(value));
    }

    private void setTimeout(@Nullable final String type, @Nullable final Object millis) {
        if (!(millis instanceof Number)) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setTimeout called without a time in milliseconds");    // No I18N
            return;
        }
        if ("SECRET_FIELDS".equals(type)) {    // No I18N
            ZohoSalesIQ.setTimeout(SalesIQTimeoutType.SECRET_FIELDS, ((Number) millis).longValue());
        } else if ("DISPLAY_FIELDS".equals(type)) {    // No I18N
            ZohoSalesIQ.setTimeout(SalesIQTimeoutType.DISPLAY_FIELDS, ((Number) millis).longValue());
        } else {
            LiveChatUtil.log("ZohoSalesIQPlugin - setTimeout called with an unknown type: " + type);    // No I18N
        }
    }

    private static long toLong(final Object value) {
        if (value instanceof Number) {
            return ((Number) value).longValue();
        }
        try {
            return Long.parseLong(String.valueOf(value));
        } catch (Throwable e) {
            LiveChatUtil.log(e);
            return 0L;
        }
    }

    private void disablePush() {
        ZohoSalesIQ.Notification.disablePush();
    }

    // The SDK reads every push value as text, so the values are sent as text, as for isSDKMessage.
    // The SDK reads and writes its database for each message, so this runs on a Cordova thread.
    private void processNotificationMessage(@Nullable final JSONObject extras) {
        if (extras == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - processNotificationMessage called without a payload");    // No I18N
            return;
        }
        cordova.getThreadPool().execute(() -> {
            try {
                HashMap<String, Object> map = new HashMap<>(toStringMap(extras));
                Context context = this.cordova.getActivity() != null ? this.cordova.getActivity().getApplicationContext() : null;
                if (context != null) {
                    ZohoSalesIQ.Notification.handle(context, map);
                }
            } catch (Throwable e) {
                LiveChatUtil.log(e);
            }
        });
    }

    // The SDK reads the count from its database, so this runs on a Cordova thread. The JavaScript call
    // does not wait for the database.
    private void getBadgeCount(final CallbackContext callbackContext) {
        cordova.getThreadPool().execute(() -> {
            int count = 0;
            try {
                count = ZohoSalesIQ.Notification.getBadgeCount();
            } catch (Throwable e) {
                LiveChatUtil.log(e);
            }
            callbackContext.success(count);
        });
    }

    private static @Nullable ChatComponent getChatComponentByName(String name) {
        if (name == null) {
            return null;
        }
        switch (name) {
            case "OPERATOR_IMAGE":
                return ChatComponent.operatorImage;
            case "RATING":
                return ChatComponent.rating;
            case "FEEDBACK":
                return ChatComponent.feedback;
            case "SCREENSHOT":
                return ChatComponent.screenshot;
            case "PRE_CHAT_FORM":
                return ChatComponent.prechatForm;
            case "VISITOR_NAME":
                return ChatComponent.visitorName;
            case "EMAIL_TRANSCRIPT":
                return ChatComponent.emailTranscript;
            case "FILE_SHARE":
                return ChatComponent.fileShare;
            // MEDIA_CAPTURE is deprecated in favor of TAKE_PHOTO/RECORD_VIDEO/MEDIA_LIBRARY;
            // mapped to takePhoto for backward compatibility.
            case "MEDIA_CAPTURE":
                return ChatComponent.takePhoto;
            case "TAKE_PHOTO":
                return ChatComponent.takePhoto;
            case "RECORD_VIDEO":
                return ChatComponent.recordVideo;
            case "MEDIA_LIBRARY":
                return ChatComponent.gallery;
            case "END":
                return ChatComponent.end;
            case "END_WHEN_IN_QUEUE":
                return ChatComponent.endWhenInQueue;
            case "END_WHEN_BOT_CONNECTED":
                return ChatComponent.endWhenBotConnected;
            case "END_WHEN_OPERATOR_CONNECTED":
                return ChatComponent.endWhenOperatorConnected;
            case "REOPEN":
                return ChatComponent.reopen;
            case "CALL":
                return ChatComponent.call;
            case "FILE_SHARING_WHEN_BOT_CONNECTED":
                return ChatComponent.fileSharingWhenBotConnected;
            case "VOICE_NOTE_WHEN_BOT_CONNECTED":
                return ChatComponent.voiceNoteWhenBotConnected;
            default:
                return null;
        }
    }

    private static @Nullable CommunicationMode parseCommunicationMode(@Nullable String mode) {
        if (mode == null) {
            return null;
        }
        try {
            return CommunicationMode.valueOf(mode);
        } catch (Throwable e) {
            return CommunicationMode.CHAT;
        }
    }

    private void setHomepageEnabled(final boolean enabled) {
        ZohoSalesIQ.Homepage.setEnabled(enabled);
    }

    private void setHomepageWidgetVisibility(final String widget, final boolean visible) {
        ZohoSalesIQ.Homepage.Widget widgetType = null;
        if ("HOMEPAGE_WIDGET_CHAT".equals(widget)) {
            widgetType = ZohoSalesIQ.Homepage.Widget.CHAT;
        } else if ("HOMEPAGE_WIDGET_CALL".equals(widget)) {
            widgetType = ZohoSalesIQ.Homepage.Widget.CALL;
        } else if ("HOMEPAGE_WIDGET_ARTICLES".equals(widget)) {
            widgetType = ZohoSalesIQ.Homepage.Widget.ARTICLES;
        } else if ("HOMEPAGE_WIDGET_FAQS".equals(widget)) {
            widgetType = ZohoSalesIQ.Homepage.Widget.FAQS;
        } else if ("HOMEPAGE_WIDGET_PREVIOUS_CONVERSATION".equals(widget)) {
            widgetType = ZohoSalesIQ.Homepage.Widget.PREVIOUS_CONVERSATIONS;
        } else if ("HOMEPAGE_WIDGET_IMAGE_CARD".equals(widget)) {
            widgetType = ZohoSalesIQ.Homepage.Widget.IMAGE_CARD;
        } else if ("HOMEPAGE_WIDGET_VIDEO_CARD".equals(widget)) {
            widgetType = ZohoSalesIQ.Homepage.Widget.VIDEO_CARD;
        }
        if (widgetType != null) {
            ZohoSalesIQ.Homepage.setVisibility(widgetType, visible);
        } else {
            LiveChatUtil.log("ZohoSalesIQPlugin - Invalid homepage widget type: " + widget);    //No I18N
        }
    }

    private void helpCenterAsk(@Nullable final String question, final CallbackContext callbackContext) {
        ZohoSalesIQ.HelpCenter.ask(question, result -> {
            if (result.isSuccess()) {
                if (callbackContext != null) {
                    callbackContext.sendPluginResult(new PluginResult(PluginResult.Status.OK, true));
                }
            } else {
                SalesIQError error = result.getError();
                sendError(callbackContext, error, ERROR_HELP_CENTER, "The help center could not be opened");    //No I18N
            }
        });
    }

    private void registerVisitor(@Nullable final String uniqueid, final CallbackContext callbackContext) {
        // The SDK needs an ID, so a missing ID is rejected, as on iOS. The SDK checks the ID itself.
        if (uniqueid == null) {
            callbackContext.error(getErrorJson(ERROR_INVALID_ARGUMENTS, "Invalid arguments for registerVisitor: the visitor ID is missing"));    //No I18N
            return;
        }
        ZohoSalesIQ.registerVisitor(uniqueid, new RegisterListener() {
            @Override
            public void onSuccess() {
                callbackContext.success();
            }

            @Override
            public void onFailure(int code, String message) {
                callbackContext.error(getErrorJson(code, message));
            }
        });
    }

    private void unregisterVisitor(final CallbackContext callbackContext) {
        Activity activity = cordova.getActivity();
        if (activity == null) {
            callbackContext.error(getErrorJson(ERROR_NO_ACTIVITY, "The visitor could not be unregistered because no activity is available"));    //No I18N
            return;
        }
        ZohoSalesIQ.unregisterVisitor(activity, new UnRegisterListener() {
            @Override
            public void onSuccess() {
                callbackContext.success();
            }

            @Override
            public void onFailure(int code, String message) {
                callbackContext.error(getErrorJson(code, message));
            }
        });
    }

    private void setPageTitle(@Nullable final String title) {
        if (title == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setPageTitle called without a title");    // No I18N
            return;
        }
        ZohoSalesIQ.Tracking.setPageTitle(title);
    }

    // shouldOpenChatWindow comes from the deprecated flat performCustomAction(actionName,
    // shouldOpenChatWindow), kept from 8.x. The public Android SDK API has no such flag, so a true
    // flag goes through the SDK's sendCustomAction, which opens the chat window after the action.
    // sendCustomAction performs the action only while the tracking connection is up. Otherwise the
    // public API performs it, and sendCustomAction only opens the chat window. An empty name goes to
    // the public API, as in 8.x.
    private void performCustomAction(@Nullable final String actionName, final boolean shouldOpenChatWindow) {
        if (actionName == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - performCustomAction called without an action name");    // No I18N
            return;
        }
        if (shouldOpenChatWindow && !actionName.trim().isEmpty()) {
            UTSUtil.sendCustomAction(actionName, true);
        } else {
            ZohoSalesIQ.Visitor.performCustomAction(actionName);
        }
    }

    private void enableInAppNotification(final boolean enabled) {
        if (enabled) {
            ZohoSalesIQ.Notification.enableInApp();
        } else {
            ZohoSalesIQ.Notification.disableInApp();
        }
    }

    // Runs on a Cordova thread. The SDK throws when no activity is in the foreground, so every
    // failure is reported to JavaScript instead of ending the app.
    // An empty or missing ID gives the default image, as in 8.x.
    private void fetchAttenderImage(@Nullable final String attenderId, final boolean defaultImage,
                                    final CallbackContext imageCallback) {
        cordova.getThreadPool().execute(() -> {
            try {
                fetchAttenderImageNow(attenderId != null ? attenderId : "", defaultImage, imageCallback);
            } catch (Throwable e) {
                LiveChatUtil.log(e);
                imageCallback.error(getErrorJson(ERROR_ATTENDER_IMAGE, "The image of the operator could not be fetched"));    // No I18N
            }
        });
    }

    private void fetchAttenderImageNow(final String attenderId, final boolean defaultImage,
                                       final CallbackContext imageCallback) {
        if (MobilistenApiHandler.getApplicationManager() == null) {
            // The SDK does not call back in this state.
            imageCallback.error(getErrorJson(ERROR_ATTENDER_IMAGE, "The image of the operator could not be fetched because the SDK is not initialized"));    // No I18N
            return;
        }
        ZohoSalesIQ.Chat.fetchAttenderImage(attenderId, defaultImage, new OperatorImageListener() {
            @Override
            public void onSuccess(Drawable drawable) {
                if (drawable != null && drawable.getIntrinsicWidth() > 0 && drawable.getIntrinsicHeight() > 0) {
                    Bitmap bitmap;

                    try {
                        bitmap = Bitmap.createBitmap(drawable.getIntrinsicWidth(),
                                drawable.getIntrinsicHeight(), Bitmap.Config.ARGB_8888);

                        Canvas canvas = new Canvas(bitmap);
                        drawable.setBounds(0, 0, canvas.getWidth(), canvas.getHeight());
                        drawable.draw(canvas);

                        // PNG keeps the transparent corners of the default images, as on iOS.
                        ByteArrayOutputStream baos = new ByteArrayOutputStream();
                        bitmap.compress(Bitmap.CompressFormat.PNG, 100, baos);
                        byte[] byteArrayImage = baos.toByteArray();

                        String encodedImage = Base64.encodeToString(byteArrayImage, Base64.NO_WRAP);

                        imageCallback.success(encodedImage);
                    } catch (Throwable e) {
                        imageCallback.error(getErrorJson(ERROR_ATTENDER_IMAGE, e.getMessage()));
                    }
                } else {
                    imageCallback.success("");
                }
            }

            @Override
            public void onFailure(int code, String message) {
                HashMap<String, Object> errorMap = new HashMap<>();
                errorMap.put("code", code);         // No I18N
                errorMap.put("message", message);         // No I18N
                JSONObject errorObject = new JSONObject(errorMap);
                imageCallback.error(errorObject);
            }
        });
    }

    // The SDK reads the chats from its database on the calling thread, so this runs on a Cordova thread.
    private void getChats(final CallbackContext listCallback) {
        cordova.getThreadPool().execute(() -> {
            try {
                ZohoSalesIQ.Chat.getList(new ConversationListener() {
                    @Override
                    public void onSuccess(ArrayList<VisitorChat> arrayList) {
                        // An empty list when the SDK has none, so the Promise always settles.
                        JSONArray jsonArray = new JSONArray();
                        if (arrayList != null) {
                            for (VisitorChat chat : arrayList) {
                                jsonArray.put(getConversationMapObject(chat));
                            }
                        }
                        listCallback.success(jsonArray);
                    }

                    @Override
                    public void onFailure(int code, String message) {
                        HashMap<String, Object> errorMap = new HashMap<>();
                        errorMap.put("code", code);         // No I18N
                        errorMap.put("message", message);         // No I18N
                        JSONObject errorObject = new JSONObject(errorMap);
                        listCallback.error(errorObject);
                    }
                });
            } catch (Throwable e) {
                LiveChatUtil.log(e);
                listCallback.error(getErrorJson(ERROR_UNKNOWN, CHAT_LIST_FAILED));
            }
        });
    }

    // Runs on a Cordova thread, as getChats does.
    private void getChatsWithFilter(final String filter, final CallbackContext listCallback) {
        cordova.getThreadPool().execute(() -> {
            try {
                if (isValidFilterName(filter)) {
                    ConversationType filterName = getFilterName(filter);
                    ZohoSalesIQ.Chat.getList(filterName, new ConversationListener() {
                        @Override
                        public void onSuccess(ArrayList<VisitorChat> arrayList) {
                            // An empty list when the SDK has none, so the Promise always settles.
                            JSONArray jsonArray = new JSONArray();
                            if (arrayList != null) {
                                for (VisitorChat chat : arrayList) {
                                    jsonArray.put(getConversationMapObject(chat));
                                }
                            }
                            listCallback.success(jsonArray);
                        }

                        @Override
                        public void onFailure(int code, String message) {
                            HashMap<String, Object> errorMap = new HashMap<>();
                            errorMap.put("code", code);         // No I18N
                            errorMap.put("message", message);         // No I18N
                            JSONObject errorObject = new JSONObject(errorMap);
                            listCallback.error(errorObject);
                        }
                    });
                } else {
                    HashMap<String, Object> errorMap = new HashMap<>();
                    errorMap.put("code", ERROR_INVALID_FILTER);         // No I18N
                    errorMap.put("message", INVALID_FILTER_TYPE);         // No I18N
                    JSONObject errorObject = new JSONObject(errorMap);
                    listCallback.error(errorObject);
                }
            } catch (Throwable e) {
                LiveChatUtil.log(e);
                listCallback.error(getErrorJson(ERROR_UNKNOWN, CHAT_LIST_FAILED));
            }
        });
    }

    private void getDepartments(final CallbackContext departmentCallback) {
        ZohoSalesIQ.Chat.getDepartments(new DepartmentListener() {
            @Override
            public void onSuccess(ArrayList<SIQDepartment> departmentsList) {
                if (departmentsList != null) {
                    ArrayList<HashMap> array = new ArrayList<>();
                    for (int i = 0; i < departmentsList.size(); i++) {
                        SIQDepartment department = departmentsList.get(i);
                        HashMap departmentMap = getDepartmentMapObject(department);
                        array.add(departmentMap);
                    }
                    JSONArray jsonArray = new JSONArray(array);
                    departmentCallback.success(jsonArray);
                }
            }

            @Override
            public void onFailure(int code, String message) {
                HashMap<String, Object> errorMap = new HashMap<>();
                errorMap.put("code", code);         // No I18N
                errorMap.put("message", message);         // No I18N
                JSONObject errorObject = new JSONObject(errorMap);
                departmentCallback.error(errorObject);
            }
        });
    }

    // The chat window reads the registered actions on the main thread, so they change there too.
    private void registerChatAction(@Nullable final String actionName) {
        if (actionName == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - registerChatAction called without an action name");    // No I18N
            return;
        }
        HANDLER.post(() -> {
            ZohoSalesIQ.ChatActions.register(actionName);
        });
    }

    private void unregisterChatAction(@Nullable final String actionName) {
        if (actionName == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - unregisterChatAction called without an action name");    // No I18N
            return;
        }
        HANDLER.post(() -> {
            ZohoSalesIQ.ChatActions.unregister(actionName);
        });
    }

    private void unregisterAllChatActions() {
        HANDLER.post(() -> {
            ZohoSalesIQ.ChatActions.unregisterAll();
        });
    }

    // The timeout is in seconds, and fractions are kept.
    private void setChatActionTimeout(@Nullable final Double timeout) {
        if (timeout == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setChatActionTimeout called without a timeout");    // No I18N
            return;
        }
        ZohoSalesIQ.ChatActions.setTimeout((long) (timeout * 1000));
    }

    // The listener updates the chat window, so it runs on the main thread.
    private void completeChatAction(@Nullable final String uuid) {
        if (uuid == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - completeChatAction called without an action ID");    // No I18N
            return;
        }
        HANDLER.post(() -> {
            SalesIQCustomActionListener listener;
            listener = actionsList.get(uuid);
            if (listener != null) {
                listener.onSuccess();
            }
            if (actionsList != null) {
                actionsList.remove(uuid);
            }
        });
    }

    // Runs on the main thread, as completeChatAction does.
    private void completeChatActionWithMessage(@Nullable final String uuid, final boolean success,
                                               @Nullable final String message) {
        if (uuid == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - completeChatActionWithMessage called without an action ID");    // No I18N
            return;
        }
        HANDLER.post(() -> {
            SalesIQCustomActionListener listener = actionsList.get(uuid);
            if (listener != null) {
                if (success) {
                    if (message != null) {
                        listener.onSuccess(message);
                    } else {
                        listener.onSuccess();
                    }
                } else {
                    if (message != null) {
                        listener.onFailure(message);
                    } else {
                        listener.onFailure();
                    }
                }
            }
            if (actionsList != null) {
                actionsList.remove(uuid);
            }
        });
    }

    // Null fields are left out, so they never become 0 or the text "null".
    private void setVisitorLocation(@Nullable final JSONObject visitorLocation) {
        if (visitorLocation == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setVisitorLocation called without a location");    // No I18N
            return;
        }
        final SIQVisitorLocation siqVisitorLocation = getVisitorLocation(visitorLocation);
        ZohoSalesIQ.Visitor.setLocation(siqVisitorLocation);
    }

    private void syncThemeWithOS(boolean sync) {
        ZohoSalesIQ.syncThemeWithOS(sync);
    }

    private void isMultipleOpenChatRestricted(CallbackContext callbackContext) {
        callbackContext.sendPluginResult(new PluginResult(PluginResult.Status.OK, ZohoSalesIQ.Chat.isMultipleOpenRestricted()));
    }

    // Called from the app's FirebaseMessagingService. The SDK handles the message on that thread,
    // because it reads and writes its database.
    public static void handleNotification(final Application application, final Map extras) {
        ZohoSalesIQ.Notification.handle(application, extras);
    }

    // Stores the token so initialization registers it again, and sends it to the SDK right away,
    public static void enablePush(String token, Boolean testdevice) {
        fcmToken = token;
        isTestDevice = Boolean.TRUE.equals(testdevice);
        if (token != null) {
            ZohoSalesIQ.Notification.enablePush(token, Boolean.TRUE.equals(testdevice));
        }
    }

    // Registers this device's push token with SalesIQ (the JS Notification.registerPush bridge).
    private void registerPush(final JSONArray data, final CallbackContext callbackContext) {
        final String token = getStringOrNull(data.opt(0));
        if (token == null || token.isEmpty()) {
            callbackContext.error(getErrorJson(ERROR_PUSH_TOKEN_EMPTY, "The push token is empty"));    //No I18N
            return;
        }
        enablePush(token, boolArg(data, 1, false));
        callbackContext.success();
    }

    private void isSDKMessage(@Nullable final JSONObject payload, final CallbackContext callbackContext) {
        boolean isSalesIQMessage = payload != null && ZohoSalesIQ.Notification.isZohoSalesIQNotification(toStringMap(payload));
        callbackContext.sendPluginResult(new PluginResult(PluginResult.Status.OK, isSalesIQMessage));
    }

    // Resolves { type, payload }, the same shape as the iOS bridge and the React Native wrapper.
    private void getNotificationPayload(@Nullable final JSONObject payload, final CallbackContext callbackContext) {
        if (payload == null) {
            callbackContext.error(getErrorJson(ERROR_NOTIFICATION_PAYLOAD_EMPTY, "The notification payload is empty"));    //No I18N
            return;
        }
        ZohoSalesIQ.Notification.getPayload(toStringMap(payload), result -> {
            JSONObject payloadJson = result.isSuccess() ? getNotificationPayloadJson(result.getData()) : null;
            if (payloadJson != null) {
                callbackContext.success(payloadJson);
            } else {
                // The SDK reports its own code here. -1020 is the documented code on both platforms.
                callbackContext.error(getErrorJson(ERROR_NOT_SALESIQ_NOTIFICATION, "Not a SalesIQ notification payload"));    //No I18N
            }
        });
    }

    // An unknown value is ignored, as on iOS.
    private void setNotificationActionSource(@Nullable final String actionSource) {
        if ("ACTION_SOURCE_APP".equals(actionSource)) {    // No I18N
            ZohoSalesIQ.Notification.setActionSource(ZohoSalesIQ.ActionSource.APP);
        } else if ("ACTION_SOURCE_SDK".equals(actionSource)) {    // No I18N
            ZohoSalesIQ.Notification.setActionSource(ZohoSalesIQ.ActionSource.SDK);
        }
    }

    private static Map<String, String> toStringMap(final JSONObject json) {
        Map<String, String> map = new HashMap<>();
        Iterator<String> keys = json.keys();
        while (keys.hasNext()) {
            String key = keys.next();
            Object value = json.opt(key);
            if (value != null && value != JSONObject.NULL) {
                map.put(key, value.toString());
            }
        }
        return map;
    }

    @Nullable
    static JSONObject getNotificationPayloadJson(@Nullable final SalesIQNotificationPayload payload) {
        String type;
        if (payload instanceof SalesIQNotificationPayload.Chat) {
            type = "chat";    // No I18N
        } else if (payload instanceof SalesIQNotificationPayload.EndChatDetails) {
            type = "endChatDetails";    // No I18N
        } else if (payload instanceof SalesIQNotificationPayload.VisitorHistory) {
            type = "visitorHistory";    // No I18N
        } else if (payload instanceof SalesIQNotificationPayload.Call) {
            type = "call";    // No I18N
        } else {
            return null;
        }
        JSONObject result = new JSONObject();
        try {
            result.put("type", type);    // No I18N
            result.put("payload", getAsJSONObject(payload));    // No I18N
        } catch (Throwable e) {
            LiveChatUtil.log(e);
            return null;
        }
        return result;
    }

    // Uses the InitListener overload: the OnInitCompleteListener one never calls back while the device
    // is offline.
    private static void initSalesIQ(final Application application,
                                    final String appKey, final String accessKey,
                                    final CallbackContext callbackContext) {
        ZohoSalesIQ.setPlatformName("Cordova-Android");         // No I18N
        if (application != null) {
            ZohoSalesIQ.init(application, appKey, accessKey, null, new InitListener() {
                @Override
                public void onInitSuccess() {
                    if (fcmToken != null) {
                        ZohoSalesIQ.Notification.enablePush(fcmToken, Boolean.TRUE.equals(isTestDevice));
                    }
                    LauncherUtil.refreshLauncher();
                    if (callbackContext != null) {
                        callbackContext.success();
                    }
                }

                @Override
                public void onInitError(int errorCode, String errorMessage) {
                    if (callbackContext != null) {
                        callbackContext.error(getErrorJson(ERROR_LEGACY_INIT_FAILED,
                                errorMessage != null ? errorMessage : SalesIQConstants.LocalAPI.NO_INTERNET_MESSAGE));
                    }
                }
            });
        } else if (callbackContext != null) {
            callbackContext.error(getErrorJson(ERROR_NO_APPLICATION, "The SDK could not be initialized because the application is not available yet. Call init() after the deviceready event."));    //No I18N
        }
    }

    // Runs ZohoSalesIQ.sendEventToJs(event, value) in the page. evaluateJavascript runs the script as
    // it is: a javascript: URL would be percent-decoded first, which changes "%20" in a message or URL
    // and lets a crafted message break out of the string. A boolean or a number keeps its type, and
    // any other value is sent as text.
    void eventEmitter(String event, @Nullable Object value) {
        try {
            JSONArray arguments = new JSONArray().put(event);
            if (value != null) {
                arguments.put(value instanceof Boolean || value instanceof Number ? value : value.toString());
            }
            final String script = "window.ZohoSalesIQ && ZohoSalesIQ.sendEventToJs.apply(null, " + arguments + ");";    // No I18N
            Activity activity = cordova.getActivity();
            if (activity != null) {
                activity.runOnUiThread(() -> {
                    try {
                        // Capacitor's Cordova web view has no engine, so the Android WebView runs the
                        // script when there is one.
                        View view = webView.getView();
                        if (view instanceof WebView) {
                            ((WebView) view).evaluateJavascript(script, null);
                        } else if (webView.getEngine() != null) {
                            webView.getEngine().evaluateJavascript(script, null);
                        }
                    } catch (Throwable e) {
                        LiveChatUtil.log(e);
                    }
                });
            }
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
    }

    // ─── CONVERSATION DATA PROVIDER ──────────────────────────────────────────────
    // Fire a native -> JS field request { requestId, chat } via the existing eventEmitter webView
    // path. The conversation is serialized with the shared core conversationToJson serializer.
    private void fireConversationFieldsRequest(String event, String requestId, SalesIQConversation conversation) {
        try {
            JSONObject eventMap = new JSONObject();
            eventMap.put("requestId", requestId);         // No I18N
            eventMap.put("chat", ZohoSalesIQCorePlugin.conversationToJson(conversation));         // No I18N
            eventEmitter(event, eventMap.toString());
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
    }

    // ─── TRIGGER DATA PROVIDER ───────────────────────────────────────────────────
    // Fire a native -> JS field request { requestId, trigger } via the existing eventEmitter webView
    // path. The trigger matches the JS SalesIQTrigger shape, the same as on iOS.
    private void fireTriggerFieldsRequest(String requestId, SalesIQTrigger trigger) {
        try {
            JSONObject eventMap = new JSONObject();
            eventMap.put("requestId", requestId);         // No I18N
            eventMap.put("trigger", getTriggerJson(trigger));         // No I18N
            eventEmitter(TRIGGER_DISPLAY_FIELDS_REQUEST, eventMap.toString());
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
    }

    private static JSONObject getTriggerJson(SalesIQTrigger trigger) throws JSONException {
        JSONObject triggerJson = new JSONObject();
        SalesIQTriggerSource source = trigger.getSource();
        if (source instanceof SalesIQTriggerSource.LandedOnApp) {
            triggerJson.put("source", "LANDED_ON_APP");         // No I18N
        } else if (source instanceof SalesIQTriggerSource.AccessedPage) {
            triggerJson.put("source", "ACCESSED_PAGE");         // No I18N
            triggerJson.putOpt("pageTitle", ((SalesIQTriggerSource.AccessedPage) source).getPageTitle());         // No I18N
        } else if (source instanceof SalesIQTriggerSource.ClickedOnChatWidget) {
            triggerJson.put("source", "CLICKED_ON_CHAT_WIDGET");         // No I18N
        } else if (source instanceof SalesIQTriggerSource.PerformedCustomAction) {
            triggerJson.put("source", "PERFORMED_CUSTOM_ACTION");         // No I18N
            triggerJson.putOpt("actionName", ((SalesIQTriggerSource.PerformedCustomAction) source).getActionName());         // No I18N
        }
        triggerJson.putOpt("customChatId", trigger.getCustomChatId());         // No I18N
        return triggerJson;
    }

    // Registers/clears the native SalesIQTriggerDataProvider based on the JS-supplied capability flag.
    // When the provider is turned off, drains any pending callbacks and unregisters it.
    private void setTriggerDataProvider(JSONObject config) {
        isTriggerDisplayFieldsProviderEnabled = config != null && config.optBoolean("displayFieldsEnabled", false);         // No I18N

        if (isTriggerDisplayFieldsProviderEnabled) {
            ZohoSalesIQ.Trigger.setDataProvider(triggerDataProvider);
        } else {
            clearPendingTriggerProviderCallbacks();
            ZohoSalesIQ.Trigger.setDataProvider(null);
        }
    }

    private void clearPendingTriggerProviderCallbacks() {
        for (DataProviderCallback<Map<String, String>> callback : pendingTriggerDisplayFieldsCallbacks.values()) {
            callback.onResult(null);
        }
        pendingTriggerDisplayFieldsCallbacks.clear();
    }

    // Registers/clears the native SalesIQConversationDataProvider based on the JS-supplied capability
    // flags. When neither half is enabled, drains any pending callbacks and unregisters the provider.
    private void setDataProvider(JSONObject config) {
        isSecretFieldsProviderEnabled = config != null && config.optBoolean("secretFieldsEnabled", false);         // No I18N
        isDisplayFieldsProviderEnabled = config != null && config.optBoolean("displayFieldsEnabled", false);         // No I18N

        if (isSecretFieldsProviderEnabled || isDisplayFieldsProviderEnabled) {
            ZohoSalesIQ.Conversation.setDataProvider(conversationDataProvider);
        } else {
            clearPendingConversationProviderCallbacks();
            ZohoSalesIQ.Conversation.setDataProvider(null);
        }
    }

    // Re-triggers the registered provider for a conversation's secret/display fields.
    private void refreshData(@Nullable JSONObject data, CallbackContext callbackContext) {
        // optString would turn a JSON null into the text "null", so the values are read with textOrNull.
        Object typeValue = data != null ? data.opt("type") : null;         // No I18N
        String type = typeValue instanceof String ? (String) typeValue : null;
        if (type == null || type.trim().isEmpty()) {
            callbackContext.error(getErrorJson(ERROR_REFRESH_DATA_TYPE_MISSING, "Missing refresh data type"));         // No I18N
            return;
        }
        String conversationId = null;
        if (data.has("conversationId")) {         // No I18N
            conversationId = textOrNull(data.opt("conversationId"));         // No I18N
        } else if (data.has("id")) {         // No I18N
            conversationId = textOrNull(data.opt("id"));         // No I18N
        }
        if (conversationId == null || conversationId.trim().isEmpty()) {
            callbackContext.error(getErrorJson(ERROR_REFRESH_DATA_ID_MISSING, "Missing conversation identifier"));         // No I18N
            return;
        }

        SalesIQData refreshData;
        if ("secretFields".equals(type)) {         // No I18N
            refreshData = new SalesIQData.SecretFields(conversationId);
        } else if ("displayFields".equals(type)) {         // No I18N
            refreshData = new SalesIQData.DisplayFields(conversationId);
        } else {
            callbackContext.error(getErrorJson(ERROR_REFRESH_DATA_TYPE_UNSUPPORTED, "Unsupported refresh data type"));         // No I18N
            return;
        }

        ZohoSalesIQ.refreshData(refreshData, result -> {
            if (result.isSuccess()) {
                callbackContext.success();
            } else {
                SalesIQError error = result.getError();
                if (error != null) {
                    callbackContext.error(getErrorJson(error.getCode(), error.getMessage()));
                } else {
                    callbackContext.error(getErrorJson(ERROR_REFRESH_DATA_FAILED, "Failed to refresh provider data"));         // No I18N
                }
            }
        });
    }

    private void clearPendingConversationProviderCallbacks() {
        for (DataProviderCallback<Map<String, String>> callback : pendingSecretFieldsCallbacks.values()) {
            callback.onResult(null);
        }
        for (DataProviderCallback<Map<String, String>> callback : pendingDisplayFieldsCallbacks.values()) {
            callback.onResult(null);
        }
        pendingSecretFieldsCallbacks.clear();
        pendingDisplayFieldsCallbacks.clear();
    }

    private static Map<String, String> getStringMap(JSONObject fields) {
        HashMap<String, String> stringMap = new HashMap<>();
        if (fields != null) {
            for (Iterator<String> keyIterator = fields.keys(); keyIterator.hasNext(); ) {
                String key = keyIterator.next();
                if (!fields.isNull(key)) {
                    stringMap.put(key, String.valueOf(fields.opt(key)));
                }
            }
        }
        return stringMap;
    }

    private Boolean isValidFilterName(String filterName) {
        for (ConversationType type : ConversationType.values()) {
            if (type.name().equals(filterName)) {
                return true;
            }
        }
        return false;
    }

    private ConversationType getFilterName(String filter) {
        switch (filter) {
            case TYPE_CONNECTED:
                return ConversationType.CONNECTED;
            case TYPE_WAITING:
                return ConversationType.WAITING;
            case TYPE_OPEN:
                return ConversationType.OPEN;
            case TYPE_CLOSED:
                return ConversationType.CLOSED;
            case TYPE_MISSED:
                return ConversationType.MISSED;
            case TYPE_ENDED:
                return ConversationType.ENDED;
            default:
                return ConversationType.CONNECTED;
        }
    }

    // The legacy chat object that chat events, Chat.get(), and the Chat.start overloads with a
    // department deliver to JS. It matches the React Native SalesIQChat and the iOS bridge. A null
    // chat gives an empty object.
    static JSONObject getChatMapObject(@Nullable VisitorChat chat) {
        JSONObject chatJson = new JSONObject();
        if (chat == null) {
            return chatJson;
        }
        try {
            chatJson.put("id", chat.getChatID());         // No I18N
            chatJson.put("unreadCount", chat.getUnreadCount());         // No I18N
            chatJson.put("isBotAttender", chat.isBotAttender());         // No I18N
            if (chat.getQueuePosition() > 0) {
                chatJson.put("queuePosition", chat.getQueuePosition());         // No I18N
            }
            chatJson.putOpt("question", chat.getQuestion());         // No I18N
            chatJson.putOpt("departmentName", chat.getDepartmentName());         // No I18N
            if (chat.getChatStatus() != null && !chat.getChatStatus().isEmpty()) {
                chatJson.put("status", chat.getChatStatus());         // No I18N
            }
            VisitorChat.SalesIQMessage lastMessage = chat.getLastMessage();
            if (lastMessage != null) {
                JSONObject recentMessage = new JSONObject();
                if (lastMessage.getText() != null) {
                    chatJson.put("lastMessage", lastMessage.getText());         // No I18N
                    recentMessage.put("text", lastMessage.getText());         // No I18N
                }
                if (lastMessage.getSender() != null) {
                    chatJson.put("lastMessageSender", lastMessage.getSender());         // No I18N
                    recentMessage.put("sender", lastMessage.getSender());         // No I18N
                }
                if (lastMessage.getTime() != null && lastMessage.getTime() > 0) {
                    chatJson.put("lastMessageTime", LiveChatUtil.getString(lastMessage.getTime()));         // No I18N
                    recentMessage.put("time", LiveChatUtil.getString(lastMessage.getTime()));         // No I18N
                }
                recentMessage.put("is_read", lastMessage.isRead());         // No I18N
                VisitorChat.SalesIQMessage.SalesIQFile salesIQFile = lastMessage.getFile();
                if (salesIQFile != null) {
                    JSONObject fileJson = new JSONObject();
                    fileJson.putOpt("name", salesIQFile.getName());         // No I18N
                    fileJson.putOpt("content_type", salesIQFile.getContentType());         // No I18N
                    fileJson.putOpt("comment", salesIQFile.getComment());         // No I18N
                    fileJson.putOpt("size", salesIQFile.getSize());         // No I18N
                    recentMessage.put("file", fileJson);         // No I18N
                }
                chatJson.put("recentMessage", recentMessage);         // No I18N
            }
            chatJson.putOpt("attenderName", chat.getAttenderName());         // No I18N
            chatJson.putOpt("attenderID", chat.getAttenderId());         // No I18N
            chatJson.putOpt("attenderEmail", chat.getAttenderEmail());         // No I18N
            chatJson.putOpt("feedback", chat.getFeedbackMessage());         // No I18N
            if (chat.getRating() != null && !chat.getRating().isEmpty()) {
                chatJson.put("rating", chat.getRating());         // No I18N
            }
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
        return chatJson;
    }

    // Converts a VisitorChat to the SalesIQConversation map that Chat.getList() resolves with: the
    // same keys and value formats as ZohoSalesIQCorePlugin.conversationToJson and the iOS bridge.
    // It exists only because the native Chat.getList returns VisitorChat. When the native
    // Chat.getList returns SalesIQConversation, serialize that with conversationToJson and remove this.
    // A field without a value is left out. A null chat gives an empty object, which JS leaves out.
    static JSONObject getConversationMapObject(@Nullable VisitorChat chat) {
        JSONObject conversationJson = new JSONObject();
        if (chat == null) {
            return conversationJson;
        }
        try {
            conversationJson.put("type", "chat");         // No I18N
            conversationJson.putOpt("id", chat.getChatID());         // No I18N
            conversationJson.putOpt("customConversationId", chat.getCustomChatId());         // No I18N
            conversationJson.putOpt("question", chat.getQuestion());         // No I18N
            conversationJson.putOpt("attenderId", chat.getAttenderId());         // No I18N
            conversationJson.putOpt("attenderName", chat.getAttenderName());         // No I18N
            conversationJson.putOpt("attenderEmail", chat.getAttenderEmail());         // No I18N
            conversationJson.putOpt("departmentName", chat.getDepartmentName());         // No I18N
            conversationJson.put("isBotAttender", chat.isBotAttender());         // No I18N
            conversationJson.putOpt("status", conversationChatStatus(chat.getChatStatus()));         // No I18N
            conversationJson.putOpt("feedback", chat.getFeedbackMessage());         // No I18N
            conversationJson.putOpt("rating", chat.getRating());         // No I18N
            conversationJson.put("unreadCount", chat.getUnreadCount());         // No I18N
            conversationJson.put("queuePosition", chat.getQueuePosition());         // No I18N
            VisitorChat.SalesIQMessage lastMessage = chat.getLastMessage();
            if (lastMessage != null) {
                JSONObject messageJson = new JSONObject();
                messageJson.putOpt("sender", lastMessage.getSender());         // No I18N
                messageJson.putOpt("senderId", lastMessage.getSenderId());         // No I18N
                messageJson.putOpt("text", lastMessage.getText());         // No I18N
                messageJson.putOpt("type", lastMessage.getType());         // No I18N
                messageJson.putOpt("time", lastMessage.getTime());         // No I18N
                messageJson.put("isRead", lastMessage.isRead());         // No I18N
                messageJson.put("sentByVisitor", lastMessage.getSentByVisitor());         // No I18N
                if (lastMessage.getStatus() != null) {
                    // Sending, Uploading, Sent, and Failure become SENDING, UPLOADING, SENT, and FAILED.
                    String status = lastMessage.getStatus().name();
                    messageJson.put("status", "Failure".equals(status) ? "FAILED" : status.toUpperCase(Locale.ROOT));         // No I18N
                }
                VisitorChat.SalesIQMessage.SalesIQFile file = lastMessage.getFile();
                if (file != null) {
                    JSONObject fileJson = new JSONObject();
                    fileJson.putOpt("name", file.getName());         // No I18N
                    fileJson.putOpt("contentType", file.getContentType());         // No I18N
                    fileJson.putOpt("comment", file.getComment());         // No I18N
                    fileJson.putOpt("size", file.getSize());         // No I18N
                    messageJson.put("file", fileJson);         // No I18N
                }
                conversationJson.put("lastSalesIQMessage", messageJson);         // No I18N
            }
            VisitorChat.Media media = chat.getMedia();
            if (media != null) {
                JSONObject mediaJson = new JSONObject();
                mediaJson.putOpt("id", media.id);         // No I18N
                mediaJson.putOpt("type", media.type);         // No I18N
                mediaJson.putOpt("status", media.status != null ? media.status.name() : null);         // No I18N
                mediaJson.putOpt("initiatedBy", mediaUserType(media.initiatedBy));         // No I18N
                mediaJson.putOpt("endedBy", mediaUserType(media.endedBy));         // No I18N
                mediaJson.putOpt("createdTime", media.createdTime);         // No I18N
                mediaJson.putOpt("pickupTime", media.pickupTime);         // No I18N
                mediaJson.putOpt("connectedTime", media.connectedTime);         // No I18N
                mediaJson.putOpt("endTime", media.endTime);         // No I18N
                conversationJson.put("media", mediaJson);         // No I18N
            }
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
        return conversationJson;
    }

    // VisitorChat gives WAITING, CONNECTED, MISSED, CLOSED, TRIGGERED, PROACTIVE, or an empty status.
    @Nullable
    private static String conversationChatStatus(@Nullable String status) {
        if (status == null) {
            return null;
        }
        switch (status) {
            case "WAITING":         // No I18N
            case "CONNECTED":         // No I18N
            case "MISSED":         // No I18N
            case "CLOSED":         // No I18N
            case "TRIGGERED":         // No I18N
            case "PROACTIVE":         // No I18N
                return status;
            default:
                return null;
        }
    }

    // VisitorChat calls the operator AGENT, and SalesIQConversation calls the operator OPERATOR.
    @Nullable
    private static String mediaUserType(@Nullable VisitorChat.Media.UserType userType) {
        if (userType == null) {
            return null;
        }
        return userType == VisitorChat.Media.UserType.AGENT ? "OPERATOR" : "VISITOR";         // No I18N
    }

    public HashMap<String, Object> getDepartmentMapObject(SIQDepartment department) {
        HashMap<String, Object> departmentMap = new HashMap<>();
        departmentMap.put("id", department.id);                                                            // No I18N
        departmentMap.put("name", department.name);                                                        // No I18N
        if (department.available != null) {
            departmentMap.put("available", department.available);                                          // No I18N
        }
        if (department.communicationMode != null) {
            departmentMap.put("communicationMode", department.communicationMode.name());                    // No I18N
        }
        return departmentMap;
    }

    static HashMap<String, Object> getVisitorInfoObject(SIQVisitor siqVisitor) {
        HashMap<String, Object> visitorInfoMap = new HashMap();
        if (siqVisitor.getName() != null) {
            visitorInfoMap.put("name", siqVisitor.getName());         // No I18N
        }
        if (siqVisitor.getEmail() != null) {
            visitorInfoMap.put("email", siqVisitor.getEmail());         // No I18N
        }
        if (siqVisitor.getPhone() != null) {
            visitorInfoMap.put("phone", siqVisitor.getPhone());         // No I18N
        }
        visitorInfoMap.put("numberOfChats",
                LiveChatUtil.getString(siqVisitor.getNumberOfChats()));         // No I18N
        if (siqVisitor.getCity() != null) {
            visitorInfoMap.put("city", siqVisitor.getCity());         // No I18N
        }
        if (siqVisitor.getIp() != null) {
            visitorInfoMap.put("ip", siqVisitor.getIp());         // No I18N
        }
        if (siqVisitor.getFirstVisitTime() != null) {
            Date firstVisitTime = siqVisitor.getFirstVisitTime();
            visitorInfoMap.put("firstVisitTime",
                    LiveChatUtil.getString(firstVisitTime.getTime()));         // No I18N
        }
        if (siqVisitor.getLastVisitTime() != null) {
            Date lastVisitTime = siqVisitor.getLastVisitTime();
            visitorInfoMap.put("lastVisitTime", LiveChatUtil.getString(lastVisitTime.getTime()));         // No I18N
        }
        if (siqVisitor.getRegion() != null) {
            visitorInfoMap.put("region", siqVisitor.getRegion());         // No I18N
        }
        if (siqVisitor.getOs() != null) {
            visitorInfoMap.put("os", siqVisitor.getOs());         // No I18N
        }
        if (siqVisitor.getCountryCode() != null) {
            visitorInfoMap.put("countryCode", siqVisitor.getCountryCode());         // No I18N
        }
        if (siqVisitor.getBrowser() != null) {
            visitorInfoMap.put("browser", siqVisitor.getBrowser());         // No I18N
        }
        if (siqVisitor.getTotalTimeSpent() != null) {
            visitorInfoMap.put("totalTimeSpent", siqVisitor.getTotalTimeSpent());         // No I18N
        }
        visitorInfoMap.put("numberOfVisits",
                LiveChatUtil.getString(siqVisitor.getNumberOfVisits()));         // No I18N
        visitorInfoMap.put("noOfDaysVisited",
                LiveChatUtil.getString(siqVisitor.getNoOfDaysVisited()));         // No I18N
        if (siqVisitor.getState() != null) {
            visitorInfoMap.put("state", siqVisitor.getState());         // No I18N
        }
        if (siqVisitor.getSearchEngine() != null) {
            visitorInfoMap.put("searchEngine", siqVisitor.getSearchEngine());         // No I18N
        }
        if (siqVisitor.getSearchQuery() != null) {
            visitorInfoMap.put("searchQuery", siqVisitor.getSearchQuery());         // No I18N
        }
        return visitorInfoMap;
    }

    public static class ZohoSalesIQPluginListener implements SalesIQListener, SalesIQChatListener,
            SalesIQKnowledgeBaseListener, SalesIQActionListener, NotificationListener {

        @Override
        public void onBadgeChange(int count) {
            emitEvent(NOTIFICATION_BADGE_COUNT_CHANGED, count);
        }

        // The SDK calls this for a notification tap when the action source is APP
        // (Notification.setActionSource), and for a visitor-history notification with either source. The
        // app handles the tap, so the plugin only delivers the event. It waits until the app adds its
        // NOTIFICATION_CLICKED listener.
        @Override
        public void onClick(@Nullable Context context, @NonNull SalesIQNotificationPayload payload) {
            JSONObject payloadJson = getNotificationPayloadJson(payload);
            if (payloadJson != null) {
                emitEvent(NOTIFICATION_CLICKED, payloadJson.toString());
            }
        }

        @Override
        public void onChatExpired(@Nullable VisitorChat visitorChat) {
            emitEvent(CHAT_EXPIRED, getChatMapObject(visitorChat).toString());
        }

        @Override
        public void handleFeedback(VisitorChat visitorChat) {
            emitEvent(FEEDBACK_RECEIVED, getChatMapObject(visitorChat).toString());
        }

        @Override
        public void handleQueuePositionChange(VisitorChat visitorChat) {
            emitEvent(CHAT_QUEUE_POSITION_CHANGED, getChatMapObject(visitorChat).toString());
        }

        @Override
        public void handleRating(VisitorChat visitorChat) {
            emitEvent(RATING_RECEIVED, getChatMapObject(visitorChat).toString());
        }

        @Override
        public void handleOperatorsOnline() {
            emitEvent(OPERATORS_ONLINE, null);
        }

        @Override
        public void handleOperatorsOffline() {
            emitEvent(OPERATORS_OFFLINE, null);
        }

        @Override
        public void handleResourceOpened(@NonNull ZohoSalesIQ.ResourceType resourceType, @Nullable Resource resource) {
            if (resource != null) {
                JSONObject result = new JSONObject();
                try {
                    JSONObject jsonObject = getResourceJson(resource);
                    result.put("resource", jsonObject);
                    addResourceType(resourceType, result);
                    emitEvent(EVENT_RESOURCE_OPENED, result);
                } catch (Throwable e) {
                    LiveChatUtil.log(e);
                }
            }
        }

        @Override
        public void handleResourceClosed(@NonNull ZohoSalesIQ.ResourceType resourceType, @Nullable Resource resource) {
            if (resource != null) {
                JSONObject result = new JSONObject();
                try {
                    result.put("resource", getResourceJson(resource));
                    addResourceType(resourceType, result);
                    emitEvent(EVENT_RESOURCE_CLOSED, result);
                } catch (Throwable e) {
                    LiveChatUtil.log(e);
                }
            }
        }

        @Override
        public void handleResourceLiked(@NonNull ZohoSalesIQ.ResourceType resourceType, @Nullable Resource resource) {
            if (resource != null) {
                JSONObject result = new JSONObject();
                try {
                    result.put("resource", getResourceJson(resource));
                    addResourceType(resourceType, result);
                    emitEvent(EVENT_RESOURCE_LIKED, result);
                } catch (Throwable e) {
                    LiveChatUtil.log(e);
                }
            }
        }

        @Override
        public void handleResourceDisliked(@NonNull ZohoSalesIQ.ResourceType resourceType, @Nullable Resource resource) {
            if (resource != null) {
                JSONObject result = new JSONObject();
                try {
                    result.put("resource", getResourceJson(resource));
                    addResourceType(resourceType, result);
                    emitEvent(EVENT_RESOURCE_DISLIKED, result);
                } catch (Throwable e) {
                    LiveChatUtil.log(e);
                }
            }
        }

        private JSONObject addResourceType(ZohoSalesIQ.ResourceType resourceType, JSONObject resource) {
            try {
                if (resourceType == ZohoSalesIQ.ResourceType.Articles) {
                    resource.put("type", KnowledgeBase.RESOURCE_ARTICLES);
                } else if (resourceType == ZohoSalesIQ.ResourceType.FAQs) {
                    resource.put("type", KnowledgeBase.RESOURCE_FAQS);
                }
            } catch (Throwable e) {
                LiveChatUtil.log(e);
            }
            return resource;
        }

        @Override
        public void handleSupportOpen() {
            emitEvent(SUPPORT_OPENED, null);
        }

        @Override
        public void handleSupportClose() {
            emitEvent(SUPPORT_CLOSED, null);
        }

        @Override
        public void handleChatViewOpen(String id) {
            emitEvent(CHATVIEW_OPENED, id);
        }

        @Override
        public void handleChatViewClose(String id) {
            emitEvent(CHATVIEW_CLOSED, id);
        }

        @Override
        public void handleIPBlock() {
            emitEvent(VISITOR_IPBLOCKED, null);
        }

        @Override
        public void handleTrigger(String triggerName, SIQVisitor visitor) {
            HashMap visitorMap = new HashMap();
            visitorMap.put("triggerName", triggerName);
            visitorMap.put("visitorInformation", getVisitorInfoObject(visitor));
            Gson gson = new Gson();
            String json = gson.toJson(visitorMap);
            emitEvent(CUSTOMTRIGGER, json);
        }

        @Override
        public void handleBotTrigger() {
            emitEvent(BOT_TRIGGER, null);
        }

        @Override
        public void handleCustomLauncherVisibility(boolean visible) {
            SalesIQListener.super.handleCustomLauncherVisibility(visible);
            emitEvent(HANDLE_CUSTOM_LAUNCHER_VISIBILITY, visible);
        }

        @Nullable
        @Override
        public SalesIQAuth onVisitorRegistrationFailed(@NonNull SalesIQError salesIQError) {
            HashMap<String, Object> eventMap = new HashMap<>(2);
            eventMap.put("code", salesIQError.getCode());    // No I18N
            if (salesIQError.getMessage() != null) {
                eventMap.put("message", salesIQError.getMessage());   // No I18N
            }
            emitEvent(VISITOR_REGISTRATION_FAILURE, new JSONObject(eventMap).toString());
            return null;
        }

        @Override
        public void handleChatOpened(VisitorChat visitorChat) {
            emitEvent(CHAT_OPENED, getChatMapObject(visitorChat).toString());
        }

        @Override
        public void handleChatClosed(VisitorChat visitorChat) {
            emitEvent(CHAT_CLOSED, getChatMapObject(visitorChat).toString());
        }

        @Override
        public void handleChatAttended(VisitorChat visitorChat) {
            emitEvent(CHAT_ATTENDED, getChatMapObject(visitorChat).toString());
        }

        @Override
        public void handleChatMissed(VisitorChat visitorChat) {
            emitEvent(CHAT_MISSED, getChatMapObject(visitorChat).toString());
        }

        @Override
        public void handleChatReOpened(VisitorChat visitorChat) {
            emitEvent(CHAT_REOPENED, getChatMapObject(visitorChat).toString());
        }

        @Override
        public void handleCustomAction(SalesIQCustomAction salesIQCustomAction,
                                       final SalesIQCustomActionListener salesIQCustomActionListener) {
            UUID uuid = UUID.randomUUID();

            final HashMap actionDetailsMap = new HashMap();
            actionDetailsMap.put("uuid", uuid.toString());         // No I18N
            actionDetailsMap.put("elementID", salesIQCustomAction.elementID);         // No I18N
            actionDetailsMap.put("label", salesIQCustomAction.label);         // No I18N
            actionDetailsMap.put("name", salesIQCustomAction.name);         // No I18N
            actionDetailsMap.put("clientActionName", salesIQCustomAction.clientActionName);         // No I18N

            actionsList.put(uuid.toString(), salesIQCustomActionListener);

            Gson gson = new Gson();
            String json = gson.toJson(actionDetailsMap);
            emitEvent(PERFORM_CHATACTION, json);
        }

        @Override
        public boolean handleUri(Uri uri, VisitorChat visitorChat) {
            JSONObject chat = getChatMapObject(visitorChat);
            try {
                chat.put("url", uri.toString());         // No I18N
            } catch (Throwable e) {
                LiveChatUtil.log(e);
            }
            emitEvent(HANDLE_URL, chat.toString());
            return shouldOpenUrl;
        }
    }

    public void setLauncherPropertiesForAndroid(@Nullable final JSONObject launcherPropertiesMap) {
        if (launcherPropertiesMap == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setLauncherPropertiesForAndroid called without properties");    // No I18N
            return;
        }
        try {
            int mode = LauncherModes.FLOATING;
            if (launcherPropertiesMap.has("mode")) {
                mode = launcherPropertiesMap.getInt("mode");
            }
            LauncherProperties launcherProperties = new LauncherProperties(mode);
            if (launcherPropertiesMap.has("x")) {
                int x = launcherPropertiesMap.getInt("x");
                if (x > -1) {
                    //noinspection deprecation
                    launcherProperties.setX(x);
                }
            }
            if (launcherPropertiesMap.has("y")) {
                int y = launcherPropertiesMap.getInt("y");
                if (y > -1) {
                    // setY was replaced by setYFromBottom in mobilisten 9.x.
                    launcherProperties.setYFromBottom(y);
                }
            }
            // yFromBottom is the vertical offset from the bottom of the screen, in pixels.
            if (launcherPropertiesMap.has("yFromBottom")) {
                int y = launcherPropertiesMap.getInt("yFromBottom");
                if (y > -1) {
                    launcherProperties.setYFromBottom(y);
                }
            }
            if (launcherPropertiesMap.has("horizontalDirection")) {
                LauncherProperties.Horizontal horizontalDirection = null;
                String horizontalDirectionValue = launcherPropertiesMap.getString("horizontalDirection");
                if (LAUNCHER_HORIZONTAL_LEFT.equals(horizontalDirectionValue)) {
                    horizontalDirection = LauncherProperties.Horizontal.LEFT;
                } else if (LAUNCHER_HORIZONTAL_RIGHT.equals(horizontalDirectionValue)) {
                    horizontalDirection = LauncherProperties.Horizontal.RIGHT;
                }
                if (horizontalDirection != null) {
                    launcherProperties.setDirection(horizontalDirection);
                }
            }
            if (launcherPropertiesMap.has("verticalDirection")) {
                LauncherProperties.Vertical verticalDirection = null;
                String verticalDirectionValue = launcherPropertiesMap.getString("verticalDirection");
                if (LAUNCHER_VERTICAL_TOP.equals(verticalDirectionValue)) {
                    verticalDirection = LauncherProperties.Vertical.TOP;
                } else if (LAUNCHER_VERTICAL_BOTTOM.equals(verticalDirectionValue)) {
                    verticalDirection = LauncherProperties.Vertical.BOTTOM;
                }
                if (verticalDirection != null) {
                    launcherProperties.setDirection(verticalDirection);
                }
            }
            // setIcon was replaced by setIcons(chat, call, create, close) in mobilisten 9.x. "icon" is
            // the older name of chatIcon. An icon that is not given keeps its current value.
            Drawable chatIcon = getDrawable(getStringOrNull(launcherPropertiesMap.opt(
                    launcherPropertiesMap.has("chatIcon") ? "chatIcon" : "icon")));    // No I18N
            Drawable callIcon = getDrawable(getStringOrNull(launcherPropertiesMap.opt("callIcon")));    // No I18N
            Drawable createIcon = getDrawable(getStringOrNull(launcherPropertiesMap.opt("createIcon")));    // No I18N
            Drawable closeIcon = getDrawable(getStringOrNull(launcherPropertiesMap.opt("closeIcon")));    // No I18N
            if (chatIcon != null || callIcon != null || createIcon != null || closeIcon != null) {
                launcherProperties.setIcons(
                        chatIcon != null ? chatIcon : launcherProperties.getChatIcon(),
                        callIcon != null ? callIcon : launcherProperties.getCallIcon(),
                        createIcon != null ? createIcon : launcherProperties.getCreateIcon(),
                        closeIcon != null ? closeIcon : launcherProperties.getCloseIcon());
            }
            ZohoSalesIQ.setLauncherProperties(launcherProperties);
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
    }

    @Nullable
    private Drawable getDrawable(@Nullable String resourceName) {
        if (resourceName == null || resourceName.isEmpty()) {
            return null;
        }
        Application application = cordova.getActivity() != null ? cordova.getActivity().getApplication() : null;
        int resourceId = getDrawableResourceId(resourceName);
        Drawable drawable = null;
        if (resourceId > 0 && application != null) {
            drawable = AppCompatResources.getDrawable(application.getApplicationContext(), resourceId);
        }
        return drawable;
    }

    public void refreshLauncher() {
        LauncherUtil.refreshLauncher();
    }

    public void sendEvent(@Nullable final String event, final JSONArray objects) {
        if (event == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - sendEvent called without an event name");    // No I18N
            return;
        }
        try {
            switch (event) {
                case EVENT_OPEN_URL:
                    final Application context = this.cordova.getActivity().getApplication();
                    if (!shouldOpenUrl && objects.length() == 1) {
                        LiveChatUtil.openUri(context, Uri.parse(objects.getString(0)));
                    }
                    break;
                case EVENT_COMPLETE_CHAT_ACTION:
                    if (objects.length() > 0) {
                        String uuid = textOrNull(objects.opt(0));
                        // A missing result counts as success. false, 0 and "false" count as a failure.
                        boolean success = boolArg(objects, 1, true);
                        String message = textOrNull(objects.opt(2));
                        if (uuid != null && !uuid.isEmpty()) {
                            // The listener updates the chat window, so it runs on the main thread.
                            HANDLER.post(() -> {
                                SalesIQCustomActionListener listener = actionsList.remove(uuid);
                                if (listener != null) {
                                    if (message != null && !message.isEmpty()) {
                                        if (success) {
                                            listener.onSuccess(message);
                                        } else {
                                            listener.onFailure(message);
                                        }
                                    } else {
                                        if (success) {
                                            listener.onSuccess();
                                        } else {
                                            listener.onFailure();
                                        }
                                    }
                                }
                            });
                        }
                    }
                    break;
                case EVENT_VISITOR_REGISTRATION_FAILURE: {
                    if (objects.length() > 0) {
                        Object auth = objects.get(0);
                        if (auth instanceof JSONObject) {
                            handleVisitorRegistrationFailure((JSONObject) auth);
                        }
                    }
                    break;
                }
                case CONVERSATION_SECRET_FIELDS_RESPONSE: {
                    if (objects.length() > 0) {
                        JSONObject payload = objects.optJSONObject(0);
                        if (payload != null) {
                            String requestId = payload.optString("requestId", null);         // No I18N
                            JSONObject fieldsMap = payload.optJSONObject("fields");         // No I18N
                            if (requestId != null) {
                                DataProviderCallback<Map<String, String>> callback =
                                        pendingSecretFieldsCallbacks.remove(requestId);
                                if (callback != null) {
                                    callback.onResult(getStringMap(fieldsMap));
                                }
                            }
                        }
                    }
                    break;
                }
                case CONVERSATION_DISPLAY_FIELDS_RESPONSE: {
                    if (objects.length() > 0) {
                        JSONObject payload = objects.optJSONObject(0);
                        if (payload != null) {
                            String requestId = payload.optString("requestId", null);         // No I18N
                            JSONObject fieldsMap = payload.optJSONObject("fields");         // No I18N
                            if (requestId != null) {
                                DataProviderCallback<Map<String, String>> callback =
                                        pendingDisplayFieldsCallbacks.remove(requestId);
                                if (callback != null) {
                                    callback.onResult(getStringMap(fieldsMap));
                                }
                            }
                        }
                    }
                    break;
                }
                case TRIGGER_DISPLAY_FIELDS_RESPONSE: {
                    if (objects.length() > 0) {
                        JSONObject payload = objects.optJSONObject(0);
                        if (payload != null) {
                            String requestId = payload.optString("requestId", null);         // No I18N
                            JSONObject fieldsMap = payload.optJSONObject("fields");         // No I18N
                            if (requestId != null) {
                                DataProviderCallback<Map<String, String>> callback =
                                        pendingTriggerDisplayFieldsCallbacks.remove(requestId);
                                if (callback != null) {
                                    callback.onResult(getStringMap(fieldsMap));
                                }
                            }
                        }
                    }
                    break;
                }
            }
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
    }

    private static void handleVisitorRegistrationFailure(JSONObject map) {
        if (map.has("type")) {
            try {
                String type = map.getString("type");    // No I18N
                if ("registered_visitor".equals(type)) {
                    String userId = map.has("userId") ? map.getString("userId") : null; // No I18N
                    if (userId != null && !TextUtils.isEmpty(userId)) {
                        LiveChatUtil.log("MobilistenEncryptedSharedPreferences- re-registering visitor");   // No I18N
                        LiveChatUtil.registerVisitor(userId, null, new RegisterListener() {
                            @Override
                            public void onSuccess() {
                                LoggerUtil.logDebugInfo(new DebugInfoData.VisitorFailureReRegistrationAcknowledged(userId));
                                LiveChatUtil.log("MobilistenEncryptedSharedPreferences- re-registering visitor success");   // No I18N
                                if (DataModule.getSharedPreferences().contains(MobilistenEncryptedSharedPreferences.ARE_NEW_ENCRYPTED_KEYS_PRESENT_IN_DEFAULT_PREFERENCES) && DataModule.getSharedPreferences().getBoolean(MobilistenEncryptedSharedPreferences.ARE_NEW_ENCRYPTED_KEYS_PRESENT_IN_DEFAULT_PREFERENCES, true)) {
                                    if (DeviceConfig.getPreferences() != null) {
                                        DeviceConfig.getPreferences().edit().putBoolean(CommonPreferencesLocalDataSource.SharedPreferenceKeys.IsEncryptedSharedPreferenceFailureAcknowledged, true).commit();
                                    }
                                } else {
                                    DataModule.getSharedPreferences().edit().remove(CommonPreferencesLocalDataSource.SharedPreferenceKeys.IsEncryptedSharedPreferenceFailureAcknowledged).commit();
                                }
                            }

                            @Override
                            public void onFailure(int code, String message) {
                            }
                        });
                    }
                } else if ("guest".equals(type)) {
                    LiveChatUtil.log("MobilistenEncryptedSharedPreferences- Guest user acknowledged");    // No I18N
                    JSONObject jsonObject = new JSONObject();
                    try {
                        jsonObject.put("avuid", LiveChatUtil.getAVUID());
                    } catch (Throwable e) {
                        LiveChatUtil.log(e);
                    }
                    LoggerUtil.logDebugInfo(new DebugInfoData.VisitorFailureGuestAcknowledged(jsonObject.toString()));
                    if (DataModule.getSharedPreferences().contains(MobilistenEncryptedSharedPreferences.ARE_NEW_ENCRYPTED_KEYS_PRESENT_IN_DEFAULT_PREFERENCES) && DataModule.getSharedPreferences().getBoolean(MobilistenEncryptedSharedPreferences.ARE_NEW_ENCRYPTED_KEYS_PRESENT_IN_DEFAULT_PREFERENCES, true)) {
                        if (DeviceConfig.getPreferences() != null) {
                            DeviceConfig.getPreferences().edit().putBoolean(CommonPreferencesLocalDataSource.SharedPreferenceKeys.IsEncryptedSharedPreferenceFailureAcknowledged, true).commit();
                        }
                    } else {
                        DataModule.getSharedPreferences().edit().remove(CommonPreferencesLocalDataSource.SharedPreferenceKeys.IsEncryptedSharedPreferenceFailureAcknowledged).commit();
                    }
                }
            } catch (Throwable e) {
                LiveChatUtil.log(e);
            }
        }
    }

    public void shouldOpenUrl(final boolean value) {
        shouldOpenUrl = value;
    }

    @SuppressLint("DiscouragedApi")
    private int getDrawableResourceId(String drawableName) {
        Application application = cordova.getActivity() != null ? cordova.getActivity().getApplication() : null;
        int resourceId = 0;
        if (application != null) {
            resourceId = application.getResources().getIdentifier(
                    drawableName, "drawable",   // No I18N
                    application.getPackageName());

        }
        return resourceId;
    }

    @SuppressLint("DiscouragedApi")
    private int getStyleResourceId(String styleName) {
        Application application = cordova.getActivity() != null ? cordova.getActivity().getApplication() : null;
        int resourceId = 0;
        if (application != null) {
            resourceId = application.getResources().getIdentifier(
                    styleName, "style",   // No I18N
                    application.getPackageName());

        }
        return resourceId;
    }


    void setThemeForAndroid(@Nullable final String name) {
        if (name == null) {
            LiveChatUtil.log("ZohoSalesIQPlugin - setThemeForAndroid called without a theme name");    // No I18N
            return;
        }
        int resourceId = getStyleResourceId(name);
        if (resourceId > 0) {
            ZohoSalesIQ.setTheme(resourceId);
        }
    }

    // The SDK removes its windows here, which must happen on the main thread. Before initialization,
    // the SDK does nothing, so unlike iOS, Android needs no guard.
    void dismissUI() {
        HANDLER.post(ZohoSalesIQ::dismissUI);
    }

    void showFeedbackAfterSkip(final boolean enable) {
        ZohoSalesIQ.Chat.showFeedbackAfterSkip(enable);
    }

    void setLoggerEnabled(final boolean value) {
        ZohoSalesIQ.Logger.setEnabled(value);
    }

    // Logger.isEnabled keeps its 8.x callback form, so it also keeps the 8.x result: 1 or 0 (ADR-014).
    void isLoggerEnabled(final CallbackContext callbackContext) {
        callbackContext.success(ZohoSalesIQ.Logger.isEnabled() ? 1 : 0);
    }

    static class KnowledgeBase {

        static final String RESOURCE_ARTICLES = "RESOURCE_ARTICLES";    // No I18N
        static final String RESOURCE_FAQS = "RESOURCE_FAQS";    // No I18N

        private static @Nullable ZohoSalesIQ.ResourceType getResourceType(String value) {
            ZohoSalesIQ.ResourceType resourceType;
            if (RESOURCE_ARTICLES.equals(value)) {
                resourceType = ZohoSalesIQ.ResourceType.Articles;
            } else if (RESOURCE_FAQS.equals(value)) {
                resourceType = ZohoSalesIQ.ResourceType.FAQs;
            } else {
                resourceType = null;
            }
            return resourceType;
        }

        // KnowledgeBase.isEnabled keeps its 8.x callback form, so it also keeps the 8.x result: the
        // string "true" or "false" (ADR-014).
        static void isKnowledgeBaseEnabled(final String type, final CallbackContext callbackContext) {
            executeIfResourceTypeIsValid(type, callbackContext, () -> callbackContext.success(
                    LiveChatUtil.getString(ZohoSalesIQ.KnowledgeBase.isEnabled(getResourceType(type)))));
        }

        static void setKnowledgeBaseRecentlyViewedCount(final int limit) {
            ZohoSalesIQ.KnowledgeBase.setRecentlyViewedCount(limit);
        }


        static void setVisibility(final String type, final boolean shouldShow) {
            executeIfResourceTypeIsValid(type, null, () -> ZohoSalesIQ.KnowledgeBase.setVisibility(getResourceType(type), shouldShow));
        }

        static void categorize(final String type, final boolean shouldCategorize) {
            executeIfResourceTypeIsValid(type, null, () -> ZohoSalesIQ.KnowledgeBase.categorize(getResourceType(type), shouldCategorize));
        }

        static void combineDepartments(final String type, final boolean merge) {
            executeIfResourceTypeIsValid(type, null, () -> ZohoSalesIQ.KnowledgeBase.combineDepartments(getResourceType(type), merge));
        }

        //void  setRecentShowLimit(String type) {
        //   ZohoSalesIQ.KnowledgeBase.setRecentShowLimit(value)
        // }

        static void getResourceDepartments(final CallbackContext callbackContext) {
            ZohoSalesIQ.KnowledgeBase.getResourceDepartments(new ResourceDepartmentsListener() {
                @Override
                public void onSuccess(@NonNull List<ResourceDepartment> resourceDepartments) {
                    callbackContext.success(getAsJSONArray(resourceDepartments));
                }

                @Override
                public void onFailure(int code, @Nullable String message) {
                    callbackContext.error(getErrorJson(code, message));
                }
            });
        }

        static void open(final String type, final String id, final CallbackContext callbackContext) {
            executeIfResourceTypeIsValid(type, callbackContext, () -> ZohoSalesIQ.KnowledgeBase.open(getResourceType(type), id, new OpenResourceListener() {
                @Override
                public void onSuccess() {
                    callbackContext.success();
                }

                @Override
                public void onFailure(int code, @Nullable String message) {
                    callbackContext.error(getErrorJson(code, message));
                }
            }));
        }

        static void getSingleResource(final String type, final String id, final Boolean shouldFallbackToDefaultLanguage, final CallbackContext callbackContext) {
            ResourceListener resourceListener = new ResourceListener() {
                @Override
                public void onSuccess(@Nullable Resource resource) {
                    callbackContext.success(getResourceJson(resource));
                }

                @Override
                public void onFailure(int code, @Nullable String message) {
                    callbackContext.error(getErrorJson(code, message));
                }
            };
            executeIfResourceTypeIsValid(type, callbackContext, () -> {
                boolean shouldFallback = shouldFallbackToDefaultLanguage == null || shouldFallbackToDefaultLanguage;
                ZohoSalesIQ.KnowledgeBase.getSingleResource(getResourceType(type), id, shouldFallback, resourceListener);
            });
        }

        static void getResources(final String type, final String departmentID, final String parentCategoryID, final int page, final int limit, final String searchKey, final boolean includeChildCategoryResources, final CallbackContext callbackContext) {
            executeIfResourceTypeIsValid(type, callbackContext, () -> ZohoSalesIQ.KnowledgeBase.getResources(getResourceType(type), departmentID, parentCategoryID, searchKey, includeChildCategoryResources, page, limit, new ResourcesListener() {
                @Override
                public void onSuccess(@NonNull List<Resource> resources, boolean moreDataAvailable) {
                    JSONObject successJson = new JSONObject();
                    try {
                        successJson.put("resources", getResourceJsonArray(resources));
                        successJson.put("moreDataAvailable", moreDataAvailable);
                    } catch (Throwable e) {
                        LiveChatUtil.log(e);
                    }
                    callbackContext.success(successJson);
                }

                @Override
                public void onFailure(int code, @Nullable String message) {
                    callbackContext.error(getErrorJson(code, message));
                }
            }));
        }

        static void getCategories(final String type, final String departmentID, final String parentCategoryID, final CallbackContext callbackContext) {
            executeIfResourceTypeIsValid(type, callbackContext, () -> ZohoSalesIQ.KnowledgeBase.getCategories(getResourceType(type), departmentID, parentCategoryID, new ResourceCategoryListener() {
                @Override
                public void onSuccess(@NonNull List<ResourceCategory> resourceCategories) {
                    callbackContext.success(getAsJSONArray(resourceCategories));
                }

                @Override
                public void onFailure(int code, @Nullable String message) {
                    callbackContext.error(getErrorJson(code, message));
                }
            }));
        }

        private static void executeIfResourceTypeIsValid(String type, CallbackContext callbackContext, Runnable runnable) {
            ZohoSalesIQ.ResourceType resourceType = getResourceType(type);
            if (resourceType != null) {
                runnable.run();
            } else {
                if (callbackContext != null) {
                    callbackContext.error(getResourceTypeErrorMap());
                }
            }
        }

        /**
         * Handles the Knowledge Base actions routed here by {@link #execute}; returns false for an unknown action.
         */
        static boolean handleKnowledgeBaseCalls(String action, JSONArray data, CallbackContext callbackContext) {
            if (action.equals("getKnowledgeBaseResourceDepartments")) {
                KnowledgeBase.getResourceDepartments(callbackContext);
            } else if (action.equals("setKnowledgeBaseRecentlyViewedCount")) {
                KnowledgeBase.setKnowledgeBaseRecentlyViewedCount(intArg(data, 0, 0));
            } else {
                String type = stringArg(data, 0);
                switch (action) {
                    case "isKnowledgeBaseEnabled":
                        KnowledgeBase.isKnowledgeBaseEnabled(type, callbackContext);
                        break;
                    case "setKnowledgeBaseVisibility":
                        KnowledgeBase.setVisibility(type, boolArg(data, 1, false));
                        break;
                    case "categorizeKnowledgeBase":
                        KnowledgeBase.categorize(type, boolArg(data, 1, false));
                        break;
                    case "combineKnowledgeBaseDepartments":
                        KnowledgeBase.combineDepartments(type, boolArg(data, 1, false));
                        break;
                    case "openKnowledgeBase":
                    case "getKnowledgeBaseSingleResource": {
                        // A missing ID is rejected, as on iOS. The SDK needs an ID here.
                        String id = stringArg(data, 1);
                        if (id == null) {
                            callbackContext.error(getErrorJson(ERROR_INVALID_ARGUMENTS, "Invalid arguments for " + action + ": the resource ID is missing"));    // No I18N
                        } else if (action.equals("openKnowledgeBase")) {
                            KnowledgeBase.open(type, id, callbackContext);
                        } else {
                            KnowledgeBase.getSingleResource(type, id, getBooleanOrNull(data.opt(2)), callbackContext);
                        }
                        break;
                    }
                    case "getKnowledgeBaseResources": {
                        Boolean includeChildCategoryResources = getBooleanOrNull(data.opt(6));
                        // A missing page or limit uses the JS defaults (page 1, limit 99), as on iOS. A
                        // page or limit below 1 also uses the default, because the SDK fails on it.
                        int page = intArg(data, 3, 1);
                        int limit = intArg(data, 4, 99);
                        KnowledgeBase.getResources(type, stringArg(data, 1), stringArg(data, 2), page > 0 ? page : 1, limit > 0 ? limit : 99, stringArg(data, 5), includeChildCategoryResources != null && includeChildCategoryResources, callbackContext);
                        break;
                    }
                    case "getKnowledgeBaseCategories":
                        KnowledgeBase.getCategories(type, stringArg(data, 1), stringArg(data, 2), callbackContext);
                        break;
                    default:
                        return false;
                }
            }
            return true;
        }

        private static @Nullable Boolean getBooleanOrNull(Object object) {
            if (object == null || object == JSONObject.NULL) {
                return null;
            }
            return LiveChatUtil.getBoolean(object);
        }

        static JSONObject getResourceTypeErrorMap() {
            JSONObject jsonObject = new JSONObject();
            try {
                jsonObject.put("code", ERROR_INVALID_RESOURCE_TYPE);         // No I18N
                jsonObject.put("message", "Invalid resource type");         // No I18N
            } catch (Throwable e) {
                LiveChatUtil.log(e);
            }
            return jsonObject;
        }
    }

    // Serializes a Knowledge Base resource in the shape of the SDK's Resource sealed class, with a type
    // of ARTICLE or FAQ so that JS can tell them apart. Gson leaves out FAQ.title, a computed property,
    // so it is added here, the same as the defaultQuestion it returns.
    static JSONObject getResourceJson(@Nullable Resource resource) {
        JSONObject resourceJson = getAsJSONObject(resource);
        try {
            if (resource instanceof Resource.FAQ) {
                resourceJson.put("type", "FAQ");         // No I18N
                if (!resourceJson.has("title")) {         // No I18N
                    resourceJson.putOpt("title", ((Resource.FAQ) resource).getTitle());         // No I18N
                }
            } else if (resource instanceof Resource.Article) {
                resourceJson.put("type", "ARTICLE");         // No I18N
            }
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
        return resourceJson;
    }

    static JSONArray getResourceJsonArray(@NonNull List<Resource> resources) {
        JSONArray resourcesJson = new JSONArray();
        for (Resource resource : resources) {
            resourcesJson.put(getResourceJson(resource));
        }
        return resourcesJson;
    }

    static JSONArray getAsJSONArray(Object object) {
        JSONArray finalJsonArray = new JSONArray();
        try {
            if (object != null) {
                Gson gson = DataModule.getGson();
                JsonArray jsonObjectList = JsonParser.parseString(gson.toJson(object)).getAsJsonArray();
                int size = jsonObjectList == null ? 0 : jsonObjectList.size();
                for (int index = 0; index < size; index++) {
                    finalJsonArray.put(getAsJSONObject(jsonObjectList.get(index)));
                }
            }
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
        return finalJsonArray;
    }

    static JSONObject getAsJSONObject(Object object) {
        JSONObject jsonResult = new JSONObject();
        if (object != null) {
            JSONObject finalJsonObject;
            if (object instanceof JSONObject) {
                finalJsonObject = (JSONObject) object;
            } else {
                try {
                    finalJsonObject = new JSONObject(DataModule.getGson().toJson(object));
                } catch (Throwable exception) {
                    try {
                        finalJsonObject = GsonExtensionsKt.fromJsonSafe(DataModule.getGson(), DataModule.getGson().toJson(object), JSONObject.class);
                    } catch (Throwable fallbackException) {
                        LiveChatUtil.log(fallbackException);
                        finalJsonObject = null;
                    }
                }
            }
            if (finalJsonObject != null) {
                for (Iterator<String> keyIterator = finalJsonObject.keys(); keyIterator.hasNext(); ) {
                    String key = keyIterator.next();
                    boolean hasNonValue = !finalJsonObject.isNull(key);
                    if (hasNonValue) {
                        try {
                            Object value = finalJsonObject.get(key);
                            if (value instanceof JSONObject) {
                                jsonResult.put(convertToCamelCase(key), getAsJSONObject(value));
                            } else {
                                jsonResult.put(convertToCamelCase(key), value);
                            }
                        } catch (Throwable e) {
                            LiveChatUtil.log(e);
                        }
                    }
                }
            }
        }
        return jsonResult;
    }

    static String convertToCamelCase(String input) {
        StringBuilder camelCase = new StringBuilder(30);
        boolean capitalizeNext = false;
        if (input != null) {
            for (char character : input.toCharArray()) {
                if (character == '_') {
                    capitalizeNext = true;
                } else {
                    camelCase.append(capitalizeNext ? Character.toUpperCase(character) : character);
                    capitalizeNext = false;
                }
            }
        }
        return camelCase.toString();
    }

    static JSONObject getErrorJson(int code, String message) {
        JSONObject errorMap = new JSONObject();
        try {
            errorMap.put("code", code);         // No I18N
            errorMap.put("message", message);         // No I18N
        } catch (Throwable e) {
            LiveChatUtil.log(e);
        }
        return errorMap;
    }

    private static @Nullable String getStringOrNull(Object object) {
        if (object == null || object == JSONObject.NULL) {
            return null;
        }
        return object.toString();
    }

    // The argument readers below match the iOS plugin. They never throw, so a missing argument or a
    // value of the wrong type is skipped or replaced by a default, and never reaches the SDK as the
    // text "null".

    // Reads a text argument. A missing argument, a JS null, an object, or a list gives null. A number
    // or a boolean gives its text.
    private static @Nullable String stringArg(final JSONArray data, final int index) {
        return textOrNull(data.opt(index));
    }

    private static @Nullable String textOrNull(@Nullable final Object value) {
        if (value instanceof String || value instanceof Number || value instanceof Boolean) {
            return String.valueOf(value);
        }
        return null;
    }

    // Reads a true or false argument. A number other than 0, and the text "true" or "1", count as
    // true. Any other value gives the fallback.
    private static boolean boolArg(final JSONArray data, final int index, final boolean fallback) {
        Object value = data.opt(index);
        if (value instanceof Boolean) {
            return (Boolean) value;
        }
        if (value instanceof Number) {
            return ((Number) value).doubleValue() != 0;
        }
        if (value instanceof String) {
            String text = ((String) value).trim();
            return "true".equalsIgnoreCase(text) || "1".equals(text);    // No I18N
        }
        return fallback;
    }

    // Reads a whole-number argument. A fraction is cut to its whole part, and numeric text is read.
    // Any other value gives the fallback.
    private static int intArg(final JSONArray data, final int index, final int fallback) {
        Double number = toDoubleOrNull(data.opt(index));
        return number != null ? number.intValue() : fallback;
    }

    // Reads a number argument, or null when the argument is not a number.
    private static @Nullable Double numberArg(final JSONArray data, final int index) {
        return toDoubleOrNull(data.opt(index));
    }

    private static @Nullable Double toDoubleOrNull(@Nullable final Object value) {
        double number = Double.NaN;
        if (value instanceof Number) {
            number = ((Number) value).doubleValue();
        } else if (value instanceof String) {
            try {
                number = Double.parseDouble(((String) value).trim());
            } catch (Throwable e) {
                return null;
            }
        }
        return Double.isNaN(number) || Double.isInfinite(number) ? null : number;
    }

    // void clearLogsForiOS() {}

    // void setLoggerPathForiOS(final String value) {}

    // void writeLogForiOS(final String message, final String logLevel, final CallbackContext callback) {}
}