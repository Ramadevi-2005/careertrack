export default function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="stat-card">
      <span className="stat-icon" style={{ color, background: color + '1A' }}>
        <Icon size={20} />
      </span>
      <div>
        <div className="stat-value">{value}</div>
        <div className="stat-label">{label}</div>
      </div>
    </div>
  );
}
