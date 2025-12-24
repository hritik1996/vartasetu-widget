import { useEffect, useRef } from 'react';
import '../styles/MessageList.css';

const MessageList = ({ messages, isLoading }) => {
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (timestamp) => {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading && messages.length === 0) {
    return (
      <div className="message-list">
        <div className="loading-indicator">Loading messages...</div>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="message-list">
        <div className="empty-state">No messages yet. Start the conversation!</div>
      </div>
    );
  }

  return (
    <div className="message-list">
      {messages.map((message) => {
        const isVisitor = message.sender_type === 'visitor';
        return (
          <div
            key={message.id || message.timestamp}
            className={`message-bubble ${isVisitor ? 'visitor' : 'agent'}`}
          >
            <div className="message-content">{message.message}</div>
            <div className="message-time">{formatTime(message.timestamp)}</div>
          </div>
        );
      })}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;

