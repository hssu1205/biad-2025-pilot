/**
 * 대시보드 통계 카드 컴포넌트
 */

const DashboardStatsCard = ({ title, value, subtitle, icon }) => {
  return (
    <div style={styles.card}>
      <div style={styles.header}>
        {icon && <span style={styles.icon}>{icon}</span>}
        <h3 style={styles.title}>{title}</h3>
      </div>
      <div style={styles.value}>{value}</div>
      {subtitle && <div style={styles.subtitle}>{subtitle}</div>}
    </div>
  )
}

const styles = {
  card: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '20px',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
  },
  icon: {
    fontSize: '1.5rem',
  },
  title: {
    margin: 0,
    fontSize: '0.95rem',
    color: '#2d8659',
    fontWeight: 600,
  },
  value: {
    fontSize: '2rem',
    fontWeight: 700,
    color: '#2d8659',
    marginBottom: '4px',
  },
  subtitle: {
    fontSize: '0.85rem',
    color: '#6b7280',
  },
}

export default DashboardStatsCard

