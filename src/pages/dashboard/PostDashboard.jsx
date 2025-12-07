/**
 * 사후 설문 대시보드
 */

import { useState, useEffect } from 'react'
import { getUserRole } from '../../services/roleService'
import { getAllSurveyResponses } from '../../services/dashboardService'
import StudentRecordsView from './StudentRecordsView'
import OverallPostRecordsView from './OverallPostRecordsView'

const PostDashboard = ({ user, onBack }) => {
  const [view, setView] = useState('overall') // 'students', 'overall' - 기본값을 'overall'로 변경
  const [postResponses, setPostResponses] = useState([])
  const [loading, setLoading] = useState(true)
  const [userRole, setUserRole] = useState(null)
  const [dataSource, setDataSource] = useState(['real']) // 기본값: 실제 학생 데이터

  useEffect(() => {
    const checkRole = async () => {
      if (!user) return
      try {
        const role = await getUserRole(user.uid, user.email)
        setUserRole(role)
        // teacher 역할이면 항상 'real' 데이터만 사용
        if (role === 'teacher') {
          setDataSource(['real'])
        } else if (role === 'test') {
          // test 역할이면 기본값을 generated로 설정
          setDataSource(['generated'])
        }
      } catch (err) {
        console.error('역할 확인 오류:', err)
        setUserRole('teacher') // 기본값
        setDataSource(['real']) // 기본값도 'real'
      }
    }
    checkRole()
  }, [user])

  useEffect(() => {
    const loadData = async () => {
      if (!user || !userRole) return

      setLoading(true)
      try {
        const post = await getAllSurveyResponses('session1', 'post', { dataSource })
        setPostResponses(post)
      } catch (err) {
        console.error('데이터 로드 오류:', err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [user, userRole, dataSource])

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>데이터를 불러오는 중...</div>
      </div>
    )
  }

  if (view === 'students') {
    return (
      <StudentRecordsView
        responses={postResponses}
        phase="post"
        onBack={() => setView('overall')}
      />
    )
  }

  if (view === 'overall') {
    return (
      <OverallPostRecordsView
        user={user}
        userRole={userRole}
        responses={postResponses}
        dataSource={dataSource}
        onDataSourceChange={(newDataSource) => {
          // teacher 역할이면 dataSource 변경 불가
          if (userRole !== 'teacher') {
            setDataSource(newDataSource)
          }
        }}
        onStudentsView={() => setView('students')}
        onBack={onBack}
      />
    )
  }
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
    marginBottom: '24px',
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
  statsCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '24px',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    marginBottom: '24px',
    textAlign: 'center',
  },
  statValue: {
    fontSize: '2rem',
    fontWeight: 700,
    color: '#2d8659',
    margin: '8px 0 0 0',
  },
  menuGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px',
  },
  menuCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '32px',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    textAlign: 'center',
  },
  icon: {
    fontSize: '3rem',
    marginBottom: '16px',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '1.1rem',
    color: '#6b7280',
  },
  filterCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '20px',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    marginBottom: '24px',
  },
  filterTitle: {
    marginTop: 0,
    marginBottom: '16px',
    color: '#2d8659',
    fontSize: '1.1rem',
    fontWeight: 600,
  },
  filterOptions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '20px',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    fontSize: '0.95rem',
    color: '#374151',
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer',
  },
}

export default PostDashboard

