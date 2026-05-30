import { useState, useEffect } from 'react';
import { useChatbots } from '../context/ChatbotContext';
import './CreateBotModal.css';

export default function CreateBotModal({ isOpen, onClose, botToEdit = null }) {
  const { createChatbot, updateChatbot, chatbot } = useChatbots();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // Sync state with botToEdit when opening
  useEffect(() => {
    if (isOpen) {
      setName(botToEdit ? botToEdit.name : '');
      setDescription(botToEdit ? botToEdit.description || '' : '');
      setError('');
    }
  }, [isOpen, botToEdit]);

  if (!isOpen) return null;

  // We are trying to create a NEW chatbot, but one already exists.
  const isCreationBlocked = !botToEdit && !!chatbot;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isCreationBlocked) return;

    if (!name.trim()) {
      setError('Bot name is required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      if (botToEdit) {
        await updateChatbot(botToEdit.id, name.trim(), description.trim());
      } else {
        await createChatbot(name.trim(), description.trim());
      }
      setName('');
      setDescription('');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to process chatbot request.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal-content">
        <button className="modal-close" onClick={onClose} disabled={loading}>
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
          <h2>
            {botToEdit ? 'Update Chatbot' : 'Create New Chatbot'}
          </h2>
          <p>
            {botToEdit
              ? 'Modify the name and description of your chatbot assistant.'
              : 'Configure a domain-specific assistant for your knowledge base.'}
          </p>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          {isCreationBlocked && (
            <div className="modal-error" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', borderColor: 'rgba(239, 68, 68, 0.2)' }}>
              currently user can create only one chatbot
            </div>
          )}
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
              disabled={loading || isCreationBlocked}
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
              disabled={loading || isCreationBlocked}
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading || isCreationBlocked}>
              {loading ? (
                <>
                  <div className="spinner" style={{ width: 14, height: 14, marginRight: 6, display: 'inline-block' }} />
                  Saving…
                </>
              ) : botToEdit ? 'Save Changes' : 'Create Chatbot'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
