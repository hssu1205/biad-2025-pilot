import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signInWithPopup } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, googleProvider, db } from '../firebase'
import { getUserRole } from '../services/roleService'

const LoginPage = ({ user }) => {
  const navigate = useNavigate()
  const [userRole, setUserRole] = useState(null)
  const [loadingRole, setLoadingRole] = useState(false)

  useEffect(() => {
    const checkRole = async () => {
      if (!user) return
      
      setLoadingRole(true)
      try {
        // 구글 로그인 UID로 역할 확인
        console.log('🔍 LoginPage: 역할 확인 시작', { uid: user.uid, email: user.email })
        const role = await getUserRole(user.uid, user.email)
        console.log('✅ LoginPage: 역할 확인 완료', { role })
        setUserRole(role)
        
        // test 역할이면 두 버튼 표시, teacher도 두 버튼 표시
        if (role === 'test' || role === 'teacher') {
          console.log(`👨‍🏫 LoginPage: ${role}로 인식, 버튼 표시`)
        } else {
          // student이면 프로필 확인 후 이동
          console.log('📚 LoginPage: 학생으로 인식, 프로필 확인 중...')
          try {
            const profileRef = doc(db, 'profiles', user.uid)
            const profileSnap = await getDoc(profileRef)
            
            if (profileSnap.exists() && profileSnap.data().name) {
              // 프로필이 이미 있으면 차시 선택 페이지로 이동
              console.log('✅ 프로필 존재, 차시 선택 페이지로 이동')
              navigate('/sessions', { replace: true })
            } else {
              // 프로필이 없으면 프로필 입력 페이지로 이동
              console.log('📝 프로필 없음, 프로필 입력 페이지로 이동')
              navigate('/profile', { replace: true })
            }
          } catch (err) {
            console.error('프로필 확인 오류:', err)
            // 오류 시 프로필 입력 페이지로 이동
            navigate('/profile', { replace: true })
          }
        }
      } catch (err) {
        console.error('❌ LoginPage: 역할 확인 오류:', err)
        // 오류 시 학생으로 간주하고 이동
        navigate('/profile', { replace: true })
      } finally {
        setLoadingRole(false)
      }
    }
    
    if (user) {
      checkRole()
    }
  }, [user, navigate])

  const handleGoogleLogin = async () => {
    try {
      // 로그인 성공 후 자동 이동하지 않음 (useEffect에서 역할 확인 후 이동)
      await signInWithPopup(auth, googleProvider)
      // user 상태가 변경되면 useEffect가 자동으로 역할을 확인하고 적절한 페이지로 이동
    } catch (err) {
      let errorMessage = `로그인에 실패했습니다: ${err.message}`
      
      if (err.code === 'auth/configuration-not-found') {
        errorMessage = `Google 로그인이 설정되지 않았습니다.\n\n해결 방법:\n1. Firebase 콘솔 접속 (https://console.firebase.google.com)\n2. 프로젝트 선택 > Authentication > Sign-in method\n3. "Google" 제공자 활성화\n4. 프로젝트 지원 이메일 설정\n5. 저장 후 다시 시도`
      } else if (err.code === 'auth/popup-closed-by-user') {
        errorMessage = '로그인 창이 닫혔습니다. 다시 시도해주세요.'
      } else if (err.code === 'auth/popup-blocked') {
        errorMessage = '팝업이 차단되었습니다. 브라우저 설정에서 팝업을 허용해주세요.'
      }
      
      alert(errorMessage)
      console.error('로그인 오류:', err)
    }
  }

  // 교사 또는 test 역할인 경우 두 버튼 표시
  if (user && (userRole === 'teacher' || userRole === 'test')) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <h1>고령친화 미래환경 교육</h1>
          <p style={{ color: '#4b5563', marginBottom: 24 }}>
            {userRole === 'test' ? '테스트 계정으로 로그인하셨습니다.' : '교사 계정으로 로그인하셨습니다.'}
          </p>
          <div style={styles.buttonGroup}>
            <button
              style={styles.primaryButton}
              onClick={() => navigate('/sessions')}
            >
              학생 화면으로 이동
            </button>
            <button
              style={styles.secondaryButton}
              onClick={() => navigate('/teacher-dashboard')}
            >
              교사 대시보드로 이동
            </button>
          </div>
        </div>
      </div>
    )
  }

  // 로딩 중
  if (loadingRole) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <p>로딩 중...</p>
        </div>
      </div>
    )
  }

  // 로그인 전
  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1>고령친화 미래환경 교육</h1>
        <p style={{ color: '#4b5563', marginBottom: 16 }}>
          Google 계정으로 로그인해 설문을 시작하세요.
        </p>
        <button style={styles.googleBtn} onClick={handleGoogleLogin}>
          Google로 로그인
        </button>
      </div>
    </div>
  )
}

const styles = {
  container: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '70vh',
    padding: '20px',
  },
  card: {
    width: '100%',
    maxWidth: 480,
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '40px 32px',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    textAlign: 'center',
  },
  googleBtn: {
    width: '100%',
    padding: '14px 20px',
    background: 'linear-gradient(135deg, #4285F4 0%, #34a853 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(66, 133, 244, 0.2)',
  },
  buttonGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  primaryButton: {
    width: '100%',
    padding: '14px 20px',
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
  secondaryButton: {
    width: '100%',
    padding: '14px 20px',
    background: 'linear-gradient(135deg, #87a96b 0%, #a8d5ba 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(135, 169, 107, 0.2)',
  },
}

export default LoginPage
