import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useChatbots } from '../context/ChatbotContext';
import { apiGetAnalytics } from '../api/client';
import './ChatAnalysis.css';

function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
  });
}

function formatTime(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleTimeString(undefined, {
    hour: '2-digit', minute: '2-digit',
  });
}

export default function ChatAnalysis() {
  const { token } = useAuth();
  const { chatbot } = useChatbots();

  const [analytics, setAnalytics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all' | 'resolved' | 'unresolved'
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!token || !chatbot?.id) return;
    setLoading(true);
    setError(null);
    apiGetAnalytics(token, chatbot.id)
      .then(data => setAnalytics(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [token, chatbot]);

  // Derived stats
  const total = analytics.length;
  const resolved = analytics.filter(a => a.resolved).length;
  const unresolved = total - resolved;
  const resolvedPct = total > 0 ? Math.round((resolved / total) * 100) : 0;

  // Filtered + searched records
  const visible = analytics.filter(a => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'resolved' && a.resolved) ||
      (filter === 'unresolved' && !a.resolved);
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      a.user_query_summary?.toLowerCase().includes(q) ||
      a.bot_response_summary?.toLowerCase().includes(q);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="ca-root">
      {/* ── Header ─────────────────────────────────────── */}
      <div className="ca-header">
        <div>
          <h2 className="ca-title">Chat Analysis</h2>
          <p className="ca-desc">
            {chatbot
              ? `Insights for "${chatbot.name}" — query-by-query breakdown`
              : 'Create a chatbot to start seeing analytics.'}
          </p>
        </div>
        <span className="badge badge-primary">Live Data</span>
      </div>

      {/* ── Stats Row ──────────────────────────────────── */}
      <div className="ca-stats">
        <div className="ca-stat-card" id="ca-stat-total">
          <div className="ca-stat-icon ca-icon-primary">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
            </svg>
          </div>
          <div className="ca-stat-body">
            <span className="ca-stat-label">Total Queries</span>
            <span className="ca-stat-value">{loading ? '…' : total}</span>
            <span className="ca-stat-sub">All time</span>
          </div>
        </div>

        <div className="ca-stat-card" id="ca-stat-resolved">
          <div className="ca-stat-icon ca-icon-success">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <div className="ca-stat-body">
            <span className="ca-stat-label">Resolved</span>
            <span className="ca-stat-value ca-value-success">{loading ? '…' : resolved}</span>
            <span className="ca-stat-sub">Answered from docs</span>
          </div>
        </div>

        <div className="ca-stat-card" id="ca-stat-unresolved">
          <div className="ca-stat-icon ca-icon-warning">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <div className="ca-stat-body">
            <span className="ca-stat-label">Unresolved</span>
            <span className="ca-stat-value ca-value-warning">{loading ? '…' : unresolved}</span>
            <span className="ca-stat-sub">No relevant info found</span>
          </div>
        </div>

        <div className="ca-stat-card" id="ca-stat-rate">
          <div className="ca-stat-icon ca-icon-accent">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <line x1="18" y1="20" x2="18" y2="10"/>
              <line x1="12" y1="20" x2="12" y2="4"/>
              <line x1="6" y1="20" x2="6" y2="14"/>
              <line x1="2" y1="20" x2="22" y2="20"/>
            </svg>
          </div>
          <div className="ca-stat-body">
            <span className="ca-stat-label">Resolution Rate</span>
            <span className="ca-stat-value ca-value-accent">{loading ? '…' : `${resolvedPct}%`}</span>
            <span className="ca-stat-sub">Of all queries</span>
          </div>
        </div>
      </div>

      {/* ── Resolution bar ─────────────────────────────── */}
      {total > 0 && (
        <div className="ca-progress-section">
          <div className="ca-progress-header">
            <span className="ca-progress-label">Resolution Progress</span>
            <span className="ca-progress-value">{resolvedPct}% resolved</span>
          </div>
          <div className="ca-progress-bar-bg">
            <div
              className="ca-progress-bar-fill"
              style={{ width: `${resolvedPct}%` }}
            />
          </div>
          <div className="ca-progress-legend">
            <span className="ca-legend-resolved">
              <span className="ca-legend-dot ca-dot-success" /> Resolved ({resolved})
            </span>
            <span className="ca-legend-unresolved">
              <span className="ca-legend-dot ca-dot-warning" /> Unresolved ({unresolved})
            </span>
          </div>
        </div>
      )}

      {/* ── Filter + Search ─────────────────────────────── */}
      <div className="ca-toolbar">
        <div className="ca-filter-tabs">
          {['all', 'resolved', 'unresolved'].map(f => (
            <button
              key={f}
              className={`ca-filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
              id={`filter-${f}`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span className="ca-filter-count">
                {f === 'all' ? total : f === 'resolved' ? resolved : unresolved}
              </span>
            </button>
          ))}
        </div>
        <div className="ca-search-wrap">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="ca-search-icon">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            className="ca-search"
            placeholder="Search queries…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            id="analytics-search"
          />
        </div>
      </div>

      {/* ── Table ──────────────────────────────────────── */}
      <div className="ca-table-wrap">
        {loading && (
          <div className="ca-loading">
            <div className="spinner" style={{ width: 28, height: 28 }} />
            <span>Loading analytics…</span>
          </div>
        )}

        {error && (
          <div className="ca-error">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            {error}
          </div>
        )}

        {!loading && !error && !chatbot && (
          <div className="ca-empty">
            <div className="ca-empty-icon">📊</div>
            <p className="ca-empty-title">No chatbot yet</p>
            <p className="ca-empty-desc">Create a chatbot and start chatting to see analytics here.</p>
          </div>
        )}

        {!loading && !error && chatbot && visible.length === 0 && (
          <div className="ca-empty">
            <div className="ca-empty-icon">🔍</div>
            <p className="ca-empty-title">{search || filter !== 'all' ? 'No matching records' : 'No analytics yet'}</p>
            <p className="ca-empty-desc">
              {search || filter !== 'all'
                ? 'Try a different search term or filter.'
                : 'Start chatting with your bot to generate analytics data.'}
            </p>
          </div>
        )}

        {!loading && !error && visible.length > 0 && (
          <table className="ca-table">
            <thead>
              <tr>
                <th>#</th>
                <th>User Query</th>
                <th>Bot Response</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((record, i) => (
                <tr key={record.id} className={`ca-row ${record.resolved ? 'ca-row-resolved' : 'ca-row-unresolved'}`}>
                  <td className="ca-col-num">{analytics.indexOf(record) + 1}</td>
                  <td className="ca-col-query">
                    <span className="ca-query-text">{record.user_query_summary}</span>
                  </td>
                  <td className="ca-col-response">
                    <span className="ca-response-text">{record.bot_response_summary}</span>
                  </td>
                  <td className="ca-col-status">
                    {record.resolved ? (
                      <span className="ca-badge ca-badge-resolved">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polyline points="20 6 9 17 4 12"/>
                        </svg>
                        Resolved
                      </span>
                    ) : (
                      <span className="ca-badge ca-badge-unresolved">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                        Unresolved
                      </span>
                    )}
                  </td>
                  <td className="ca-col-date">
                    <span className="ca-date">{formatDate(record.created_at)}</span>
                    <span className="ca-time">{formatTime(record.created_at)}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
