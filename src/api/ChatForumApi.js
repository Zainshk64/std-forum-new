// ChatForumApi.js
// Base URL for API
const BASE_URL = 'https://std-backend-production.up.railway.app';

// ============ HELPER FUNCTIONS ============

// Get token from localStorage
const getToken = () => localStorage.getItem('authToken');

// Get user role from localStorage
export const getUserRole = () => JSON.parse(localStorage.getItem('role')); // 'admin' or 'student'

// Check if user is admin
export const isAdmin = () => getUserRole() === 'admin';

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
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      window.location.href = '/auth';
    }
    throw new Error(data.message || 'Something went wrong');
  }
  
  return data;
};

// ============ FORUM APIs ============

// Get all forums
export const getAllForums = async () => {
  try {
    const response = await fetch(`${BASE_URL}/api/forums`, {
      method: 'GET',
      headers: getHeaders()
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching forums:', error);
    throw error;
  }
};

// Get single forum with threads (with pagination)
export const getForumById = async (forumId, page = 1, limit = 20, sort = '-lastActivity') => {
  try {
    const response = await fetch(
      `${BASE_URL}/api/forums/${forumId}?page=${page}&limit=${limit}&sort=${sort}`,
      {
        method: 'GET',
        headers: getHeaders()
      }
    );
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching forum:', error);
    throw error;
  }
};

// Create forum (Admin only)
export const createForum = async (forumData) => {
  try {
    const response = await fetch(`${BASE_URL}/api/forums`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(forumData)
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error creating forum:', error);
    throw error;
  }
};

// Update forum (Admin only)
export const updateForum = async (forumId, forumData) => {
  try {
    const response = await fetch(`${BASE_URL}/api/forums/${forumId}`, {
      method: 'PUT',
      headers: getHeaders(),
      body: JSON.stringify(forumData)
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error updating forum:', error);
    throw error;
  }
};

// ============ THREAD APIs ============

// Create thread
export const createThread = async (threadData) => {
  try {
    const response = await fetch(`${BASE_URL}/api/threads`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify(threadData)
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error creating thread:', error);
    throw error;
  }
};

// Get single thread
export const getThreadById = async (threadId) => {
  try {
    const response = await fetch(`${BASE_URL}/api/threads/${threadId}`, {
      method: 'GET',
      headers: getHeaders()
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error fetching thread:', error);
    throw error;
  }
};

// Reply to thread
export const replyToThread = async (threadId, content) => {
  try {
    const response = await fetch(`${BASE_URL}/api/threads/${threadId}/reply`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ content })
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error posting reply:', error);
    throw error;
  }
};

// Vote on thread (upvote/downvote)
export const voteOnThread = async (threadId, voteType) => {
  try {
    const response = await fetch(`${BASE_URL}/api/threads/${threadId}/vote`, {
      method: 'POST',
      headers: getHeaders(),
      body: JSON.stringify({ voteType }) // 'upvote' or 'downvote'
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error voting on thread:', error);
    throw error;
  }
};

// Vote on reply
export const voteOnReply = async (threadId, replyId, voteType) => {
  try {
    const response = await fetch(
      `${BASE_URL}/api/threads/${threadId}/replies/${replyId}/vote`,
      {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ voteType })
      }
    );
    return await handleResponse(response);
  } catch (error) {
    console.error('Error voting on reply:', error);
    throw error;
  }
};

// Search threads
export const searchThreads = async (query, forumId = '', tags = '', page = 1, limit = 20) => {
  try {
    let url = `${BASE_URL}/api/threads/search?query=${encodeURIComponent(query)}&page=${page}&limit=${limit}`;
    if (forumId) url += `&forum=${forumId}`;
    if (tags) url += `&tags=${encodeURIComponent(tags)}`;
    
    const response = await fetch(url, {
      method: 'GET',
      headers: getHeaders()
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error searching threads:', error);
    throw error;
  }
};

// Delete thread
export const deleteThread = async (threadId) => {
  try {
    const response = await fetch(`${BASE_URL}/api/threads/${threadId}`, {
      method: 'DELETE',
      headers: getHeaders()
    });
    return await handleResponse(response);
  } catch (error) {
    console.error('Error deleting thread:', error);
    throw error;
  }
};

// ============ EXPORT DEFAULT ============
const ChatForumApi = {
  // Forum
  getAllForums,
  getForumById,
  createForum,
  updateForum,
  // Thread
  createThread,
  getThreadById,
  replyToThread,
  voteOnThread,
  voteOnReply,
  searchThreads,
  deleteThread,
  // Helpers
  getUserRole,
  isAdmin
};

export default ChatForumApi;