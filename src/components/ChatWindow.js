import MessageList from './MessageList';
import MessageInput from './MessageInput';
import '../styles/ChatWindow.css';

const ChatWindow = ({ isOpen, messages, isLoading, isConnected, onSendMessage, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="chat-window">
      <div className="chat-header">
        <div className="chat-header-content">
          <h3 className="chat-title">Vartasetu Support</h3>
          <p className="chat-status">
            {isConnected ? 'Typically replies in a few minutes' : 'Connecting...'}
          </p>
        </div>
        <button className="close-button" onClick={onClose} aria-label="Close chat">
          ×
        </button>
      </div>
      
      <div className="chat-body">
        <MessageList messages={messages} isLoading={isLoading} />
      </div>
      
      <div className="chat-footer">
        <MessageInput onSendMessage={onSendMessage} disabled={isLoading || !isConnected} />
      </div>
    </div>
  );
};

export default ChatWindow;

