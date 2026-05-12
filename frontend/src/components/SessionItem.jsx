import './SessionItem.css';

export default function SessionItem({ session, isActive, onClick }) {
  const id = session.id || session.session_id;
  const title = session.title || session.first_message || `Session ${id?.slice(0, 6) || ''}`;

  return (
    <div
      className={`session-item ${isActive ? 'active' : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
      id={`session-${id}`}
    >
      <div className="session-icon">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
      </div>
      <span className="session-title">{title}</span>
    </div>
  );
}
