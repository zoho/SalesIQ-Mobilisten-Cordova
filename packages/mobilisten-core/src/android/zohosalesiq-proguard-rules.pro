# R8 keep rules that the Zoho SalesIQ Cordova plugins add to the app (see zohosalesiq-core.gradle).
# They matter only when the app minifies its release build.

# Cordova creates the plugin classes by name, from res/xml/config.xml.
-keep class com.zohosalesiq.mobilisten.** { *; }

# Cordova also creates its web view engine and every plugin by name, and ships no keep rules. Without
# these lines, a minified app ends as soon as it starts.
-keep class org.apache.cordova.** { *; }
-keep public class * extends org.apache.cordova.CordovaPlugin

# The plugins turn these SDK objects into JSON for JavaScript from their field names, so the names
# must stay the same as in a debug build.
-keep class com.zoho.livechat.android.VisitorChat { <fields>; }
-keep class com.zoho.livechat.android.VisitorChat$** { <fields>; }
-keep class com.zoho.livechat.android.modules.conversations.models.** { <fields>; }

# The SDK creates the calls module by name, so calls stay available in a minified build.
-keep class com.zoho.salesiq.mobilisten.calls.impl.MobilistenCallsContractImpl { <init>(); }

# Classes that the SDK's libraries refer to but that a device or another library provides. Without
# these lines, R8 stops a minified build with "Missing classes".
-dontwarn androidx.window.extensions.**
-dontwarn org.slf4j.impl.StaticLoggerBinder
-dontwarn kotlinx.parcelize.Parcelize
