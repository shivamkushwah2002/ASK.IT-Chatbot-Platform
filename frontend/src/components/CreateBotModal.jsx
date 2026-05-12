import { useState } from 'react';
import { useChatbots } from '../context/ChatbotContext';
import './CreateBotModal.css';

export default function CreateBotModal({ isOpen, onClose }) {
  const { createChatbot } = useChatbots();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Bot name is required.');
      return;
    }
    createChatbot(name.trim(), description.trim());
    setName('');
    setDescription('');
    setError('');
    onClose();
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <button className="modal-close" onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
        <div className="modal-header">
          <div className="modal-icon">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="url(#modalGrad)" strokeWidth="2">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="var(--bg-secondary)" />
              <path d="M2 17l10 5 10-5" stroke="url(#modalGrad)" />
              <path d="M2 12l10 5 10-5" stroke="url(#modalGrad)" />
              <defs>
                <linearGradient id="modalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#6366f1" />
                  <stop offset="100%" stopColor="#8b5cf6" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h2>Create New Chatbot</h2>
          <p>Configure a domain-specific assistant for your knowledge base.</p>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="modal-error">{error}</div>}
          <div className="form-group">
            <label htmlFor="bot-name">Chatbot Name</label>
            <input
              id="bot-name"
              type="text"
              placeholder="e.g. Finance Assistant"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label htmlFor="bot-desc">Description (Optional)</label>
            <textarea
              id="bot-desc"
              placeholder="What is this bot an expert in?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Create Chatbot</button>
          </div>
        </form>
      </div>
    </div>
  );
}
