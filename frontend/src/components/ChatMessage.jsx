import { useState } from 'react';
import './ChatMessage.css';

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const [feedback, setFeedback] = useState(null); // 'up' | 'down' | null

  // Skip rendering empty assistant messages to avoid duplicate/empty bubbles during typing/streaming start
  if (!isUser && !message.content && !message.isError) {
    return null;
  }

  return (
    <div className={`chat-message ${isUser ? 'user' : 'assistant'} animate-slide-up`}>
      {!isUser && (
        <div className="message-avatar bot-avatar">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white"/>
            <path d="M2 17l10 5 10-5" stroke="white" strokeWidth="2" fill="none"/>
          </svg>
        </div>
      )}

      <div className="message-body">
        <div className={`message-bubble ${isUser ? 'bubble-user' : 'bubble-bot'} ${message.isError ? 'bubble-error' : ''}`}>
          <p className="message-text">{message.content}</p>
        </div>

        {/* Feedback buttons (bot messages only) */}
        {!isUser && !message.isError && (
          <div className="message-actions">
            <button
              className={`feedback-btn ${feedback === 'up' ? 'active-good' : ''}`}
              onClick={() => setFeedback(feedback === 'up' ? null : 'up')}
              title="Good response"
            >
              👍
            </button>
            <button
              className={`feedback-btn ${feedback === 'down' ? 'active-bad' : ''}`}
              onClick={() => setFeedback(feedback === 'down' ? null : 'down')}
              title="Bad response"
            >
              👎
            </button>
            <button
              className="feedback-btn copy-btn"
              onClick={() => navigator.clipboard.writeText(message.content)}
              title="Copy"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
              </svg>
            </button>
          </div>
        )}
      </div>

      {isUser && (
        <div className="message-avatar user-avatar">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
            <circle cx="12" cy="7" r="4"/>
          </svg>
        </div>
      )}
    </div>
  );
}
