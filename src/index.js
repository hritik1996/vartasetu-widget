import React from 'react';
import ReactDOM from 'react-dom/client';
import ChatWidget from './components/ChatWidget';

// Main entry point for the widget
// This can be used to render the widget on any website
const rootElement = document.getElementById('vartasetu-chat-root');

if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <ChatWidget />
    </React.StrictMode>
  );
}

// Export for use as a module
export default ChatWidget;

