import { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './firebase'
import { getUserRole } from './services/roleService'
import LoginPage from './pages/LoginPage'
import ProfilePage from './pages/ProfilePage'
import SessionSelectPage from './pages/SessionSelectPage'
import SurveyPage from './pages/SurveyPage'
import TeacherDashboard from './pages/TeacherDashboard'
import './App.css'

const ProtectedRoute = ({ user, children }) => {
  if (user === null) return <Navigate to="/" replace />
  return children
}

const TeacherRoute = ({ user, children }) => {
  const [hasAccess, setHasAccess] = useState(undefined)

  useEffect(() => {
    const checkRole = async () => {
      if (!user) {
        setHasAccess(false)
        return
      }
      try {
        const role = await getUserRole(user.uid, user.email)
        // teacher 또는 test 역할이면 접근 허용
        setHasAccess(role === 'teacher' || role === 'test')
      } catch (err) {
        console.error('역할 확인 오류:', err)
        setHasAccess(false)
      }
    }
    checkRole()
  }, [user])

  if (hasAccess === undefined) {
    return (
      <div style={styles.centered}>
        <p>권한 확인 중...</p>
      </div>
    )
  }

  if (!hasAccess) {
    return (
      <div style={styles.centered}>
        <div style={styles.errorCard}>
          <h2>접근 권한 없음</h2>
          <p>이 페이지는 교사 또는 테스트 계정만 접근할 수 있습니다.</p>
          <Link to="/sessions" style={styles.link}>
            학생 화면으로 돌아가기
          </Link>
        </div>
      </div>
    )
  }

  return children
}

function App() {
  const [user, setUser] = useState(undefined) // undefined: 로딩중, null: 비로그인

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser || null)
    })
    return () => unsub()
  }, [])

  if (user === undefined) {
  return (
      <div style={styles.centered}>
        <p>로딩 중...</p>
      </div>
    )
  }

  return (
    <Router>
      <div style={styles.shell}>
        <header style={styles.header} className="app-header">
          <Link to="/" style={styles.logo}>
            고령친화 미래환경 교육
          </Link>
          {user ? (
            <div style={styles.userArea}>
              <span style={styles.userText}>{user.displayName || user.email}</span>
              <button style={styles.linkButton} onClick={() => signOut(auth)}>
                로그아웃
        </button>
            </div>
          ) : (
            <span style={styles.userText}>로그인이 필요합니다</span>
          )}
        </header>
        <main style={styles.main}>
          <Routes>
            <Route path="/" element={<LoginPage user={user} />} />
            <Route
              path="/profile"
              element={
                <ProtectedRoute user={user}>
                  <ProfilePage user={user} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/sessions"
              element={
                <ProtectedRoute user={user}>
                  <SessionSelectPage user={user} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/survey/session1/pre"
              element={
                <ProtectedRoute user={user}>
                  <SurveyPage user={user} sessionId="session1" phase="pre" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/survey/session1/post"
              element={
                <ProtectedRoute user={user}>
                  <SurveyPage user={user} sessionId="session1" phase="post" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/teacher-dashboard"
              element={
                <ProtectedRoute user={user}>
                  <TeacherRoute user={user}>
                    <TeacherDashboard user={user} />
                  </TeacherRoute>
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </Router>
  )
}

const styles = {
  shell: {
    minHeight: '100vh',
    backgroundColor: '#f6f7fb',
    color: '#111',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 18px',
    backgroundColor: '#fff',
    borderBottom: '1px solid #e5e7eb',
    flexWrap: 'wrap',
  },
  logo: {
    textDecoration: 'none',
    fontWeight: 700,
    color: '#111827',
  },
  userArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  userText: { fontSize: '0.95rem', color: '#374151' },
  linkButton: {
    padding: '6px 10px',
    backgroundColor: '#2563eb',
    color: '#fff',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
  },
  main: { padding: '20px', boxSizing: 'border-box' },
  centered: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorCard: {
    background: '#fff',
    padding: '32px',
    borderRadius: 12,
    boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
    textAlign: 'center',
    maxWidth: '500px',
  },
  link: {
    display: 'inline-block',
    marginTop: '16px',
    padding: '10px 20px',
    background: '#2563eb',
    color: '#fff',
    textDecoration: 'none',
    borderRadius: 8,
  },
}

export default App
