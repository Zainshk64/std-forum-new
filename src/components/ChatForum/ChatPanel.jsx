// ChatPanel.jsx
import React, { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bell,
  MessageSquare,
  Plus,
  X,
  Send,
  Trash2,
  Check,
  CheckCheck,
  Loader2,
  Search,
  MoreVertical,
  ArrowLeft,
  AlertTriangle,
} from "lucide-react";
import toast from "react-hot-toast";

// Import API functions
import {
  getConversations,
  sendMessage,
  getConversationMessages,
  markMessageAsRead,
  getUnreadCount,
  deleteMessage,
  initializeSocket,
  getSocket,
  isSocketConnected,
  disconnectSocket,
  joinConversation,
  leaveConversation,
  emitTyping,
  emitNewMessage,
  getCurrentUserId,
} from "../../api/ChatMesg";

// ============ HELPER FUNCTIONS ============

// Format time for display
const formatTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
};

// Format message time
const formatMessageTime = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

// ✅ FIXED: Get sender ID safely (handles both string and object)
const getSenderId = (sender) => {
  if (!sender) return null;
  if (typeof sender === 'string') return sender;
  if (typeof sender === 'object' && sender._id) return sender._id;
  return null;
};

// ✅ FIXED: Get sender info safely
const getSenderInfo = (sender) => {
  if (!sender) return { _id: null, name: 'User', avatar: null };
  if (typeof sender === 'string') {
    return { _id: sender, name: 'User', avatar: null };
  }
  return {
    _id: sender._id || null,
    name: sender.name || 'User',
    avatar: sender.avatar || null
  };
};

// Get other participant from conversation
const getOtherParticipant = (participants, currentUserId) => {
  if (!participants || !Array.isArray(participants)) return null;
  const other = participants.find((p) => {
    const participantId = typeof p === 'string' ? p : p?._id;
    return participantId !== currentUserId;
  });
  return other || participants[0] || null;
};

// ============ AVATAR COMPONENT ============
const Avatar = ({ user, size = "md", showOnline = false, isOnline = false }) => {
  const sizeClasses = {
    sm: "w-8 h-8 text-xs",
    md: "w-11 h-11 text-sm",
    lg: "w-14 h-14 text-lg",
  };

  const name = user?.name || "User";
  const avatar = user?.avatar;

  return (
    <div className="relative flex-shrink-0">
      {avatar ? (
        <img
          src={avatar}
          alt={name}
          className={`${sizeClasses[size]} rounded-xl object-cover shadow-md`}
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
      ) : null}
      <div
        className={`${sizeClasses[size]} rounded-xl bg-gradient-to-br from-purple-500 to-violet-500 items-center justify-center text-white font-bold shadow-md ${avatar ? 'hidden' : 'flex'}`}
      >
        {name[0]?.toUpperCase() || "U"}
      </div>
      {showOnline && (
        <span
          className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 ${
            isOnline ? "bg-green-500" : "bg-gray-400"
          } border-2 border-white rounded-full`}
        />
      )}
    </div>
  );
};

// ============ TYPING INDICATOR COMPONENT ============
const TypingIndicator = () => (
  <div className="flex items-center gap-1 text-purple-600">
    <span className="flex gap-0.5">
      <span
        className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-bounce"
        style={{ animationDelay: "0ms", animationDuration: "0.6s" }}
      />
      <span
        className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-bounce"
        style={{ animationDelay: "150ms", animationDuration: "0.6s" }}
      />
      <span
        className="w-1.5 h-1.5 bg-purple-600 rounded-full animate-bounce"
        style={{ animationDelay: "300ms", animationDuration: "0.6s" }}
      />
    </span>
    <span className="text-xs ml-1">typing...</span>
  </div>
);

// ============ DELETE CONFIRMATION MODAL ============
const DeleteConfirmModal = ({ isOpen, onClose, onConfirm, loading }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertTriangle size={32} className="text-red-600" />
          </div>
          <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Message?</h3>
          <p className="text-sm text-gray-500 mb-6">
            This action cannot be undone. The message will be permanently deleted.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={onConfirm}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-500 to-red-600 text-white font-medium text-sm shadow-lg shadow-red-500/25 hover:shadow-xl transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              Delete
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// ============ NEW CONVERSATION MODAL ============
const NewConversationModal = ({ isOpen, onClose, onStartConversation }) => {
  const [recipientId, setRecipientId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!recipientId.trim() || !message.trim()) {
      toast.error("Please fill all fields");
      return;
    }

    setLoading(true);
    try {
      await onStartConversation(recipientId.trim(), message.trim());
      setRecipientId("");
      setMessage("");
      onClose();
    } catch (error) {
      // Error handled in parent
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-violet-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600 to-violet-600 flex items-center justify-center">
                <MessageSquare size={20} className="text-white" />
              </div>
              <div>
                <h4 className="font-bold text-gray-800">New Conversation</h4>
                <p className="text-xs text-gray-500">Start a new chat</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/50 transition-colors"
            >
              <X size={18} className="text-gray-500" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Recipient User ID
            </label>
            <input
              type="text"
              value={recipientId}
              onChange={(e) => setRecipientId(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
              placeholder="Enter user ID"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all resize-none"
              rows={3}
              placeholder="Type your message..."
              required
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium text-sm hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-violet-600 text-white font-medium text-sm shadow-lg shadow-purple-500/25 hover:shadow-xl transition-all duration-300 disabled:opacity-50 flex items-center gap-2"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              <Send size={16} />
              Send
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

// ============ MESSAGE BUBBLE COMPONENT ============
const MessageBubble = ({ message, isSender, onDelete }) => {
  const [showOptions, setShowOptions] = useState(false);
  const optionsRef = useRef(null);

  // Close options when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (optionsRef.current && !optionsRef.current.contains(event.target)) {
        setShowOptions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Check if message is deleted for current user
  if (message.isDeleted?.sender && isSender) return null;
  if (message.isDeleted?.recipient && !isSender) return null;

  const senderInfo = getSenderInfo(message.sender);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2 }}
      className={`flex ${isSender ? "justify-end" : "justify-start"} group`}
    >
      <div
        className={`flex items-end gap-2 max-w-[80%] ${
          isSender ? "flex-row-reverse" : ""
        }`}
      >
        {/* Avatar for received messages */}
        {!isSender && (
          <Avatar user={senderInfo} size="sm" />
        )}

        {/* Message Content */}
        <div className="relative" ref={optionsRef}>
          <div
            className={`px-4 py-2.5 rounded-2xl ${
              isSender
                ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-br-md"
                : "bg-gray-100 text-gray-800 rounded-bl-md"
            }`}
          >
            <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">
              {message.content}
            </p>
            <div
              className={`flex items-center justify-end gap-1 mt-1 ${
                isSender ? "text-white/70" : "text-gray-400"
              }`}
            >
              <span className="text-xs">
                {formatMessageTime(message.createdAt)}
              </span>
              {isSender && (
                message.isRead ? (
                  <CheckCheck size={14} className="text-blue-300" />
                ) : (
                  <Check size={14} />
                )
              )}
            </div>
          </div>

          {/* Options Button for sender */}
          {isSender && (
            <button
              onClick={() => setShowOptions(!showOptions)}
              className="absolute -left-8 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white shadow-md opacity-0 group-hover:opacity-100 transition-all hover:bg-gray-50"
            >
              <MoreVertical size={14} className="text-gray-500" />
            </button>
          )}

          {/* Options Menu */}
          <AnimatePresence>
            {showOptions && isSender && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, x: 10 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9, x: 10 }}
                className="absolute right-full mr-2 top-0 bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden z-20"
              >
                <button
                  onClick={() => {
                    onDelete(message._id);
                    setShowOptions(false);
                  }}
                  className="flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors w-full"
                >
                  <Trash2 size={14} />
                  Delete
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
};

// ============ CHAT BOX COMPONENT ============
const ChatBox = ({ conversation, onClose, currentUserId, onMessageSent, onNewMessage }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ open: false, messageId: null });
  const [deleting, setDeleting] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const isTypingRef = useRef(false);

  const otherParticipant = getOtherParticipant(conversation.participants, currentUserId);

  // Scroll to bottom
  const scrollToBottom = useCallback((behavior = "smooth") => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior });
    }
  }, []);

  // Fetch messages
  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getConversationMessages(conversation._id);
      setMessages(data.messages || []);

      // Mark unread messages as read
      const unreadMessages = (data.messages || []).filter((msg) => {
        const senderId = getSenderId(msg.sender);
        return !msg.isRead && senderId !== currentUserId;
      });
      
      // Mark messages as read in background
      Promise.all(
        unreadMessages.map((msg) => markMessageAsRead(msg._id).catch(() => {}))
      );
    } catch (error) {
      toast.error(error.message || "Failed to load messages");
    } finally {
      setLoading(false);
    }
  }, [conversation._id, currentUserId]);

  // Setup socket listeners
  useEffect(() => {
    fetchMessages();
    joinConversation(conversation._id);

    const socket = getSocket();
    
    if (socket) {
      // ✅ FIXED: Handle new message with proper sender ID extraction
      const handleNewMessage = (message) => {
        console.log('📨 Received message:', message);
        
        // Check if message belongs to this conversation
        const messageConversationId = message.conversation?._id || message.conversation;
        
        if (messageConversationId === conversation._id) {
          setMessages((prev) => {
            // Avoid duplicates
            const exists = prev.some((m) => m._id === message._id);
            if (exists) return prev;
            return [...prev, message];
          });

          // Mark as read if from other user
          const senderId = getSenderId(message.sender);
          if (senderId && senderId !== currentUserId) {
            markMessageAsRead(message._id).catch(() => {});
          }
        }
      };

      // ✅ FIXED: Handle typing indicator
      const handleTyping = (data) => {
        console.log('⌨️ Typing event:', data);
        const { conversationId, userId, isTyping } = data;
        if (conversationId === conversation._id && userId !== currentUserId) {
          setOtherUserTyping(isTyping);
          
          // Auto-hide typing indicator after 3 seconds
          if (isTyping) {
            setTimeout(() => setOtherUserTyping(false), 3000);
          }
        }
      };

      // ✅ FIXED: Handle message read status
      const handleMessageRead = (data) => {
        console.log('👁️ Message read:', data);
        const { messageId, conversationId } = data;
        if (conversationId === conversation._id) {
          setMessages((prev) =>
            prev.map((msg) =>
              msg._id === messageId ? { ...msg, isRead: true } : msg
            )
          );
        }
      };

      // Register listeners
      socket.on("newMessage", handleNewMessage);
      socket.on("message", handleNewMessage); // Some backends use 'message' event
      socket.on("receiveMessage", handleNewMessage); // Alternative event name
      socket.on("typing", handleTyping);
      socket.on("userTyping", handleTyping);
      socket.on("messageRead", handleMessageRead);

      // Cleanup
      return () => {
        leaveConversation(conversation._id);
        socket.off("newMessage", handleNewMessage);
        socket.off("message", handleNewMessage);
        socket.off("receiveMessage", handleNewMessage);
        socket.off("typing", handleTyping);
        socket.off("userTyping", handleTyping);
        socket.off("messageRead", handleMessageRead);
      };
    }

    return () => {
      leaveConversation(conversation._id);
    };
  }, [conversation._id, currentUserId, fetchMessages]);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom(loading ? "auto" : "smooth");
  }, [messages, scrollToBottom, loading]);

  // Focus input on mount
  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 100);
  }, []);

  // Handle typing indicator emission
  const handleTyping = useCallback(() => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      emitTyping(conversation._id, true);
    }

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Set timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      emitTyping(conversation._id, false);
    }, 1500);
  }, [conversation._id]);

  // Cleanup typing timeout on unmount
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      if (isTypingRef.current) {
        emitTyping(conversation._id, false);
      }
    };
  }, [conversation._id]);

  // Send message
  const handleSend = async () => {
    const messageText = newMessage.trim();
    if (!messageText || sending) return;

    // Stop typing indicator
    if (isTypingRef.current) {
      isTypingRef.current = false;
      emitTyping(conversation._id, false);
    }
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    setSending(true);
    setNewMessage(""); // Clear immediately for better UX

    try {
      const otherUserId = typeof otherParticipant === 'string' 
        ? otherParticipant 
        : otherParticipant?._id;

      if (!otherUserId) {
        throw new Error("Invalid recipient");
      }

      const data = await sendMessage(otherUserId, messageText);
      
      // Add message to local state
      setMessages((prev) => {
        const exists = prev.some((m) => m._id === data.message._id);
        if (exists) return prev;
        return [...prev, data.message];
      });

      // Emit via socket for real-time
      emitNewMessage(data.message);
      
      // Notify parent
      if (onMessageSent) onMessageSent();
      if (onNewMessage) onNewMessage(data.message);

    } catch (error) {
      toast.error(error.message || "Failed to send message");
      setNewMessage(messageText); // Restore message on error
    } finally {
      setSending(false);
      inputRef.current?.focus();
    }
  };

  // Delete message
  const handleDelete = async () => {
    if (!deleteModal.messageId) return;

    setDeleting(true);
    try {
      await deleteMessage(deleteModal.messageId);
      setMessages((prev) =>
        prev.filter((msg) => msg._id !== deleteModal.messageId)
      );
      toast.success("Message deleted");
      setDeleteModal({ open: false, messageId: null });
    } catch (error) {
      toast.error(error.message || "Failed to delete message");
    } finally {
      setDeleting(false);
    }
  };

  // Handle key press
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/50 backdrop-blur-sm"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ y: 20, scale: 0.95 }}
          animate={{ y: 0, scale: 1 }}
          exit={{ y: 20, scale: 0.95 }}
          className="w-full max-w-lg bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col h-[90vh] sm:h-[85vh] max-h-[600px]"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="p-3 sm:p-4 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-violet-50 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-white/50 transition-colors lg:hidden"
              >
                <ArrowLeft size={20} className="text-gray-600" />
              </button>
              <Avatar user={otherParticipant} showOnline isOnline={true} />
              <div className="min-w-0">
                <h4 className="font-bold text-gray-800 truncate">
                  {otherParticipant?.name || "User"}
                </h4>
                <div className="h-4">
                  {otherUserTyping ? (
                    <TypingIndicator />
                  ) : (
                    <p className="text-xs text-green-600">Online</p>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/50 transition-colors"
            >
              <X size={20} className="text-gray-500" />
            </button>
          </div>

          {/* Messages Area */}
          <div 
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-3 bg-gray-50/50"
          >
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
              </div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                  <MessageSquare size={32} className="text-purple-500" />
                </div>
                <p className="text-gray-500 text-sm">No messages yet</p>
                <p className="text-gray-400 text-xs mt-1">Start the conversation!</p>
              </div>
            ) : (
              <>
                {messages.map((message) => {
                  const senderId = getSenderId(message.sender);
                  return (
                    <MessageBubble
                      key={message._id}
                      message={message}
                      isSender={senderId === currentUserId}
                      onDelete={(id) => setDeleteModal({ open: true, messageId: id })}
                    />
                  );
                })}
                
                {/* Typing indicator in message area */}
                {otherUserTyping && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2"
                  >
                    <Avatar user={otherParticipant} size="sm" />
                    <div className="bg-gray-100 rounded-2xl rounded-bl-md px-4 py-3">
                      <TypingIndicator />
                    </div>
                  </motion.div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 sm:p-4 border-t border-gray-100 bg-white flex-shrink-0">
            <div className="flex items-center gap-2 sm:gap-3">
              <input
                ref={inputRef}
                type="text"
                value={newMessage}
                onChange={(e) => {
                  setNewMessage(e.target.value);
                  handleTyping();
                }}
                onKeyDown={handleKeyDown}
                placeholder="Type a message..."
                className="flex-1 px-3 sm:px-4 py-2.5 sm:py-3 border border-gray-200 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 focus:bg-white transition-all text-sm"
                disabled={sending}
              />
              <button
                onClick={handleSend}
                disabled={!newMessage.trim() || sending}
                className="p-2.5 sm:p-3 bg-gradient-to-r from-purple-600 to-violet-600 text-white rounded-xl shadow-lg shadow-purple-500/25 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 disabled:opacity-50 disabled:transform-none disabled:cursor-not-allowed"
              >
                {sending ? (
                  <Loader2 size={20} className="animate-spin" />
                ) : (
                  <Send size={20} />
                )}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteModal.open && (
          <DeleteConfirmModal
            isOpen={deleteModal.open}
            onClose={() => setDeleteModal({ open: false, messageId: null })}
            onConfirm={handleDelete}
            loading={deleting}
          />
        )}
      </AnimatePresence>
    </>
  );
};

// ============ MAIN CHAT PANEL COMPONENT ============
const ChatPanel = () => {
  const [conversations, setConversations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unreadCount, setUnreadCount] = useState(0);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [showNewConversation, setShowNewConversation] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [socketConnected, setSocketConnected] = useState(false);

  const currentUserId = getCurrentUserId();

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    try {
      const data = await getConversations();
      setConversations(data.conversations || []);
    } catch (error) {
      console.error("Failed to load conversations:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    try {
      const data = await getUnreadCount();
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error("Failed to fetch unread count:", error);
    }
  }, []);

  // Initialize socket and fetch data
  useEffect(() => {
    if (!currentUserId) {
      console.warn("No user ID found");
      setLoading(false);
      return;
    }

    // Initialize socket
    const socket = initializeSocket(currentUserId);
    
    if (socket) {
      socket.on('connect', () => {
        setSocketConnected(true);
        console.log('✅ Socket connected in ChatPanel');
      });

      socket.on('disconnect', () => {
        setSocketConnected(false);
        console.log('❌ Socket disconnected in ChatPanel');
      });

      // ✅ Listen for new messages to update conversation list
      const handleNewMessage = (message) => {
        console.log('📨 New message in ChatPanel:', message);
        fetchConversations();
        fetchUnreadCount();
      };

      socket.on("newMessage", handleNewMessage);
      socket.on("message", handleNewMessage);
      socket.on("receiveMessage", handleNewMessage);
    }

    // Fetch initial data
    fetchConversations();
    fetchUnreadCount();

    // Cleanup
    return () => {
      const socket = getSocket();
      if (socket) {
        socket.off("newMessage");
        socket.off("message");
        socket.off("receiveMessage");
        socket.off('connect');
        socket.off('disconnect');
      }
    };
  }, [currentUserId, fetchConversations, fetchUnreadCount]);

  // Refresh conversations periodically (fallback for socket issues)
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isSocketConnected()) {
        fetchConversations();
        fetchUnreadCount();
      }
    }, 10000); // Every 10 seconds if socket is disconnected

    return () => clearInterval(interval);
  }, [fetchConversations, fetchUnreadCount]);

  // Start new conversation
  const handleStartConversation = async (recipientId, message) => {
    try {
      await sendMessage(recipientId, message);
      toast.success("Conversation started!");
      fetchConversations();
    } catch (error) {
      toast.error(error.message || "Failed to start conversation");
      throw error;
    }
  };

  // Handle message sent
  const handleMessageSent = useCallback(() => {
    fetchConversations();
    fetchUnreadCount();
  }, [fetchConversations, fetchUnreadCount]);

  // Handle new message from chat box
  const handleNewMessage = useCallback(() => {
    fetchConversations();
  }, [fetchConversations]);

  // Filter conversations based on search
  const filteredConversations = conversations.filter((conv) => {
    if (!searchQuery.trim()) return true;
    const otherUser = getOtherParticipant(conv.participants, currentUserId);
    const name = otherUser?.name || "";
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <>
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-gray-100 bg-gradient-to-r from-purple-50 to-violet-50">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-bold text-gray-800 flex items-center gap-2">
              <MessageSquare size={18} className="text-purple-600" />
              Messages
              {/* Socket status indicator */}
              <span 
                className={`w-2 h-2 rounded-full ${socketConnected ? 'bg-green-500' : 'bg-red-500'}`}
                title={socketConnected ? 'Connected' : 'Disconnected'}
              />
            </h4>
            <div className="relative">
              <Bell
                size={18}
                className="text-gray-500 cursor-pointer hover:text-purple-600 transition-colors"
              />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-white text-xs flex items-center justify-center animate-pulse">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </div>
          </div>

          {/* Search */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-400 transition-all"
            />
            <Search
              size={16}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-purple-600" />
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center px-4">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
                <MessageSquare size={28} className="text-purple-500" />
              </div>
              <p className="text-gray-600 font-medium mb-1">
                {searchQuery ? "No conversations found" : "No conversations yet"}
              </p>
              <p className="text-gray-400 text-sm">
                {searchQuery ? "Try a different search" : "Start chatting with someone!"}
              </p>
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const otherUser = getOtherParticipant(conv.participants, currentUserId);
              const lastMessage = conv.lastMessage;
              const lastSenderId = getSenderId(lastMessage?.sender);
              const isSender = lastSenderId === currentUserId;

              return (
                <button
                  key={conv._id}
                  onClick={() => setSelectedConversation(conv)}
                  className="w-full text-left p-3 sm:p-4 hover:bg-purple-50/50 transition-colors flex items-center gap-3"
                >
                  <Avatar user={otherUser} showOnline isOnline={true} />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-gray-800 text-sm truncate">
                        {otherUser?.name || "User"}
                      </p>
                      <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                        {formatTime(conv.lastActivity)}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 truncate flex items-center gap-1">
                      {isSender && (
                        lastMessage?.isRead ? (
                          <CheckCheck size={12} className="text-blue-500 flex-shrink-0" />
                        ) : (
                          <Check size={12} className="text-gray-400 flex-shrink-0" />
                        )
                      )}
                      <span className="truncate">
                        {lastMessage?.content || "No messages yet"}
                      </span>
                    </p>
                  </div>

                  {conv.unreadCount > 0 && (
                    <div className="w-5 h-5 bg-gradient-to-r from-purple-600 to-violet-600 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-md flex-shrink-0">
                      {conv.unreadCount > 9 ? "9+" : conv.unreadCount}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* New Conversation Button */}
        {/* <div className="p-3 sm:p-4 border-t border-gray-100">
          <button
            onClick={() => setShowNewConversation(true)}
            className="w-full py-3 rounded-xl border-2 border-dashed border-purple-200 text-purple-600 text-sm font-medium hover:bg-purple-50 hover:border-purple-300 transition-all duration-300 flex items-center justify-center gap-2"
          >
            <Plus size={16} /> New Conversation
          </button>
        </div> */}
      </div>

      {/* Chat Box Modal */}
      <AnimatePresence>
        {selectedConversation && (
          <ChatBox
            key={selectedConversation._id}
            conversation={selectedConversation}
            onClose={() => {
              setSelectedConversation(null);
              fetchConversations();
              fetchUnreadCount();
            }}
            currentUserId={currentUserId}
            onMessageSent={handleMessageSent}
            onNewMessage={handleNewMessage}
          />
        )}
      </AnimatePresence>

      {/* New Conversation Modal */}
      <AnimatePresence>
        {showNewConversation && (
          <NewConversationModal
            isOpen={showNewConversation}
            onClose={() => setShowNewConversation(false)}
            onStartConversation={handleStartConversation}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatPanel;