import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useChatbots } from '../context/ChatbotContext';
import { apiGetDocuments, apiGetAnalytics } from '../api/client';
import './DashboardHome.css';

const QUICK_ACTIONS = [
  {
    id: 'new-chat-action',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 5v14M5 12h14"/>
      </svg>
    ),
    label: 'Create Bot',
    desc: 'Configure a new domain-specific assistant',
    actionType: 'create-bot',
    color: 'primary',
  },
  {
    id: 'upload-action',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <polyline points="14 2 14 8 20 8"/>
        <line x1="12" y1="18" x2="12" y2="12"/>
        <line x1="9" y1="15" x2="15" y2="15"/>
      </svg>
    ),
    label: 'Upload PDFs',
    desc: 'Add documents to your knowledge base',
    tab: 'upload',
    color: 'success',
  },
  {
    id: 'embed-action',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <polyline points="16 18 22 12 16 6"/>
        <polyline points="8 6 2 12 8 18"/>
      </svg>
    ),
    label: 'Embed Widget',
    desc: 'Add chatbot to your website',
    tab: null,
    href: '/embed',
    color: 'accent',
  },
];

export default function DashboardHome({ onStartChat, onOpenCreateBot }) {
  const { token, userEmail } = useAuth();
  const { history } = useChat();
  const { chatbot, chatbots, activeBotId, setActiveBotId, deleteChatbot } = useChatbots();
  const navigate = useNavigate();

  const [docCount, setDocCount] = useState(0);
  const [resolvedCount, setResolvedCount] = useState(0);
  const [deletingBotId, setDeletingBotId] = useState(null);

  // Fetch document count + analytics when chatbot is available
  useEffect(() => {
    if (!token || !chatbot?.id) return;
    apiGetDocuments(token, chatbot.id).then(docs => setDocCount(docs.length)).catch(() => {});
    apiGetAnalytics(token, chatbot.id).then(analytics => {
      setResolvedCount(analytics.filter(a => a.resolved).length);
    }).catch(() => {});
  }, [token, chatbot]);

  const firstName = userEmail ? userEmail.split('@')[0] : 'there';
  const displayName = firstName.charAt(0).toUpperCase() + firstName.slice(1);

  const totalBots = chatbots.length;
  const totalQueries = history.length;

  const handleAction = (action) => {
    if (action.href) {
      navigate(action.href);
    } else if (action.actionType === 'create-bot') {
      if (onOpenCreateBot) onOpenCreateBot();
    } else if (action.tab === 'chat') {
      onStartChat();
    } else {
      navigate(`/dashboard?tab=${action.tab}`);
    }
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="dh-root">
      {/* ── Welcome Banner ─────────────────────────────── */}
      <div className="dh-banner">
        <div className="dh-banner-orb dh-orb-1" />
        <div className="dh-banner-orb dh-orb-2" />
        <div className="dh-banner-content">
          <h1 className="dh-banner-title">
            {greeting}, {displayName}! <span className="dh-wave">👋</span>
          </h1>
          <p className="dh-banner-sub">
            Your AI is ready. Upload documents and start asking questions — no setup required.
          </p>
          <div className="dh-banner-actions">
            {chatbot ? (
              <button
                className="btn dh-banner-btn"
                onClick={() => { if (onOpenCreateBot) onOpenCreateBot(chatbot); }}
                id="home-edit-bot-btn"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Edit Bot Settings
              </button>
            ) : (
              <button
                className="btn dh-banner-btn"
                onClick={() => { if (onOpenCreateBot) onOpenCreateBot(); }}
                id="home-create-bot-btn"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
                Create Bot
              </button>
            )}
            <Link to="/dashboard?tab=upload" className="btn dh-banner-btn-ghost">
              Upload PDFs
            </Link>
          </div>
        </div>
        <div className="dh-banner-graphic">
          <div className="dh-bot-card">
            <div className="dh-bot-avatar">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white"/>
                <path d="M2 17l10 5 10-5" stroke="white" strokeWidth="2" fill="none"/>
                <path d="M2 12l10 5 10-5" stroke="white" strokeWidth="2" fill="none"/>
              </svg>
            </div>
            <div className="dh-bot-info">
              <span className="dh-bot-name">Ask.it AI</span>
              <span className="dh-bot-status">
                <span className="dh-status-dot" />
                Active
              </span>
            </div>
          </div>
          <div className="dh-chat-bubbles">
            <div className="dh-bubble dh-bubble-bot">Ask me anything about your PDFs 📄</div>
            <div className="dh-bubble dh-bubble-user">What are the key findings?</div>
            <div className="dh-bubble dh-bubble-bot">
              <div className="typing-dots"><span/><span/><span/></div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Stats Row ──────────────────────────────────── */}
      <div className="dh-stats">
        <div className="dh-stat-card" id="stat-sessions">
          <div className="dh-stat-icon dh-icon-primary">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <div className="dh-stat-body">
            <span className="dh-stat-label">Chatbots Created</span>
            <span className="dh-stat-value">{totalBots}</span>
            <span className="dh-stat-sub">All time</span>
          </div>
        </div>

        <div className="dh-stat-card" id="stat-queries">
          <div className="dh-stat-icon dh-icon-accent">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="10"/>
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
              <line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
          </div>
          <div className="dh-stat-body">
            <span className="dh-stat-label">Queries Answered</span>
            <span className="dh-stat-value">{totalQueries > 0 ? totalQueries : '—'}</span>
            <span className="dh-stat-sub">From chat history</span>
          </div>
        </div>

        <div className="dh-stat-card" id="stat-docs">
          <div className="dh-stat-icon dh-icon-success">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
          <div className="dh-stat-body">
            <span className="dh-stat-label">Documents Indexed</span>
            <span className="dh-stat-value">{docCount > 0 ? docCount : '—'}</span>
            <span className="dh-stat-sub">In knowledge base</span>
          </div>
        </div>
      </div>

      {/* ── Quick Actions ──────────────────────────────── */}
      <div className="dh-section">
        <div className="dh-section-header">
          <h2 className="dh-section-title">Quick Actions</h2>
        </div>
        <div className="dh-actions-grid">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.id}
              id={action.id}
              className={`dh-action-card dh-action-${action.color}`}
              onClick={() => handleAction(action)}
            >
              <div className={`dh-action-icon dh-icon-${action.color}`}>
                {action.icon}
              </div>
              <div className="dh-action-body">
                <span className="dh-action-label">{action.label}</span>
                <span className="dh-action-desc">{action.desc}</span>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="dh-action-arrow">
                <line x1="5" y1="12" x2="19" y2="12"/>
                <polyline points="12 5 19 12 12 19"/>
              </svg>
            </button>
          ))}
        </div>
      </div>

      {/* ── Recent Chatbots ────────────────────────────── */}
      <div className="dh-section">
        <div className="dh-section-header">
          <h2 className="dh-section-title">Your Chatbots</h2>
        </div>

        {chatbots.length === 0 ? (
          <div className="dh-empty">
            <div className="dh-empty-icon">🤖</div>
            <p className="dh-empty-title">No chatbots yet</p>
            <p className="dh-empty-desc">Create your first domain-specific chatbot to get started.</p>
            <button
              className="btn btn-primary btn-sm"
              onClick={() => { if (onOpenCreateBot) onOpenCreateBot(); }}
              id="home-start-first-chat"
            >
              Create Chatbot
            </button>
          </div>
        ) : (
          <div className="dh-sessions-grid">
            {chatbots.slice(0, 6).map((bot) => {
              const timeAgo = bot.created_at
                ? formatTimeAgo(bot.created_at)
                : 'Recently';

              if (deletingBotId === bot.id) {
                return (
                  <div
                    key={bot.id}
                    className="dh-session-card dh-card-deleting"
                    id={`home-session-${bot.id}`}
                    onClick={(e) => e.stopPropagation()}
                    style={{
                      borderColor: 'rgba(239, 68, 68, 0.4)',
                      background: 'rgba(239, 68, 68, 0.04)',
                      boxShadow: '0 4px 20px rgba(239, 68, 68, 0.05)',
                      cursor: 'default'
                    }}
                  >
                    <div className="dh-session-icon" style={{ background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444' }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                        <line x1="12" y1="9" x2="12" y2="13"/>
                        <line x1="12" y1="17" x2="12.01" y2="17"/>
                      </svg>
                    </div>
                    <div className="dh-session-info" style={{ marginRight: '8px' }}>
                      <span className="dh-session-title" style={{ color: '#ef4444' }}>Delete this chatbot?</span>
                      <span className="dh-session-time" style={{ color: 'var(--text-secondary)' }}>Wipes all documents & history.</span>
                    </div>
                    <div className="dh-session-actions-confirm" style={{ display: 'flex', gap: '6px', alignSelf: 'center', marginLeft: 'auto' }}>
                      <button
                        className="btn btn-ghost btn-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDeletingBotId(null);
                        }}
                        style={{ padding: '4px 8px', fontSize: '11px', height: 'auto', minHeight: '0' }}
                      >
                        Cancel
                      </button>
                      <button
                        className="btn btn-danger btn-xs"
                        onClick={async (e) => {
                          e.stopPropagation();
                          try {
                            await deleteChatbot(bot.id);
                          } catch (err) {
                            alert(err.message || 'Failed to delete chatbot.');
                          } finally {
                            setDeletingBotId(null);
                          }
                        }}
                        style={{ padding: '4px 8px', fontSize: '11px', height: 'auto', minHeight: '0', background: '#ef4444', border: 'none', color: '#fff' }}
                      >
                        Confirm
                      </button>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={bot.id}
                  className="dh-session-card"
                  id={`home-session-${bot.id}`}
                  onClick={() => {
                    setActiveBotId(bot.id);
                    onStartChat();
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onStartChat()}
                >
                  <div className="dh-session-icon" style={{ background: bot.avatarColor || 'var(--primary-light)', color: '#fff' }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M12 2a10 10 0 1 0 10 10H12V2z"/>
                      <path d="M12 12L2.1 7.1"/>
                    </svg>
                  </div>
                  <div className="dh-session-info">
                    <span className="dh-session-title">{bot.name}</span>
                    <div className="dh-session-meta">
                      <span className="dh-session-badge">
                        <span className="dh-active-dot" />
                        Active
                      </span>
                      <span className="dh-session-time">{timeAgo}</span>
                    </div>
                  </div>
                  <div className="dh-session-actions">
                    <button
                      className="dh-action-btn dh-btn-edit"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCreateBot(bot);
                      }}
                      title="Edit Chatbot"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                    </button>
                    <button
                      className="dh-action-btn dh-btn-delete"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDeletingBotId(bot.id);
                      }}
                      title="Delete Chatbot"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function formatTimeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
