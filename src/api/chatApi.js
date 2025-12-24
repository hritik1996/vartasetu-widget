import { config } from '../config';

// Start visitor session and get/create conversation
export const startVisitorSession = async (sessionId, currentUrl = '') => {
  try {
    const response = await fetch(`${config.apiBaseUrl}/api/visitors/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        session_id: sessionId,
        current_url: currentUrl || window.location.href,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to start visitor session');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error starting visitor session:', error);
    throw error;
  }
};

// Fetch messages for a conversation
export const fetchMessages = async (conversationId) => {
  try {
    const response = await fetch(
      `${config.apiBaseUrl}/api/conversations/${conversationId}/messages`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error('Failed to fetch messages');
    }

    const data = await response.json();
    return data.messages || [];
  } catch (error) {
    console.error('Error fetching messages:', error);
    throw error;
  }
};

// Send a message via REST API
export const sendMessage = async (conversationId, message, senderType = 'visitor') => {
  try {
    const response = await fetch(
      `${config.apiBaseUrl}/api/conversations/${conversationId}/messages`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message,
          sender_type: senderType,
        }),
      }
    );

    if (!response.ok) {
      throw new Error('Failed to send message');
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};

