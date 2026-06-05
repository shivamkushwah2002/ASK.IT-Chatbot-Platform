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

  const [hoveredPoint, setHoveredPoint] = useState(null);

  // Group queries by date for the timeline chart (last 7 days)
  const timelineData = (() => {
    const days = [];
    const dateCounts = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      days.push(label);
      dateCounts[label] = 0;
    }
    analytics.forEach(a => {
      if (!a.created_at) return;
      const label = new Date(a.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (label in dateCounts) {
        dateCounts[label] += 1;
      }
    });
    return days.map(label => ({ label, count: dateCounts[label] }));
  })();

  // Generate SVG coordinates for line chart (Width: 500, Height: 200)
  const maxCount = Math.max(...timelineData.map(d => d.count), 4); // default scale up to 4 if empty
  const points = timelineData.map((d, i) => {
    const x = 40 + (i * 440) / 6;
    const y = 170 - (d.count * 150) / maxCount;
    return { x, y, label: d.label, count: d.count };
  });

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

      {/* ── Visual Charts Section ── */}
      {total > 0 ? (
        <div className="ca-charts-grid">
          {/* Donut Chart */}
          <div className="ca-chart-card">
            <h4 className="ca-chart-title">Resolution Distribution</h4>
            <div className="ca-donut-wrap">
              <svg width="180" height="180" viewBox="0 0 180 180" className="ca-donut-svg">
                <defs>
                  <linearGradient id="donutGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#34d399" />
                  </linearGradient>
                </defs>
                <circle cx="90" cy="90" r="70" stroke="rgba(255,255,255,0.06)" strokeWidth="12" fill="none" />
                <circle
                  cx="90"
                  cy="90"
                  r="70"
                  stroke="url(#donutGrad)"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray="439.8"
                  strokeDashoffset={439.8 - (439.8 * resolvedPct) / 100}
                  strokeLinecap="round"
                  transform="rotate(-90 90 90)"
                  style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
                />
                <text x="90" y="95" textAnchor="middle" fill="var(--text-primary)" fontSize="28" fontWeight="800">{resolvedPct}%</text>
                <text x="90" y="115" textAnchor="middle" fill="var(--text-muted)" fontSize="10" fontWeight="700" letterSpacing="0.08em">RESOLVED</text>
              </svg>
            </div>
            <div className="ca-progress-legend" style={{ justifyContent: 'center', marginTop: '12px' }}>
              <span className="ca-legend-resolved">
                <span className="ca-legend-dot ca-dot-success" /> Resolved ({resolved})
              </span>
              <span className="ca-legend-unresolved">
                <span className="ca-legend-dot ca-dot-warning" /> Unresolved ({unresolved})
              </span>
            </div>
          </div>

          {/* Line Chart */}
          <div className="ca-chart-card ca-chart-wide">
            <h4 className="ca-chart-title">Query Activity (Last 7 Days)</h4>
            <div className="ca-line-chart-wrap" style={{ position: 'relative', marginTop: '12px' }}>
              <svg width="100%" height="200" viewBox="0 0 500 200" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="areaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="var(--primary)" />
                    <stop offset="100%" stopColor="var(--primary)" />
                  </linearGradient>
                </defs>

                {/* Gridlines */}
                {[0, 1, 2, 3].map((g) => {
                  const y = 20 + g * 50;
                  return (
                    <line
                      key={g}
                      x1="40"
                      y1={y}
                      x2="480"
                      y2={y}
                      stroke="rgba(255,255,255,0.04)"
                      strokeWidth="1"
                    />
                  );
                })}

                {/* Area Fill */}
                {points.length > 0 && (
                  <path
                    d={`${points.map((p, idx) => (idx === 0 ? 'M' : 'L') + p.x + ',' + p.y).join(' ')} L ${points[points.length - 1].x},170 L ${points[0].x},170 Z`}
                    fill="url(#areaGrad)"
                  />
                )}

                {/* Line Path */}
                {points.length > 0 && (
                  <path
                    d={points.map((p, idx) => (idx === 0 ? 'M' : 'L') + p.x + ',' + p.y).join(' ')}
                    fill="none"
                    stroke="url(#lineGrad)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}

                {/* Axis Labels */}
                {points.map((p, idx) => (
                  <text
                    key={idx}
                    x={p.x}
                    y="190"
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize="10"
                    fontWeight="500"
                  >
                    {p.label}
                  </text>
                ))}

                {/* Interactive Points */}
                {points.map((p, idx) => (
                  <g key={idx}>
                    {hoveredPoint === idx && (
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r="8"
                        fill="var(--primary)"
                        opacity="0.3"
                      />
                    )}
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="4"
                      fill="#fff"
                      stroke="var(--primary)"
                      strokeWidth="2.5"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredPoint(idx)}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r="16"
                      fill="transparent"
                      style={{ cursor: 'pointer' }}
                      onMouseEnter={() => setHoveredPoint(idx)}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                  </g>
                ))}
              </svg>

              {/* Tooltip Overlay */}
              {hoveredPoint !== null && points[hoveredPoint] && (
                <div
                  className="ca-chart-tooltip"
                  style={{
                    left: `${(points[hoveredPoint].x / 500) * 100}%`,
                    top: `${(points[hoveredPoint].y / 200) * 100 - 15}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                >
                  <span className="ca-tooltip-date">{points[hoveredPoint].label}</span>
                  <span className="ca-tooltip-value">{points[hoveredPoint].count} queries</span>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        !loading && !error && chatbot && (
          <div className="ca-progress-section" style={{ textAlign: 'center', padding: '36px' }}>
            <span style={{ color: 'var(--text-muted)' }}>Start chatting with your bot to generate graphical activity analysis!</span>
          </div>
        )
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
