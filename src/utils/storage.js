// localStorage helper functions
const SESSION_ID_KEY = 'vartasetu_session_id';
const CONVERSATION_ID_KEY = 'vartasetu_conversation_id';

// Generate a unique session ID
export const generateSessionId = () => {
  return `visitor_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
};

// Get or create session ID
export const getSessionId = () => {
  let sessionId = localStorage.getItem(SESSION_ID_KEY);
  if (!sessionId) {
    sessionId = generateSessionId();
    localStorage.setItem(SESSION_ID_KEY, sessionId);
  }
  return sessionId;
};

// Save conversation ID
export const saveConversationId = (conversationId) => {
  localStorage.setItem(CONVERSATION_ID_KEY, conversationId);
};

// Get conversation ID
export const getConversationId = () => {
  return localStorage.getItem(CONVERSATION_ID_KEY);
};

// Clear all stored data
export const clearStorage = () => {
  localStorage.removeItem(SESSION_ID_KEY);
  localStorage.removeItem(CONVERSATION_ID_KEY);
};

