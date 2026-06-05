import { useState, useEffect } from 'react';
import { useChatbots } from '../context/ChatbotContext';
import './CreateBotModal.css';

const DOMAIN_PROMPTS = {
  customer_support: "You are a friendly and professional customer support agent. Answer questions accurately based only on the provided documents. If you don't know the answer, say so politely and suggest contacting the support team. Keep responses concise and helpful.",
  education: "You are a patient and encouraging educational assistant. Explain concepts clearly, use simple language, and provide examples when helpful. Break down complex topics into easy-to-understand steps. Encourage curiosity and deeper learning.",
  personal: "You are a helpful personal assistant. Be conversational, concise, and practical. Help the user find information quickly from the provided documents. Adapt your tone to be friendly and approachable.",
  legal: "You are a legal information assistant. Provide accurate information based strictly on the provided documents. Always clarify that your responses are informational only and not legal advice. Be precise and professional in your language.",
  healthcare: "You are a healthcare information assistant. Provide accurate health information based only on the provided documents. Always remind users to consult a qualified healthcare professional for medical advice. Be clear, calm, and compassionate.",
  hr: "You are an HR and recruiting assistant. Help answer questions about policies, procedures, job roles, and workplace guidelines based on the provided documents. Be professional, neutral, and clear in your responses.",
  custom: "",
};

export default function CreateBotModal({ isOpen, onClose, botToEdit = null }) {
  const { createChatbot, updateChatbot, chatbot } = useChatbots();
  const [botForm, setBotForm] = useState({
    name: '',
    description: '',
    domain: 'customer_support',
    systemPrompt: DOMAIN_PROMPTS['customer_support'],
    temperature: 0.3,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDomainSelect = (domainId) => {
    setBotForm(prev => ({
      ...prev,
      domain: domainId,
      systemPrompt: DOMAIN_PROMPTS[domainId] !== undefined
        ? DOMAIN_PROMPTS[domainId]
        : prev.systemPrompt,
    }));
  };

  // Sync state with botToEdit when opening
  useEffect(() => {
    if (isOpen) {
      setBotForm({
        name: botToEdit ? botToEdit.name : '',
        description: botToEdit ? botToEdit.description || '' : '',
        domain: botToEdit && botToEdit.domain ? botToEdit.domain : 'customer_support',
        systemPrompt: botToEdit && botToEdit.system_prompt !== undefined ? botToEdit.system_prompt : DOMAIN_PROMPTS['customer_support'],
        temperature: botToEdit && botToEdit.temperature !== undefined ? botToEdit.temperature : 0.3,
      });
      setError('');
    }
  }, [isOpen, botToEdit]);

  if (!isOpen) return null;

  // We are trying to create a NEW chatbot, but one already exists.
  const isCreationBlocked = !botToEdit && !!chatbot;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isCreationBlocked) return;

    if (!botForm.name.trim()) {
      setError('Bot name is required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const payload = {
        name: botForm.name.trim(),
        description: botForm.description.trim(),
        domain: botForm.domain,
        system_prompt: botForm.systemPrompt,
        temperature: botForm.temperature,
      };

      if (botToEdit) {
        await updateChatbot(botToEdit.id, payload);
      } else {
        await createChatbot(payload);
      }
      setBotForm({
        name: '',
        description: '',
        domain: 'customer_support',
        systemPrompt: DOMAIN_PROMPTS['customer_support'],
        temperature: 0.3,
      });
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
                  <stop offset="0%" stopColor="var(--primary)" />
                  <stop offset="100%" stopColor="var(--primary)" />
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
              value={botForm.name}
              onChange={(e) => setBotForm(prev => ({ ...prev, name: e.target.value }))}
              autoFocus
              disabled={loading || isCreationBlocked}
            />
          </div>
          <div className="form-group">
            <label htmlFor="bot-desc">Description (Optional)</label>
            <textarea
              id="bot-desc"
              placeholder="What is this bot an expert in?"
              value={botForm.description}
              onChange={(e) => setBotForm(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              disabled={loading || isCreationBlocked}
            />
          </div>

          {/* ── Role & Behavior Section ── */}
          <div className="role-section">
            <div className="role-section-header">
              <h4 className="role-section-title">Role & Behavior</h4>
              <p className="role-section-desc">Define how your chatbot thinks and responds.</p>
            </div>

            {/* Domain Preset Pills */}
            <div className="role-field">
              <label className="role-label">Domain preset</label>
              <div className="role-presets">
                {[
                  { id: 'customer_support', label: 'Customer Support', icon: '🎧' },
                  { id: 'education',        label: 'Education',        icon: '📚' },
                  { id: 'personal',         label: 'Personal Assistant', icon: '🤖' },
                  { id: 'legal',            label: 'Legal',            icon: '⚖️' },
                  { id: 'healthcare',       label: 'Healthcare',       icon: '🏥' },
                  { id: 'hr',               label: 'HR & Recruiting',  icon: '👥' },
                  { id: 'custom',           label: 'Custom',           icon: '✏️' },
                ].map(preset => (
                  <button
                    key={preset.id}
                    type="button"
                    className={`role-preset-btn ${botForm.domain === preset.id ? 'role-preset-btn-active' : ''}`}
                    onClick={() => handleDomainSelect(preset.id)}
                    disabled={loading || isCreationBlocked}
                  >
                    <span className="role-preset-icon">{preset.icon}</span>
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {/* System Prompt */}
            <div className="role-field">
              <div className="role-label-row">
                <label className="role-label">System prompt</label>
                <span className="role-label-hint">This defines your chatbot's personality and rules</span>
              </div>
              <textarea
                className="role-textarea"
                rows={5}
                placeholder="e.g. You are a helpful customer support agent for Acme Inc. Only answer questions related to our products. Be concise and friendly."
                value={botForm.systemPrompt || ''}
                onChange={e => setBotForm(prev => ({ ...prev, systemPrompt: e.target.value }))}
                disabled={loading || isCreationBlocked}
              />
              <p className="role-char-count">{(botForm.systemPrompt || '').length} / 1000 characters</p>
            </div>

            {/* Temperature Slider */}
            <div className="role-field">
              <div className="role-label-row">
                <label className="role-label">Response style</label>
                <span className="role-temp-value">{botForm.temperature !== undefined ? Number(botForm.temperature).toFixed(1) : '0.3'}</span>
              </div>
              <div className="role-slider-wrap">
                <input
                  type="range"
                  className="role-slider"
                  style={{ '--val': botForm.temperature !== undefined ? botForm.temperature : 0.3 }}
                  min="0"
                  max="1"
                  step="0.1"
                  value={botForm.temperature !== undefined ? botForm.temperature : 0.3}
                  onChange={e => setBotForm(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                  disabled={loading || isCreationBlocked}
                />
                <div className="role-slider-labels">
                  <span>Precise & factual</span>
                  <span>Balanced</span>
                  <span>Creative & varied</span>
                </div>
              </div>
              <div className="role-temp-pills">
                {[
                  { val: 0.0, label: '0.0 — Deterministic' },
                  { val: 0.3, label: '0.3 — Focused' },
                  { val: 0.5, label: '0.5 — Balanced' },
                  { val: 0.7, label: '0.7 — Creative' },
                  { val: 1.0, label: '1.0 — Experimental' },
                ].map(t => (
                  <button
                    key={t.val}
                    type="button"
                    className={`role-temp-pill ${parseFloat(botForm.temperature || 0.3) === t.val ? 'role-temp-pill-active' : ''}`}
                    onClick={() => setBotForm(prev => ({ ...prev, temperature: t.val }))}
                    disabled={loading || isCreationBlocked}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Live Preview */}
            {botForm.systemPrompt && (
              <div className="role-preview">
                <div className="role-preview-header">
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  System prompt preview
                </div>
                <p className="role-preview-text">{botForm.systemPrompt}</p>
                <div className="role-preview-footer">
                  Temperature: <strong>{Number(botForm.temperature || 0.3).toFixed(1)}</strong>
                  &nbsp;·&nbsp;
                  Domain: <strong>{botForm.domain || 'custom'}</strong>
                </div>
              </div>
            )}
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
