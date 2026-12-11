package com.zoho.salesiq.mobilisten.showcase

import android.app.Application
import com.zohosalesiq.mobilisten.ZohoSalesIQPlugin
import com.zohosalesiq.mobilisten.calls.ZohoSalesIQCallsPlugin

/**
 * The sample's Application class. A push can start the app's process without its activity, so the web view,
 * the plugins' pluginInitialize() and deviceready never run. Registering the callbacks here, at process start,
 * makes sure the SDK has the application and no event from such a push is missed.
 */
class MainApplication : Application() {

    override fun onCreate() {
        ZohoSalesIQPlugin.registerCallbacks(this)
        ZohoSalesIQCallsPlugin.registerCallbacks(this)
        super.onCreate()
    }
}
