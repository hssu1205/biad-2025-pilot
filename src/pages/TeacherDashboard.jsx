/**
 * 교사 대시보드 메인 메뉴
 */

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PreDashboard from './dashboard/PreDashboard'
import PostDashboard from './dashboard/PostDashboard'
import ProfileStatsDashboard from './dashboard/ProfileStatsDashboard'

const TeacherDashboard = ({ user }) => {
  const navigate = useNavigate()
  const [view, setView] = useState('menu') // 'menu', 'pre', 'post', 'profile'

  if (view === 'pre') {
    return <PreDashboard user={user} onBack={() => setView('menu')} />
  }

  if (view === 'post') {
    return <PostDashboard user={user} onBack={() => setView('menu')} />
  }

  if (view === 'profile') {
    return <ProfileStatsDashboard user={user} onBack={() => setView('menu')} />
  }

  return (
    <div style={styles.container} className="dashboard-container">
      <div style={styles.header} className="dashboard-header">
        <h1>교사 대시보드</h1>
        <button style={styles.backButton} onClick={() => navigate('/')}>
          메인으로
        </button>
      </div>

      <div style={styles.menuGrid} className="dashboard-menu-grid">
        <div style={styles.menuCard} className="dashboard-menu-card" onClick={() => setView('pre')}>
          <div style={styles.icon}>📊</div>
          <h2>사전 설문 대시보드</h2>
          <p>사전 설문 응답을 확인하고 분석합니다.</p>
        </div>

        <div style={styles.menuCard} className="dashboard-menu-card" onClick={() => setView('post')}>
          <div style={styles.icon}>📈</div>
          <h2>사후 설문 대시보드</h2>
          <p>사후 설문 응답과 효과성을 분석합니다.</p>
        </div>

        <div style={styles.menuCard} className="dashboard-menu-card" onClick={() => setView('profile')}>
          <div style={styles.icon}>👥</div>
          <h2>학생 기본정보 통계</h2>
          <p>학생들의 기본정보를 통계로 확인합니다.</p>
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: {
    maxWidth: '1400px',
    margin: '0 auto',
    padding: '20px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '40px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  backButton: {
    padding: '10px 20px',
    background: 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: 600,
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(107, 114, 128, 0.2)',
  },
  menuGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px',
  },
  menuCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '40px',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    textAlign: 'center',
  },
  icon: {
    fontSize: '4rem',
    marginBottom: '16px',
  },
}

export default TeacherDashboard
