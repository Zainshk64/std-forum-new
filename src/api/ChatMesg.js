// ChatMesg.js
import { io } from 'socket.io-client';

// Base URL for API
const BASE_URL = 'https://std-backend-production.up.railway.app';

// ============ HELPER FUNCTIONS ============

// Get token from localStorage
const getToken = () => localStorage.getItem('authToken');

// Get current user ID from localStorage
export const getCurrentUserId = () => JSON.parse(localStorage.getItem('userId'));

// Default headers with auth
const getHeaders = () => ({
  'Content-Type': 'application/json',
  'Authorization': `Bearer ${getToken()}`
});

// Handle API response
const handleResponse = async (response) => {
  const data = await response.json();
  
  if (!response.ok) {
    if (response.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/auth';
    }
    throw new Error(data.message || 'Something went wrong');
  }
  
  return data;
};

// ============ MESSAGE APIs ============

/**
 * Get all conversations for current user
 * GET /api/messages/conversations
 */
export const getConversations = async () => {
  try {
    const response = await fetch(`${BASE_URL}/api/messages/conversations`, {
      method: 'GET',
      headers: getHeaders()
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching conversations:', error);
    throw error;
  }
};

/**
 * Send a message to a user
 * POST /api/messages/send
 */
export const sendMessage = async (recipientId, content) => {
  try {
    const response = await fetch(`${BASE_URL}/api/messages/send`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ recipientId, content })
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

/**
 * Get messages in a conversation
 * GET /api/messages/conversations/:conversationId
 */
export const getConversationMessages = async (conversationId, page = 1, limit = 50) => {
  try {
    const response = await fetch(
      `${BASE_URL}/api/messages/conversations/${conversationId}?page=${page}&limit=${limit}`,
      {
        method: 'GET',
        headers: getHeaders()
      }
    );
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching messages:', error);
    throw error;
  }
};

/**
 * Mark message as read
 * PUT /api/messages/:messageId/read
 */
export const markMessageAsRead = async (messageId) => {
  try {
    const response = await fetch(`${BASE_URL}/api/messages/${messageId}/read`, {
      method: 'PUT',
      headers: getHeaders()
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error marking message as read:', error);
    throw error;
  }
};

/**
 * Get unread message count
 * GET /api/messages/unread-count
 */
export const getUnreadCount = async () => {
  try {
    const response = await fetch(`${BASE_URL}/api/messages/unread-count`, {
      method: 'GET',
      headers: getHeaders()
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching unread count:', error);
    throw error;
  }
};

/**
 * Delete a message
 * DELETE /api/messages/:messageId
 */
export const deleteMessage = async (messageId) => {
  try {
    const response = await fetch(`${BASE_URL}/api/messages/${messageId}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error deleting message:', error);
    throw error;
  }
};

// ============ SOCKET.IO SETUP ============


let socket = null;
let socketInitialized = false;

/**
 * Initialize Socket.io connection
 */
export const initializeSocket = (userId) => {
  // Return existing socket if already connected
  if (socket && socket.connected) {
    console.log('Socket already connected:', socket.id);
    return socket;
  }

  // Disconnect existing socket if any
  if (socket) {
    socket.disconnect();
  }

  const token = getToken();
  
  socket = io(BASE_URL, {
    auth: {
      token: token
    },
    query: {
      userId: userId
    },
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 10,
    reconnectionDelay: 1000,
    reconnectionDelayMax: 5000,
    timeout: 20000,
  });

  socket.on('connect', () => {
    console.log('✅ Socket connected:', socket.id);
    socketInitialized = true;
    
    // Emit user online status
    socket.emit('userOnline', userId);
  });

  socket.on('disconnect', (reason) => {
    console.log('❌ Socket disconnected:', reason);
    socketInitialized = false;
  });

  socket.on('connect_error', (error) => {
    console.error('⚠️ Socket connection error:', error.message);
  });

  socket.on('reconnect', (attemptNumber) => {
    console.log('🔄 Socket reconnected after', attemptNumber, 'attempts');
  });

  return socket;
};

/**
 * Get socket instance
 * 
 */

export const getSocket = () => {
  return socket;
};
export const isSocketConnected = () => {
  return socket && socket.connected;
};

/**
 * Disconnect socket
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    socketInitialized = false;
  }
};

/**
 * Join a conversation room
 */
export const joinConversation = (conversationId) => {
  if (socket && socket.connected) {
    socket.emit('joinConversation', conversationId);
    console.log('📥 Joined conversation:', conversationId);
  }
};

/**
 * Leave a conversation room
 */
export const leaveConversation = (conversationId) => {
  if (socket && socket.connected) {
    socket.emit('leaveConversation', conversationId);
    console.log('📤 Left conversation:', conversationId);
  }
};

/**
 * Emit typing status
 */
export const emitTyping = (conversationId, isTyping) => {
  if (socket && socket.connected) {
    socket.emit('typing', { 
      conversationId, 
      isTyping,
      userId: getCurrentUserId()
    });
  }
};

/**
 * Emit new message via socket (for real-time)
 */
export const emitNewMessage = (message) => {
  if (socket && socket.connected) {
    socket.emit('sendMessage', message);
  }
};

// ============ EXPORT DEFAULT ============
const ChatMesgApi = {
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
  getCurrentUserId
};
export default ChatMesgApi;