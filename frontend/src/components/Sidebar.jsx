import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useChat } from '../context/ChatContext';
import { useChatbots } from '../context/ChatbotContext';
import SessionItem from './SessionItem';
import ThemeToggle from './ThemeToggle';
import './Sidebar.css';

export default function Sidebar({ onOpenCreateBot }) {
  const { userEmail, logout } = useAuth();
  const { startNewChat } = useChat(); // Keep this if we still need to start a new chat in the backend
  const { chatbots, activeBotId, setActiveBotId } = useChatbots();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleCreateBot = () => {
    if (onOpenCreateBot) onOpenCreateBot();
  };

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-header">
        <Link to="/" className="sidebar-logo">
          <div className="sidebar-logo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path d="M12 2L2 7l10 5 10-5-10-5z" fill="white"/>
              <path d="M2 17l10 5 10-5" stroke="white" strokeWidth="2" fill="none"/>
              <path d="M2 12l10 5 10-5" stroke="white" strokeWidth="2" fill="none"/>
            </svg>
          </div>
          <span className="sidebar-brand">Ask.it</span>
        </Link>
      </div>

      {/* Create Bot Button */}
      <div className="sidebar-new-chat">
        <button className="btn btn-primary w-full" onClick={handleCreateBot} id="create-bot-btn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          Create Bot
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {/* Home */}
        <Link
          to="/dashboard"
          className={`sidebar-nav-item ${
            location.pathname === '/dashboard' && !location.search ? 'active' : ''
          }`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          Home
        </Link>

        {/* Chat */}
        <Link
          to="/dashboard?tab=chat"
          className={`sidebar-nav-item ${location.search.includes('tab=chat') ? 'active' : ''}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          Chat
        </Link>

        {/* Knowledge Base */}
        <Link
          to="/dashboard?tab=upload"
          className={`sidebar-nav-item ${location.search.includes('tab=upload') ? 'active' : ''}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14 2 14 8 20 8"/>
            <line x1="12" y1="18" x2="12" y2="12"/>
            <line x1="9" y1="15" x2="15" y2="15"/>
          </svg>
          Knowledge Base
        </Link>

        {/* Chat Analysis */}
        <Link
          to="/dashboard?tab=analytics"
          className={`sidebar-nav-item ${location.search.includes('tab=analytics') ? 'active' : ''}`}
          id="nav-analytics"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <line x1="18" y1="20" x2="18" y2="10"/>
            <line x1="12" y1="20" x2="12" y2="4"/>
            <line x1="6" y1="20" x2="6" y2="14"/>
            <line x1="2" y1="20" x2="22" y2="20"/>
          </svg>
          Chat Analysis
        </Link>

        {/* Embed Widget */}
        <Link
          to="/embed"
          className={`sidebar-nav-item ${location.pathname === '/embed' ? 'active' : ''}`}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <polyline points="16 18 22 12 16 6"/>
            <polyline points="8 6 2 12 8 18"/>
          </svg>
          Embed Widget
        </Link>
      </nav>

      {/* Chatbots list */}
      <div className="sidebar-sessions">
        <div className="sidebar-section-label">
          {chatbots.length > 0 ? (
            <span>Your Chatbots</span>
          ) : (
            <span>No chatbots yet</span>
          )}
        </div>

        <div className="sidebar-session-list">
          {chatbots.map((bot) => (
            <SessionItem
              key={bot.id}
              session={{ id: bot.id, title: bot.name }}
              isActive={activeBotId === bot.id}
              onClick={() => {
                setActiveBotId(bot.id);
                // Also trigger backend new chat if they navigate to chat
                startNewChat();
                navigate('/dashboard?tab=chat');
              }}
            />
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-footer-top">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              {userEmail ? userEmail[0].toUpperCase() : 'U'}
            </div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-email">{userEmail || 'User'}</span>
              <span className="sidebar-user-role">Free Plan</span>
            </div>
          </div>
          <button className="sidebar-logout-btn" onClick={handleLogout} title="Logout">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16 17 21 12 16 7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
          </button>
        </div>
        <ThemeToggle variant="pill" />
      </div>
    </aside>
  );
}
