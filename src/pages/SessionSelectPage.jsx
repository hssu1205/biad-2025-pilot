import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { getUserRole } from '../services/roleService'

const SessionSelectPage = ({ user }) => {
  const navigate = useNavigate()
  const [isTeacherOrTest, setIsTeacherOrTest] = useState(false)
  const [loadingRole, setLoadingRole] = useState(true)
  const [preCompleted, setPreCompleted] = useState(false)
  const [postCompleted, setPostCompleted] = useState(false)
  const [loadingSurveys, setLoadingSurveys] = useState(true)

  useEffect(() => {
    const checkRole = async () => {
      if (!user) {
        setLoadingRole(false)
        return
      }
      try {
        const role = await getUserRole(user.uid, user.email)
        // teacher 또는 test 역할이면 뒤로 가기 버튼 표시
        setIsTeacherOrTest(role === 'teacher' || role === 'test')
      } catch (err) {
        console.error('역할 확인 오류:', err)
        setIsTeacherOrTest(false)
      } finally {
        setLoadingRole(false)
      }
    }
    checkRole()
  }, [user])

  // 설문 완료 여부 확인 (학생만)
  useEffect(() => {
    const checkSurveyStatus = async () => {
      if (!user || isTeacherOrTest) {
        setLoadingSurveys(false)
        return
      }

      setLoadingSurveys(true)
      try {
        // 사전 설문 완료 여부 확인
        const preRef = doc(db, 'surveys', user.uid, 'session1', 'pre')
        const preSnap = await getDoc(preRef)
        setPreCompleted(preSnap.exists() && !!preSnap.data()?.answers)

        // 사후 설문 완료 여부 확인
        const postRef = doc(db, 'surveys', user.uid, 'session1', 'post')
        const postSnap = await getDoc(postRef)
        setPostCompleted(postSnap.exists() && !!postSnap.data()?.answers)
      } catch (err) {
        console.error('설문 상태 확인 오류:', err)
      } finally {
        setLoadingSurveys(false)
      }
    }

    if (!loadingRole) {
      checkSurveyStatus()
    }
  }, [user, isTeacherOrTest, loadingRole])

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        {/* 교사 또는 test 역할인 경우 뒤로 가기 버튼 표시 */}
        {!loadingRole && isTeacherOrTest && (
          <div style={styles.backButtonContainer}>
            <button
              style={styles.backButton}
              onClick={() => navigate('/')}
            >
              ← 교사 메뉴로 돌아가기
            </button>
          </div>
        )}
        <div style={styles.headerRow}>
          <div>
            <h2>차시 선택</h2>
            <p style={styles.sub}>{user?.displayName || user?.email} 님, 환영합니다.</p>
          </div>
          {!loadingRole && !isTeacherOrTest && (
            <button
              style={styles.editButton}
              onClick={() => navigate('/profile')}
            >
              ✏️ 학생 정보 수정
            </button>
          )}
        </div>
        <div style={styles.sessionList}>
          <div style={styles.session}>
            <div>
              <h3>[1차시] 인구 다양성 - 사전 설문</h3>
              <p style={styles.desc}>수업 전 인식/태도/행동 설문</p>
              {preCompleted && (
                <p style={styles.completedBadge}>✅ 완료됨</p>
              )}
            </div>
            <button 
              style={preCompleted ? styles.resultButton : styles.button} 
              onClick={() => navigate('/survey/session1/pre')}
            >
              {preCompleted ? '결과 보기' : '시작하기'}
            </button>
          </div>
          <div style={styles.session}>
            <div>
              <h3>[1차시] 인구 다양성 - 사후 설문</h3>
              <p style={styles.desc}>수업 후 인식/태도/행동 변화 및 성찰 설문</p>
              {postCompleted && (
                <p style={styles.completedBadge}>✅ 완료됨</p>
              )}
            </div>
            <button 
              style={postCompleted ? styles.resultButton : styles.button} 
              onClick={() => navigate('/survey/session1/post')}
            >
              {postCompleted ? '결과 보기' : '시작하기'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const styles = {
  wrapper: { 
    display: 'flex', 
    justifyContent: 'center',
    padding: '20px',
  },
  card: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '32px',
    maxWidth: 900,
    width: '100%',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    position: 'relative',
  },
  backButtonContainer: {
    marginBottom: 20,
    display: 'flex',
    justifyContent: 'flex-start',
  },
  backButton: {
    padding: '10px 20px',
    background: 'rgba(107, 114, 128, 0.1)',
    color: '#2d8659',
    border: '2px solid rgba(45, 134, 89, 0.3)',
    borderRadius: 12,
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: 600,
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    transition: 'all 0.3s ease',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 24,
    flexWrap: 'wrap',
    gap: '12px',
  },
  editButton: {
    padding: '10px 20px',
    background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(59, 130, 246, 0.2)',
    whiteSpace: 'nowrap',
  },
  sub: { 
    color: '#2d8659', 
    marginTop: 8,
    fontSize: '1.1rem',
    fontWeight: 500,
  },
  sessionList: { 
    display: 'grid', 
    gap: 16,
  },
  session: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px',
    border: '2px solid rgba(45, 134, 89, 0.2)',
    borderRadius: 16,
    background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    transition: 'all 0.3s ease',
  },
  desc: { 
    color: '#6b7280', 
    marginTop: 8,
    fontSize: '0.95rem',
  },
  button: {
    padding: '12px 20px',
    background: 'linear-gradient(135deg, #2d8659 0%, #4ade80 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(45, 134, 89, 0.2)',
  },
  resultButton: {
    padding: '12px 20px',
    background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(59, 130, 246, 0.2)',
  },
  completedBadge: {
    color: '#2d8659',
    fontSize: '0.9rem',
    fontWeight: 600,
    marginTop: '8px',
    marginBottom: 0,
  },
}

export default SessionSelectPage
