//
//  ZohoSalesIQCallsPlugin.swift
//  @zoho-corp/cordova-salesiq-mobilisten-calls
//
//  Translated from the React Native RNZohoSalesIQMobilistenCalls module.
//

import Foundation
import MobilistenCalls
import MobilistenCore
import MobilistenCallsCore

@objc(ZohoSalesIQCallsPlugin)
class ZohoSalesIQCallsPlugin: CDVPlugin {

    private let ZSIQ_CALLS_EVENT_LISTENER = "ZSIQ_CALLS_EVENT_LISTENER"
    private let CALL_STATE_CHANGED = "EVENT_STATE_CHANGED"
    private let QUEUE_POSITION_CHANGED = "EVENT_QUEUE_POSITION_CHANGED"
    private let CALL_ERROR = "EVENT_ERROR"

    private var listenerCallbackId: String?
    private var delegateAttached = false

    // Registers the Calls delegate when the plugin loads (onload in plugin.xml), so no call event is
    // missed. The same as registerCallbacks on Android. initialiseForiOS() registers it again after
    // the SDK initialises.
    override func pluginInitialize() {
        super.pluginInitialize()
        runOnMain { self.registerCallbacks() }
    }

    @MainActor
    private func registerCallbacks() {
        ZohoSalesIQCalls.delegate = self
        delegateAttached = true
    }

    // Runs the work at once on the main thread, where Cordova runs plugin actions, and otherwise
    // on the main actor later.
    private func runOnMain(_ work: @escaping @MainActor () -> Void) {
        if Thread.isMainThread {
            MainActor.assumeIsolated { work() }
        } else {
            Task { @MainActor in work() }
        }
    }

    // MARK: - iOS initialisation

    // The Calls SDK must initialise before Mobilisten does. The work runs at once, so it finishes
    // before the next action, usually ZohoSalesIQ.initialize(), reaches the native side.
    @objc(initialiseForiOS:)
    func initialiseForiOS(_ command: CDVInvokedUrlCommand) {
        runOnMain {
            ZohoSalesIQCalls.initialise()
            self.registerCallbacks()
        }
    }

    // MARK: - Event subscription

    @objc(addListener:)
    func addListener(_ command: CDVInvokedUrlCommand) {
        self.listenerCallbackId = command.callbackId
        if !delegateAttached {
            runOnMain { self.registerCallbacks() }
        }
        let result: CDVPluginResult = CDVPluginResult(status: .noResult)
        result.setKeepCallbackAs(true)
        // The Calls SDK keeps this plugin alive after its web view goes away, and Cordova clears
        // commandDelegate then, so a late call event must not unwrap it.
        self.commandDelegate?.send(result, callbackId: command.callbackId)
    }

    // MARK: - Simple queries

    @objc(isEnabled:)
    func isEnabled(_ command: CDVInvokedUrlCommand) {
        Task { @MainActor in
            self.send(command, CDVPluginResult(status: .ok, messageAs: ZohoSalesIQCalls.isEnabled))
        }
    }

    @objc(getCurrentCallId:)
    func getCurrentCallId(_ command: CDVInvokedUrlCommand) {
        Task { @MainActor in
            // Resolves null, as on Android, when no call is in progress (a result with no message).
            let result: CDVPluginResult
            if let callId = ZohoSalesIQCalls.currentCallID {
                result = CDVPluginResult(status: .ok, messageAs: callId)
            } else {
                result = CDVPluginResult(status: .ok)
            }
            self.send(command, result)
        }
    }

    @objc(getCurrentCallState:)
    func getCurrentCallState(_ command: CDVInvokedUrlCommand) {
        Task { @MainActor in
            self.send(command, CDVPluginResult(status: .ok, messageAs: self.getCallStatus(ZohoSalesIQCalls.currentState)))
        }
    }

    // MARK: - Mode switches

    @objc(enterFullScreenMode:)
    func enterFullScreenMode(_ command: CDVInvokedUrlCommand) {
        Task { @MainActor in ZohoSalesIQCalls.switchToFullScreen() }
    }

    @objc(enterFloatingViewMode:)
    func enterFloatingViewMode(_ command: CDVInvokedUrlCommand) {
        Task { @MainActor in ZohoSalesIQCalls.switchToFloatingScreen() }
    }

    // MARK: - Configuration

    @objc(setTitle:)
    func setTitle(_ command: CDVInvokedUrlCommand) {
        let online = command.argument(at: 0) as? String
        let offline = command.argument(at: 1) as? String
        Task { @MainActor in ZohoSalesIQCalls.setTitle(online: online, offline: offline) }
    }

    @objc(setVisibility:)
    func setVisibility(_ command: CDVInvokedUrlCommand) {
        guard let name = command.argument(at: 0) as? String,
              let component = getComponents(name) else {
            return
        }
        let visible = (command.argument(at: 1) as? Bool) ?? true
        Task { @MainActor in ZohoSalesIQCalls.setVisibility(component, visible: visible) }
    }

    @objc(setCallKitIcon:)
    func setCallKitIcon(_ command: CDVInvokedUrlCommand) {
        if let icon = command.argument(at: 0) as? String {
            Task { @MainActor in ZohoSalesIQCalls.setCallKitIcon(icon: icon) }
        }
    }

    @objc(setAndroidReplyMessages:)
    func setAndroidReplyMessages(_ command: CDVInvokedUrlCommand) { /* Android only. */ }

    // MARK: - Start / end / list

    @objc(start:)
    func start(_ command: CDVInvokedUrlCommand) {
        let id = command.argument(at: 0) as? String
        let displayActiveCall = (command.argument(at: 1) as? Bool) ?? false
        let attributes = command.argument(at: 2) as? [String: Any]

        let name = attributes?["name"] as? String
        let additionalInfo = attributes?["additionalInfo"] as? String
        let displayImage = attributes?["displayPicture"] as? String
        let departments = parseDepartments(attributes?["departments"] as? [Any])

        Task { @MainActor in
            ZohoSalesIQCalls.start(id: id, name: name, additionalInfo: additionalInfo,
                                   displayImage: displayImage, departments: departments,
                                   displayActiveCall: displayActiveCall) { [self] error, conversation in
                if let error = error {
                    self.fail(command, message: error.message, code: error.code); return
                }
                self.send(command, CDVPluginResult(status: .ok, messageAs: self.conversationDict(conversation)))
            }
        }
    }

    @objc(end:)
    func end(_ command: CDVInvokedUrlCommand) {
        Task { @MainActor in
            ZohoSalesIQCalls.end { [self] error, conversation in
                if let error = error {
                    self.fail(command, message: error.message, code: error.code); return
                }
                self.send(command, CDVPluginResult(status: .ok, messageAs: self.conversationDict(conversation)))
            }
        }
    }

    @objc(getList:)
    func getList(_ command: CDVInvokedUrlCommand) {
        Task { @MainActor in
            ZohoSalesIQCalls.getList { [self] error, conversations in
                if let error = error {
                    self.fail(command, message: error.message, code: error.code); return
                }
                let mapped = conversations.map { self.conversationDict($0) }.filter { !$0.isEmpty }
                self.send(command, CDVPluginResult(status: .ok, messageAs: mapped))
            }
        }
    }

    // MARK: - Helpers (result sending)

    private func ok(_ command: CDVInvokedUrlCommand) {
        send(command, CDVPluginResult(status: .ok))
    }
    private func fail(_ command: CDVInvokedUrlCommand, message: String?, code: Int) {
        send(command, CDVPluginResult(status: .error, messageAs: ["code": code, "message": message ?? ""]))
    }
    private func send(_ command: CDVInvokedUrlCommand, _ result: CDVPluginResult) {
        self.commandDelegate?.send(result, callbackId: command.callbackId)
    }

    private func emit(event: String, body: Any?) {
        guard let cbId = listenerCallbackId else { return }
        let envelope: [String: Any] = ["event": event, "body": body ?? NSNull()]
        let result: CDVPluginResult = CDVPluginResult(status: .ok, messageAs: envelope)
        result.setKeepCallbackAs(true)
        self.commandDelegate?.send(result, callbackId: cbId)
    }

    // MARK: - Helpers (conversion - mirrors RN module exactly)

    // Each entry is a department name or a { id, name, communicationMode } object. A department
    // without a known communicationMode is treated as a call department, as on Android.
    private func parseDepartments(_ list: [Any]?) -> [SIQDepartment] {
        guard let list = list else { return [] }
        var out: [SIQDepartment] = []
        for entry in list {
            if let name = entry as? String {
                if !name.isEmpty { out.append(SIQDepartment(id: nil, name: name, mode: .call)) }
                continue
            }
            guard let departmentDictionary = entry as? [String: Any] else { continue }
            let id = departmentDictionary["id"] as? String
            let name = departmentDictionary["name"] as? String
            guard (id?.isEmpty == false) || (name?.isEmpty == false) else { continue }
            let mode = (departmentDictionary["communicationMode"] as? String).flatMap { getCommunicationMode($0) } ?? .call
            out.append(SIQDepartment(id: id, name: name, mode: mode))
        }
        return out
    }

    private func getCommunicationMode(_ mode: String) -> SIQCommunicationMode? {
        switch mode {
        case "CHAT_AND_CALL": return .chatAndCall
        case "CHAT": return .chat
        case "CALL": return .call
        default: return nil
        }
    }

    private func getComponents(_ component: String) -> CallComponent? {
        switch component {
        case "OPERATOR_IMAGE": return .operatorImage
        case "QUEUE_POSITION": return .queuePosition
        case "OPERATOR_NAME": return .operatorName
        case "PRE_CHAT_FORM": return .preChatForm
        default: return nil
        }
    }

    private func getCallStatus(_ state: SalesIQCallState) -> [String: Any] {
        let isIncomingCall: Bool = {
            switch state.direction {
            case .incoming: return true
            default: return false
            }
        }()
        return [
            "status": state.status.stringValue.uppercased(),
            "isIncomingCall": isIncomingCall
        ]
    }

    /// Serializes with the core plugin's shared serializer, so calls and chats have one JSON shape.
    private func conversationDict(_ conversation: SalesIQConversation?) -> [String: Any] {
        return ZohoSalesIQCorePlugin.dictionary(from: conversation)
    }
}

// MARK: - SDK Delegate

extension ZohoSalesIQCallsPlugin: ZohoSalesIQCallDelegate {

    func queuePositionDidChange(for conversationID: String, position: Int) {
        emit(event: QUEUE_POSITION_CHANGED, body: ["conversationId": conversationID, "position": position])
    }
    func callStateDidChange(for state: MobilistenCallsCore.SalesIQCallState) {
        emit(event: CALL_STATE_CHANGED, body: getCallStatus(state))
    }
    func callScreenDidAppear() {}
    func callScreenDidDisappear() {}
    func callScreenDidEnterPiPMode() {}
    func callScreenDidEnterFullScreenMode() {}

    // Forward native call failures to JS as an ERROR event. Payload mirrors Android
    // (SalesIQCallsListener.onError) so both platforms deliver the same { code, message } shape.
    // Signature matches the authoritative MobilistenCallsCore.swiftinterface (label is `call:`,
    // not `withCall call:`) so the @objc optional delegate requirement actually binds.
    func didFailWithError(call: SIQVisitorChat?, error: CallError) {
        emit(event: CALL_ERROR, body: ["code": error.code, "message": error.message])
    }
}

// MARK: - VoIP passthrough (parity with RN's RNZSIQCallsNotificationService.swift —
// mode: String "sandbox"/"production", callback-style not completion-style)

extension ZohoSalesIQCallsPlugin {
    @MainActor
    @objc func enableVoIP(_ token: String, isTestDevice: Bool, mode: String?) {
        let apnsMode: APNSMode = (mode == "sandbox") ? .sandbox : .production
        ZohoSalesIQCalls.enableVoIP(token, isTestDevice: isTestDevice, mode: apnsMode)
    }
    @MainActor
    @objc func handleVoIPNotificationAction(_ info: [AnyHashable: Any], callback: @escaping () -> Void) {
        ZohoSalesIQCalls.handleVOIPNotificationAction(info) {
            callback()
        }
    }

    // MARK: - Cordova exec() dispatch entry points

    @objc(enableVoIP:)
    func enableVoIPCommand(_ command: CDVInvokedUrlCommand) {
        // An empty token would replace the valid one that the native PushKit hook registered.
        guard let token = command.argument(at: 0) as? String, !token.isEmpty else { return }
        let isTestDevice = (command.argument(at: 1) as? Bool) ?? false
        let mode = command.argument(at: 2) as? String
        Task { @MainActor in
            self.enableVoIP(token, isTestDevice: isTestDevice, mode: mode)
        }
    }

    @objc(handleVOIPNotificationAction:)
    func handleVOIPNotificationActionCommand(_ command: CDVInvokedUrlCommand) {
        let info = (command.argument(at: 0) as? [AnyHashable: Any]) ?? [:]
        Task { @MainActor in
            self.handleVoIPNotificationAction(info) {
                self.ok(command)
            }
        }
    }
}
