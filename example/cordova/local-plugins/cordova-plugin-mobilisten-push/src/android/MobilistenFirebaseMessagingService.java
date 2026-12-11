package com.zoho.salesiq.mobilisten.showcase;

import android.util.Log;

import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import com.zoho.salesiqembed.ZohoSalesIQ;
import com.zohosalesiq.mobilisten.ZohoSalesIQPlugin;

import java.util.Map;

/**
 * NATIVE push flow — receives FCM directly and forwards to the SalesIQ SDK. Mirrors the Flutter
 * (MyFireBaseMessaging) and React Native (MyFirebaseMessagingService) samples.
 *
 * Registered in the manifest by this plugin. In "js" push mode the push-mode hook
 * (hooks/after_prepare/020-push-mode.js) removes this service so it does not collide with
 * cordova-plugin-firebase-messaging's service on com.google.firebase.MESSAGING_EVENT
 * (only one FirebaseMessagingService may receive it).
 */
public class MobilistenFirebaseMessagingService extends FirebaseMessagingService {

    // Forwards only SalesIQ messages, as the push docs tell apps to. The log leaves out the message
    // content, which can include chat text.
    @Override
    public void onMessageReceived(RemoteMessage remoteMessage) {
        Map<String, String> extras = remoteMessage.getData();
        if (ZohoSalesIQ.Notification.isZohoSalesIQNotification(extras)) {
            ZohoSalesIQPlugin.handleNotification(getApplication(), extras);
            Log.d("Mobilisten", "Push-Notification, onMessageReceived: a SalesIQ message"); // No I18N
        }
    }

    // The log leaves out the token, which identifies the device.
    @Override
    public void onNewToken(String token) {
        ZohoSalesIQPlugin.enablePush(token, true);
        Log.d("Mobilisten", "Push-Notification, onNewToken: a new token"); // No I18N
    }
}
