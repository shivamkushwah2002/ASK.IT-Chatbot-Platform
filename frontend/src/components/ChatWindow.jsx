import { useEffect, useRef, useState } from 'react';
import { useChat } from '../context/ChatContext';
import { useChatbots } from '../context/ChatbotContext';
import ChatMessage from './ChatMessage';
import './ChatWindow.css';

export default function ChatWindow() {
  const { messages, sending, sendMessage, startNewChat } = useChat();
  const { chatbots, activeBotId } = useChatbots();
  const activeBot = chatbots.find(b => b.id === activeBotId);
  const [input, setInput] = useState('');
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const handleSend = () => {
    const q = input.trim();
    if (!q || sending) return;
    setInput('');
    sendMessage(q);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="chat-window">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-info">
          <div className="chat-status-dot" style={{ background: activeBot ? 'var(--success)' : 'var(--text-muted)' }} />
          <span className="chat-title">
            {activeBot ? activeBot.name : 'No Chatbot Selected'}
          </span>
          {activeBot && activeBot.description && (
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginLeft: '12px' }}>
              {activeBot.description}
            </span>
          )}
        </div>
        {!isEmpty && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={startNewChat}
            id="reset-chat-btn"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="1 4 1 10 7 10"/>
              <path d="M3.51 15a9 9 0 1 0 .49-3.09"/>
            </svg>
            Reset
          </button>
        )}
      </div>

      {/* Test Mode Banner */}
      <div className="chat-test-banner" id="test-mode-banner">
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2v-4M9 21H5a2 2 0 0 1-2-2v-4m0 0h18"/>
        </svg>
        <span>
          <strong>Test Mode</strong> — conversations are not saved to history or analytics.
          Deploy your widget for real end-user tracking.
        </span>
      </div>

      <div className="chat-messages">
        {isEmpty ? (
          <div className="chat-empty">
            <div className="chat-empty-icon">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="url(#emptyGrad)"/>
                <path d="M2 17l10 5 10-5" stroke="url(#emptyGrad)" strokeWidth="1.5" fill="none"/>
                <path d="M2 12l10 5 10-5" stroke="url(#emptyGrad)" strokeWidth="1.5" fill="none"/>
                <defs>
                  <linearGradient id="emptyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="var(--primary)"/>
                    <stop offset="100%" stopColor="var(--primary)"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <h3 className="chat-empty-title">Ask anything about your Documents</h3>
            <p className="chat-empty-desc">Upload documents in the Knowledge Base, then ask questions here.</p>
            <div className="chat-suggestions">
              {[
                'Summarize the uploaded document',
                'What are the key findings?',
                'List all action items',
              ].map((s) => (
                <button
                  key={s}
                  className="suggestion-chip"
                  onClick={() => { setInput(s); inputRef.current?.focus(); }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => <ChatMessage key={msg.id || Math.random()} message={msg} />)
        )}

        {/* Typing indicator */}
        {sending && (messages.length === 0 || messages[messages.length - 1].role !== 'assistant' || !messages[messages.length - 1].content) && (
          <div className="typing-indicator">
            <div className="message-avatar bot-avatar">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white"/>
                <path d="M2 17l10 5 10-5" stroke="white" strokeWidth="2" fill="none"/>
              </svg>
            </div>
            <div className="message-bubble bubble-bot">
              <div className="typing-dots">
                <span/><span/><span/>
              </div>
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="chat-input-area">
        <div className="chat-input-box">
          <textarea
            ref={inputRef}
            className="chat-textarea"
            placeholder={activeBot ? "Ask a question about your documents…" : "Select or create a chatbot to start chatting..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            id="chat-input"
            disabled={!activeBot}
          />
          <button
            className={`send-btn ${(!input.trim() || sending || !activeBot) ? 'disabled' : ''}`}
            onClick={handleSend}
            disabled={!input.trim() || sending || !activeBot}
            id="send-btn"
          >
            {sending ? (
              <div className="spinner" style={{ width: 16, height: 16 }} />
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="22" y1="2" x2="11" y2="13"/>
                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
              </svg>
            )}
          </button>
        </div>
        <p className="chat-input-hint">Press Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  );
}
