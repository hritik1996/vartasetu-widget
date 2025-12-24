import { useState, useEffect, useRef, useCallback } from 'react';
import io from 'socket.io-client';
import { config } from '../config';
import { getSessionId, saveConversationId, getConversationId } from '../utils/storage';
import { startVisitorSession, fetchMessages, sendMessage } from '../api/chatApi';

export const useChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  // Initialize chat when widget opens
  useEffect(() => {
    if (isOpen && !conversationId) {
      initializeChat();
    }
  }, [isOpen]);

  // Setup socket connection when conversation ID is available
  useEffect(() => {
    if (conversationId && isOpen) {
      setupSocketConnection();
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
    };
  }, [conversationId, isOpen]);

  const initializeChat = async () => {
    setIsLoading(true);
    try {
      // Get or create session ID
      const sessionId = getSessionId();
      
      // Check if we have a saved conversation ID
      let savedConversationId = getConversationId();
      
      if (savedConversationId) {
        // Try to use existing conversation
        setConversationId(savedConversationId);
        await loadMessages(savedConversationId);
      } else {
        // Start new visitor session
        const response = await startVisitorSession(sessionId);
        const newConversationId = response.conversation_id || response.conversationId;
        
        if (newConversationId) {
          saveConversationId(newConversationId);
          setConversationId(newConversationId);
          await loadMessages(newConversationId);
        }
      }
    } catch (error) {
      console.error('Failed to initialize chat:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (convId) => {
    try {
      const fetchedMessages = await fetchMessages(convId);
      setMessages(fetchedMessages || []);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const setupSocketConnection = () => {
    if (socketRef.current) {
      return;
    }

    socketRef.current = io(config.socketUrl, {
      transports: ['websocket', 'polling'],
    });

    socketRef.current.on('connect', () => {
      setIsConnected(true);
      
      // Join conversation room
      if (conversationId) {
        socketRef.current.emit('join_conversation', { conversation_id: conversationId });
      }
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
    });

    socketRef.current.on('new_message', (data) => {
      // Add new message to the list
      setMessages((prevMessages) => {
        // Avoid duplicates
        const messageExists = prevMessages.some(
          (msg) => msg.id === data.id || (msg.timestamp === data.timestamp && msg.message === data.message)
        );
        
        if (messageExists) {
          return prevMessages;
        }
        
        return [...prevMessages, data];
      });
    });

    socketRef.current.on('error', (error) => {
      console.error('Socket error:', error);
    });
  };

  const handleSendMessage = useCallback(async (messageText) => {
    if (!messageText.trim() || !conversationId) {
      return;
    }

    const tempMessage = {
      id: `temp_${Date.now()}`,
      message: messageText,
      sender_type: 'visitor',
      timestamp: new Date().toISOString(),
      isOptimistic: true,
    };

    // Optimistic update
    setMessages((prev) => [...prev, tempMessage]);

    try {
      // Send via REST API
      const response = await sendMessage(conversationId, messageText, 'visitor');
      
      // Replace optimistic message with real one
      setMessages((prev) => {
        const filtered = prev.filter((msg) => msg.id !== tempMessage.id);
        return [...filtered, response.message || response];
      });

      // Also send via socket if connected
      if (socketRef.current && isConnected) {
        socketRef.current.emit('send_message', {
          conversation_id: conversationId,
          message: messageText,
          sender_type: 'visitor',
        });
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      // Remove optimistic message on error
      setMessages((prev) => prev.filter((msg) => msg.id !== tempMessage.id));
    }
  }, [conversationId, isConnected]);

  const toggleChat = () => {
    setIsOpen((prev) => !prev);
  };

  return {
    isOpen,
    messages,
    isLoading,
    isConnected,
    toggleChat,
    handleSendMessage,
  };
};

