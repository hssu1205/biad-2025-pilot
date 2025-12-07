import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'
import Swal from 'sweetalert2'

const ProfilePage = ({ user }) => {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: '',
    studentId: '',
    gender: '',
    age: '',
    grade: '',
    careerGoal: '',
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [isEditMode, setIsEditMode] = useState(false)

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        setLoading(false)
        return
      }
      try {
        const ref = doc(db, 'profiles', user.uid)
        const snap = await getDoc(ref)
        if (snap.exists()) {
          const data = snap.data()
          setForm((prev) => ({ ...prev, ...data }))
          // 프로필이 이미 있으면 수정 모드
          if (data.name) {
            setIsEditMode(true)
          }
        }
      } catch (err) {
        console.error('프로필 로드 오류:', err)
        // 권한 오류가 있어도 폼은 표시 (새로 작성 가능)
        if (err.code !== 'permission-denied') {
          Swal.fire({
            icon: 'warning',
            title: '프로필 로드 오류',
            text: `프로필을 불러오는 중 오류가 발생했습니다: ${err.message}`,
            confirmButtonColor: '#2d8659',
            confirmButtonText: '확인',
          })
        }
      } finally {
        setLoading(false)
      }
    }
    loadProfile()
  }, [user])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return
    setSaving(true)
    try {
      await setDoc(
        doc(db, 'profiles', user.uid),
        {
          ...form,
          updatedAt: serverTimestamp(),
          email: user.email,
        },
        { merge: true },
      )
      
      await Swal.fire({
        icon: 'success',
        title: '저장 완료!',
        text: isEditMode ? '프로필이 성공적으로 수정되었습니다.' : '프로필이 성공적으로 저장되었습니다.',
        confirmButtonColor: '#2d8659',
        confirmButtonText: '확인',
      })
      
      navigate('/sessions')
    } catch (err) {
      Swal.fire({
        icon: 'error',
        title: '저장 실패',
        text: `저장 중 오류가 발생했습니다: ${err.message}`,
        confirmButtonColor: '#2d8659',
        confirmButtonText: '확인',
      })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p>불러오는 중...</p>

  return (
    <div style={styles.wrapper}>
      <div style={styles.card} className="profile-card">
        <h2>{isEditMode ? '기본 정보 수정' : '기본 정보 입력'}</h2>
        <p style={styles.sub}>
          {isEditMode ? '기본 정보를 수정할 수 있습니다.' : '최초 1회만 입력 후 수정 가능합니다.'}
        </p>
        <form onSubmit={handleSubmit} style={styles.form}>
          <label style={styles.label}>
            이름
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </label>
          <label style={styles.label}>
            학번
            <input
              name="studentId"
              value={form.studentId}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </label>
          <label style={styles.label}>
            성별 (선택)
            <select name="gender" value={form.gender} onChange={handleChange} style={styles.input}>
              <option value="">선택 안 함</option>
              <option value="female">여성</option>
              <option value="male">남성</option>
              <option value="other">기타/응답 거부</option>
            </select>
          </label>
          <label style={styles.label}>
            나이
            <input
              name="age"
              type="number"
              min="0"
              value={form.age}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </label>
          <label style={styles.label}>
            학년
            <input
              name="grade"
              value={form.grade}
              onChange={handleChange}
              style={styles.input}
              placeholder="예: 1학년 / 2학년"
              required
            />
          </label>
          <label style={styles.label}>
            희망 진로
            <input
              name="careerGoal"
              value={form.careerGoal}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </label>
          <div style={styles.buttonGroup}>
            <button 
              type="button"
              style={styles.cancelButton}
              onClick={() => navigate('/sessions')}
            >
              취소
            </button>
            <button style={styles.submit} type="submit" disabled={saving}>
              {saving ? '저장 중...' : isEditMode ? '수정 완료' : '저장하고 차시 선택'}
            </button>
          </div>
        </form>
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
    maxWidth: 700,
    width: '100%',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    boxSizing: 'border-box',
  },
  sub: { 
    color: '#2d8659', 
    marginBottom: 24,
    fontSize: '1.1rem',
    fontWeight: 500,
  },
  form: { 
    display: 'grid', 
    gap: 20,
  },
  label: { 
    display: 'grid', 
    gap: 8, 
    fontWeight: 600, 
    color: '#2d8659',
    fontSize: '1rem',
  },
  input: {
    padding: '12px 16px',
    borderRadius: 12,
    border: '2px solid rgba(45, 134, 89, 0.2)',
    fontSize: '1rem',
    boxSizing: 'border-box',
    transition: 'all 0.2s',
    background: '#fff',
  },
  buttonGroup: {
    display: 'flex',
    gap: '12px',
    marginTop: 12,
  },
  cancelButton: {
    padding: '14px 20px',
    background: 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(107, 114, 128, 0.2)',
    flex: 1,
  },
  submit: {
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
    flex: 2,
  },
}

export default ProfilePage
