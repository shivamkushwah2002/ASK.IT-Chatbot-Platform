import './StatsCard.css';

export default function StatsCard({ icon, label, value, sub, color = 'primary' }) {
  return (
    <div className={`stats-card stats-card-${color}`}>
      <div className={`stats-icon stats-icon-${color}`}>{icon}</div>
      <div className="stats-body">
        <span className="stats-value">{value}</span>
        <span className="stats-label">{label}</span>
        {sub && <span className="stats-sub">{sub}</span>}
      </div>
    </div>
  );
}
