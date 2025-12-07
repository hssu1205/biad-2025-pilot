/**
 * 인사이트 패널 컴포넌트
 */

const InsightsPanel = ({ title, content, loading = false }) => {
  return (
    <div style={styles.panel}>
      <h3 style={styles.title}>{title}</h3>
      {loading ? (
        <div style={styles.loading}>
          <p>분석 중...</p>
        </div>
      ) : (
        <div style={styles.content}>{content}</div>
      )}
    </div>
  )
}

const styles = {
  panel: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '24px',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
  },
  title: {
    margin: '0 0 20px 0',
    fontSize: '1.5rem',
    fontWeight: 700,
    color: '#2d8659',
  },
  loading: {
    padding: '20px',
    textAlign: 'center',
    color: '#6b7280',
  },
  content: {
    color: '#374151',
    lineHeight: '1.8',
    whiteSpace: 'pre-wrap',
    fontSize: '1rem',
  },
}

export default InsightsPanel

