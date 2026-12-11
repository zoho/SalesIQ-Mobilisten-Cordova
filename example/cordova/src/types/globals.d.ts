// Ambient declarations for the Cordova sample app.
// The plugin ships TypeScript declarations; we point the global names the app
// uses (clobbered onto the global scope by the Cordova plugins) at them.
//
// This file is a module (it uses import/require), so the globals are declared
// inside `declare global` to make them ambiently available to the plain-script
// source files compiled with `module: none`.

import * as ZohoSalesIQModule from '../../../packages/mobilisten/www/ZohoSalesIQ';
import * as ZohoSalesIQCallsModule from '../../../packages/mobilisten-calls/www/ZohoSalesIQCalls';
import * as ZohoSalesIQCoreModule from '../../../packages/mobilisten-core/www/ZohoSalesIQCore';
import SIQThemeClass = require('../../../packages/mobilisten/www/SIQTheme');

declare global {
  const ZohoSalesIQ: typeof ZohoSalesIQModule;
  const ZohoSalesIQCalls: typeof ZohoSalesIQCallsModule;
  const ZohoSalesIQCore: typeof ZohoSalesIQCoreModule;
  const SIQTheme: typeof SIQThemeClass;

  interface Window {
    MQA: any;
    MQA_CREDENTIALS: any;
    StatusBar: any;
    ZohoSalesIQ: typeof ZohoSalesIQModule;
    ZohoSalesIQCalls: typeof ZohoSalesIQCallsModule;
    ZohoSalesIQCore: typeof ZohoSalesIQCoreModule;
    SIQTheme: typeof SIQThemeClass;
    cordova: any;
  }

  const cordova: any;
  const StatusBar: any;
}

export {};
