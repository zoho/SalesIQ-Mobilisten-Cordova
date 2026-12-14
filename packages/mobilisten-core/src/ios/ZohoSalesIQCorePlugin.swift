//
//  ZohoSalesIQCorePlugin.swift
//  @zoho-corp/cordova-salesiq-mobilisten-core
//

import Foundation
import Mobilisten
import MobilistenCore

/**
 Cordova plugin for the Core package.

 Core is mostly a JS-only contract (shared types, helpers and the cross-module
 listener registry) plus the `MobilistenCore` pod dependency declared via
 plugin.xml. The chat and calls modules expose the real Cordova actions; this
 plugin answers a `ping` action used by sample apps to confirm Core is
 installed.

 It also hosts the Swift helpers that the dependent plugins share: the conversation
 serializers, the Knowledge Base screen builder and the refreshData bridge. The fixed Objective-C name lets
 ZohoSalesIQPlugin.m find this class with NSClassFromString, without importing the
 app's generated "<App>-Swift.h" header, whose name depends on the app.
 */
@objc(ZohoSalesIQCorePlugin)
class ZohoSalesIQCorePlugin: CDVPlugin {

    @objc(ping:)
    func ping(_ command: CDVInvokedUrlCommand) {
        let result = CDVPluginResult(status: .ok, messageAs: "@zoho-corp/cordova-salesiq-mobilisten-core")
        self.commandDelegate?.send(result, callbackId: command.callbackId)
    }

    // MARK: - Conversation serializers

    /// Serializes a chat that the chat APIs and chat events return into the JS
    /// `SalesIQChatConversation` shape, the same shape as `dictionary(from:)` gives a chat
    /// conversation. Returns an empty dictionary for a nil chat or a chat without an ID.
    /// `Chat.getList()` uses it only because the native chat list returns `SIQVisitorChat`. When
    /// the native list returns `SalesIQConversation`, serialize that with `dictionary(from:)`.
    @objc(dictionaryFromVisitorChat:)
    static func dictionary(fromVisitorChat chat: SIQVisitorChat?) -> [String: Any] {
        var out: [String: Any] = [:]
        guard let chat = chat, let id = chat.referenceID else { return out }
        out["type"] = "chat"
        out["id"] = id
        out["question"] = chat.question
        out["attenderId"] = chat.attenderID
        out["attenderName"] = chat.attenderName
        out["attenderEmail"] = chat.attenderEmail
        out["departmentName"] = chat.departmentName
        out["feedback"] = chat.feedback
        out["rating"] = chat.rating
        out["queuePosition"] = chat.queuePosition
        out["isBotAttender"] = chat.isBotAttender
        out["status"] = chatStatus(chat.status)
        out["unreadCount"] = chat.unreadCount
        let message = chat.lastMessage
        if message.text != nil || message.sender != nil || message.file != nil || message.time != nil {
            var last: [String: Any] = [:]
            last["sender"] = message.sender
            last["text"] = message.text
            last["time"] = milliseconds(message.time)
            last["isRead"] = message.isRead
            if let file = message.file {
                var fileDict: [String: Any] = [:]
                fileDict["name"] = file.name
                fileDict["contentType"] = file.contentType
                fileDict["comment"] = file.comment
                fileDict["size"] = file.size
                last["file"] = fileDict
            }
            out["lastSalesIQMessage"] = last
        }
        return out
    }

    /// Serializes a conversation into the JS `SalesIQConversation` shape: a chat (`type`
    /// `"chat"`) or a call (`type` `"call"`). Returns an empty dictionary for a nil conversation
    /// or one of an unknown kind.
    @objc(dictionaryFromConversation:)
    static func dictionary(from conversation: SalesIQConversation?) -> [String: Any] {
        var out: [String: Any] = [:]
        guard let conversation = conversation else { return out }
        if let chat = conversation as? SalesIQChat {
            out["type"] = "chat"
            out["isBotAttender"] = chat.isBotAttender
            out["status"] = chatStatus(chat.status)
            out["unreadCount"] = chat.unreadCount
            if let last = chat.lastMessage {
                var message: [String: Any] = [:]
                message["sender"] = last.sender?.name
                message["senderId"] = last.sender?.id
                message["text"] = last.text
                message["time"] = milliseconds(last.time)
                message["isRead"] = last.isRead
                message["sentByVisitor"] = last.sentByUser
                message["status"] = messageStatus(last.status)
                if let file = last.file {
                    var fileDict: [String: Any] = [:]
                    fileDict["name"] = file.name
                    fileDict["contentType"] = file.contentType
                    fileDict["comment"] = file.comment
                    fileDict["size"] = file.size
                    message["file"] = fileDict
                }
                out["lastSalesIQMessage"] = message
            }
        } else if let call = conversation as? SalesIQCall {
            out["type"] = "call"
            if call.status != .none {
                out["status"] = call.status.stringValue.uppercased()
            }
        } else {
            return out
        }
        out["id"] = conversation.id
        out["customConversationId"] = conversation.customConversationId
        out["question"] = conversation.question
        out["attenderId"] = conversation.attenderId
        out["attenderName"] = conversation.attenderName
        out["attenderEmail"] = conversation.attenderEmail
        out["departmentName"] = conversation.departmentName
        out["feedback"] = conversation.feedback
        out["rating"] = conversation.rating
        out["queuePosition"] = conversation.queuePosition
        if let media = conversation.media {
            var mediaDictionary: [String: Any] = [:]
            mediaDictionary["id"] = media.id
            mediaDictionary["endTime"] = media.endTime.flatMap { Int64($0) }
            mediaDictionary["initiatedBy"] = userType(media.initiatedBy)
            mediaDictionary["pickupTime"] = media.pickupTime.flatMap { Int64($0) }
            mediaDictionary["connectedTime"] = media.connectedTime.flatMap { Int64($0) }
            if media.status != .none { mediaDictionary["status"] = media.status.stringValue.uppercased() }
            mediaDictionary["endedBy"] = userType(media.endedBy)
            mediaDictionary["type"] = media.type
            mediaDictionary["createdTime"] = media.createdTime.flatMap { Int64($0) }
            out["media"] = mediaDictionary
        }
        return out
    }

    /// Maps a native chat status to the JS `ChatStatus` value. The SDK itself reports a stored open
    /// chat as `connected` (LCSharedHandler.getConversationStatus), so `open` maps to `CONNECTED`.
    private static func chatStatus(_ status: MobilistenCore.ChatStatus) -> String? {
        switch status {
        case .waiting: return "WAITING"
        case .triggered: return "TRIGGERED"
        case .proactive: return "PROACTIVE"
        case .open, .connected: return "CONNECTED"
        case .missed: return "MISSED"
        case .closed, .ended: return "CLOSED"
        case .all: return nil
        @unknown default: return nil
        }
    }

    private static func messageStatus(_ status: SalesIQMessageStatus) -> String? {
        switch status {
        case .sending: return "SENDING"
        case .uploading: return "UPLOADING"
        case .sent: return "SENT"
        case .failed: return "FAILED"
        @unknown default: return nil
        }
    }

    private static func userType(_ type: MobilistenCore.UserType) -> String? {
        switch type {
        case .user: return "VISITOR"
        case .agent: return "OPERATOR"
        default: return nil
        }
    }

    /// Times are sent to JS in milliseconds since the epoch, the same as on Android.
    private static func milliseconds(_ date: Date?) -> Int64? {
        guard let date = date else { return nil }
        return Int64((date.timeIntervalSince1970 * 1000).rounded())
    }

    // MARK: - Knowledge Base screen

    /// Builds the Knowledge Base screen that `present` opens. The native
    /// ZSIQKnowledgeBase(type:id:) initializer is not visible to Objective-C, so
    /// ZohoSalesIQPlugin.m builds the screen through this helper.
    /// - Parameters:
    ///   - type: `articles` or `faqs`.
    ///   - id: The ID of the article or FAQ to open, or `nil` to open the list.
    /// - Returns: The screen, or `nil` when `type` is not a supported resource type.
    @objc(knowledgeBaseScreenWithType:id:)
    static func knowledgeBaseScreen(type: String, id: String?) -> ZSIQScreen? {
        switch type {
        case "articles":
            return ZSIQKnowledgeBase(type: .articles, id: id)
        case "faqs":
            return ZSIQKnowledgeBase(type: .faqs, id: id)
        default:
            return nil
        }
    }

    // MARK: - refreshData bridge

    /// Asks the conversation data provider for new fields for a conversation. The native
    /// ZohoSalesIQ.refreshData(_:completion:) takes the Swift-only enum SalesIQData, so
    /// Objective-C cannot call it directly. Mirrors the React Native iOS bridge.
    /// - Parameters:
    ///   - type: `displayFields` or `secretFields` (not case-sensitive).
    ///   - conversationId: The ID of the conversation.
    ///   - completion: Called with `nil` values on success, or with the native error code and message.
    /// - Returns: `false` when `type` is not a supported refresh type. The completion is not called then.
    @objc(refreshDataWithType:conversationId:completion:)
    static func refreshData(type: String, conversationId: String,
                            completion: @escaping (NSNumber?, String?) -> Void) -> Bool {
        let data: SalesIQData
        switch type.lowercased() {
        case "displayfields":
            data = .displayFields(conversationId)
        case "secretfields":
            data = .secretFields(conversationId)
        default:
            return false
        }
        ZohoSalesIQ.refreshData(data) { error in
            if let error = error {
                completion(NSNumber(value: error.code), error.message)
            } else {
                completion(nil, nil)
            }
        }
        return true
    }
}
