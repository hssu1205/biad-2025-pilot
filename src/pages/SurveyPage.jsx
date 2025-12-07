import { useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { doc, setDoc, getDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'
import { surveySchema } from '../services/surveySchema'
import LikertQuestion from '../components/LikertQuestion'
import LikertGrowthQuestion from '../components/LikertGrowthQuestion'
import { generateFeedback } from '../services/gptService'
import { getUserRole } from '../services/roleService'
import Swal from 'sweetalert2'

const SurveyPage = ({ user, sessionId = 'session1', phase = 'pre' }) => {
  const navigate = useNavigate()
  const questions = useMemo(() => surveySchema[phase] || [], [phase])

  // 문항 ID의 첫 알파벳 추출 (A, B, C, D 등)
  const getQuestionGroup = (questionId) => {
    const match = questionId.match(/^([A-Z])/)
    return match ? match[1] : 'OTHER'
  }

  // 영역별로 문항 그룹화
  const questionGroups = useMemo(() => {
    const groups = {}
    questions.forEach((q) => {
      const group = getQuestionGroup(q.id)
      if (!groups[group]) {
        groups[group] = []
      }
      groups[group].push(q)
    })
    // 알파벳 순서로 정렬
    return Object.keys(groups)
      .sort()
      .map((key) => ({ key, questions: groups[key] }))
  }, [questions])

  const [answers, setAnswers] = useState(
    questions.reduce((acc, q) => ({ ...acc, [q.id]: '' }), {}),
  )
  const [currentGroupIndex, setCurrentGroupIndex] = useState(0)
  const [saving, setSaving] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [loadingFeedback, setLoadingFeedback] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [studentName, setStudentName] = useState(null)
  const [showSummary, setShowSummary] = useState(false) // 응답 요약 표시 여부
  const [userRole, setUserRole] = useState(null) // 사용자 역할
  const [missingQuestions, setMissingQuestions] = useState([]) // 누락된 문항 ID 목록

  const currentGroup = questionGroups[currentGroupIndex]
  const isLastGroup = currentGroupIndex === questionGroups.length - 1

  // 사용자 역할 확인
  useEffect(() => {
    const checkRole = async () => {
      if (!user) return
      try {
        const role = await getUserRole(user.uid, user.email)
        setUserRole(role)
      } catch (err) {
        console.error('역할 확인 오류:', err)
        setUserRole('student') // 기본값
      }
    }
    checkRole()
  }, [user])

  // 학생 프로필에서 이름 가져오기 및 이전 설문 응답 불러오기
  useEffect(() => {
    const loadData = async () => {
      if (!user) return
      try {
        // 프로필에서 이름 가져오기
        const profileRef = doc(db, 'profiles', user.uid)
        const profileSnap = await getDoc(profileRef)
        if (profileSnap.exists()) {
          const profileData = profileSnap.data()
          setStudentName(profileData.name || null)
        }

        // test 역할이 아닐 때만 이전 설문 응답 불러오기
        if (userRole !== 'test') {
          const surveyRef = doc(db, 'surveys', user.uid, sessionId, phase)
          const surveySnap = await getDoc(surveyRef)
          if (surveySnap.exists()) {
            const surveyData = surveySnap.data()
            if (surveyData.answers) {
              // 이전 응답이 있으면 상태에 설정
              setAnswers(surveyData.answers)
              setSubmitted(true) // 제출 완료 상태로 설정
              
              // 피드백이 있으면 표시
              if (surveyData.feedback) {
                setFeedback(surveyData.feedback)
              }
            }
          }
        }
      } catch (err) {
        console.error('데이터 로드 오류:', err)
      }
    }
    loadData()
  }, [user, sessionId, phase, userRole])

  const handleLikertChange = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }))
    // 응답이 입력되면 경고 제거
    if (missingQuestions.includes(id)) {
      setMissingQuestions((prev) => prev.filter((qId) => qId !== id))
    }
  }

  const handleTextChange = (id, value) => {
    setAnswers((prev) => ({ ...prev, [id]: value }))
    // 응답이 입력되면 경고 제거
    if (missingQuestions.includes(id)) {
      setMissingQuestions((prev) => prev.filter((qId) => qId !== id))
    }
  }

  // 현재 영역의 모든 문항에 응답했는지 확인
  const isCurrentGroupComplete = () => {
    if (!currentGroup) return false
    return currentGroup.questions.every((q) => answers[q.id])
  }

  // 이전 영역으로 이동
  const handlePrevGroup = () => {
    if (currentGroupIndex > 0) {
      setMissingQuestions([]) // 경고 초기화
      setCurrentGroupIndex((prev) => prev - 1)
      window.scrollTo(0, 0) // 페이지 상단으로 스크롤
    }
  }

  // 다음 영역으로 이동
  const handleNextGroup = () => {
    // 현재 영역의 누락된 문항 찾기
    const missing = currentGroup?.questions.filter((q) => !answers[q.id]) || []
    
    if (missing.length > 0) {
      // 누락된 문항 ID 저장 (경고 표시용)
      setMissingQuestions(missing.map((q) => q.id))
      
      // 경고 메시지 표시
      Swal.fire({
        icon: 'warning',
        title: '응답 누락',
        html: `다음 문항에 응답해주세요:<br/><strong>${missing.map((q) => q.id).join(', ')}</strong><br/><br/>응답하지 않은 문항이 빨간색으로 표시됩니다.`,
        confirmButtonColor: '#2d8659',
        confirmButtonText: '확인',
      }).then(() => {
        // 누락된 문항으로 스크롤
        const firstMissingId = missing[0].id
        const element = document.getElementById(`question-${firstMissingId}`)
        if (element) {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }
      })
      
      // 응답이 누락되면 다음 영역으로 이동하지 않음
      return
    }
    
    // 모든 문항에 응답했으면 경고 제거하고 다음 영역으로 이동
    setMissingQuestions([])
    if (currentGroupIndex < questionGroups.length - 1) {
      setCurrentGroupIndex((prev) => prev + 1)
      window.scrollTo(0, 0) // 페이지 상단으로 스크롤
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user) return

    // 현재 영역 확인
    if (!isCurrentGroupComplete()) {
      Swal.fire({
        icon: 'warning',
        title: '응답 확인',
        text: '현재 영역의 모든 문항에 응답해주세요.',
        confirmButtonColor: '#2d8659',
        confirmButtonText: '확인',
      })
      return
    }

    // 모든 문항 확인
    const missing = questions.find((q) => !answers[q.id])
    if (missing) {
      Swal.fire({
        icon: 'warning',
        title: '응답 확인',
        text: '모든 문항에 응답해주세요.',
        confirmButtonColor: '#2d8659',
        confirmButtonText: '확인',
      })
      return
    }

    // 제출 확인 다이얼로그
    const result = await Swal.fire({
      icon: 'question',
      title: '설문 제출',
      text: '설문을 제출하시겠습니까? 제출 후에는 수정할 수 없습니다.',
      showCancelButton: true,
      confirmButtonColor: '#2d8659',
      cancelButtonColor: '#6b7280',
      confirmButtonText: '제출하기',
      cancelButtonText: '취소',
      reverseButtons: true,
    })

    if (!result.isConfirmed) {
      return
    }

    setSaving(true)
    
    // 제출 중 알림
    Swal.fire({
      title: '제출 중...',
      text: '설문 응답을 저장하고 있습니다.',
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading()
      },
    })

    try {
      // 역할에 따라 저장 위치 분기
      if (userRole === 'test') {
        // test 역할: mockData/{sessionId}/{phase}에 dataSource 필드로 구분하여 저장
        await addDoc(
          collection(db, 'mockData', sessionId, phase),
          {
            answers,
            sessionId,
            phase,
            submittedAt: serverTimestamp(),
            userEmail: user.email,
            userName: studentName || user.email,
            userId: user.uid,
            dataSource: 'manualTests', // 데이터 소스 구분
          }
        )
      } else {
        // student 역할: 기존 로직 그대로
        await setDoc(
          doc(db, 'surveys', user.uid, sessionId, phase),
          {
            answers,
            sessionId,
            phase,
            submittedAt: serverTimestamp(),
            userEmail: user.email,
          },
          { merge: true },
        )
      }

      // 제출 완료 알림
      await Swal.fire({
        icon: 'success',
        title: '제출 완료!',
        text: userRole === 'test' 
          ? '테스트 데이터가 저장되었습니다. 피드백을 생성하고 있습니다...'
          : '설문이 성공적으로 제출되었습니다. 피드백을 생성하고 있습니다...',
        confirmButtonColor: '#2d8659',
        confirmButtonText: '확인',
        timer: 2000,
      })

      // 제출 완료 상태로 변경 (폼 숨김)
      setSubmitted(true)

      // GPT 피드백 생성
      setLoadingFeedback(true)
      Swal.fire({
        title: '피드백 생성 중...',
        text: 'AI가 당신의 응답을 분석하여 맞춤형 피드백을 생성하고 있습니다.',
        allowOutsideClick: false,
        allowEscapeKey: false,
        showConfirmButton: false,
        didOpen: () => {
          Swal.showLoading()
        },
      })

      try {
        const gptFeedback = await generateFeedback(answers, questions, phase, studentName)
        setFeedback(gptFeedback)

        // 피드백 저장 (test 역할은 mockData에, student는 surveys에)
        if (userRole === 'test') {
          // test 역할: 피드백은 저장하지 않거나 별도 처리
          // 필요시 마지막 mockData 문서에 피드백 추가 가능
        } else {
          // student 역할: 기존 로직
          await setDoc(
            doc(db, 'surveys', user.uid, sessionId, phase),
            {
              feedback: gptFeedback,
              feedbackGeneratedAt: serverTimestamp(),
            },
            { merge: true },
          )
        }

        Swal.close()
      } catch (feedbackError) {
        console.error('피드백 생성 오류:', feedbackError)
        Swal.fire({
          icon: 'warning',
          title: '피드백 생성 실패',
          text: '피드백 생성에 실패했지만 설문은 정상적으로 제출되었습니다.',
          confirmButtonColor: '#2d8659',
          confirmButtonText: '확인',
        })
        setFeedback('피드백 생성에 실패했습니다. 나중에 다시 시도해주세요.')
      } finally {
        setLoadingFeedback(false)
        Swal.close()
      }
    } catch (err) {
      console.error('제출 오류:', err)
      Swal.fire({
        icon: 'error',
        title: '제출 실패',
        text: `제출 중 오류가 발생했습니다: ${err.message}`,
        confirmButtonColor: '#2d8659',
        confirmButtonText: '확인',
      })
      setSaving(false)
    }
  }

  // Likert 척도 응답을 텍스트로 변환하는 함수
  const getAnswerLabel = (answer, type) => {
    if (type === 'likert-growth') {
      const growthMap = {
        '1': '전혀 증가하지 않았다',
        '2': '증가하지 않았다',
        '3': '보통이다',
        '4': '증가했다',
        '5': '매우 증가했다',
      }
      return growthMap[answer] || answer
    }
    const likertMap = {
      '1': '전혀 그렇지 않다',
      '2': '그렇지 않다',
      '3': '보통이다',
      '4': '그렇다',
      '5': '매우 그렇다',
    }
    return likertMap[answer] || answer
  }

  return (
    <div style={styles.wrapper}>
      <div style={styles.card} className="survey-card">
        {!submitted ? (
          <>
            <div style={styles.headerRow}>
              <h2 style={styles.title}>
                {phase === 'pre' ? '1차시 사전 설문' : '1차시 사후 설문'}
                {questionGroups.length > 1 && (
                  <span style={styles.groupIndicator}>
                    {' '}({currentGroupIndex + 1}/{questionGroups.length})
                  </span>
                )}
              </h2>
              <button
                type="button"
                style={styles.cancelButton}
                onClick={async () => {
                  const result = await Swal.fire({
                    icon: 'question',
                    title: '설문 그만두기',
                    text: '설문을 그만두시겠습니까? 현재까지 입력한 내용은 저장되지 않습니다.',
                    showCancelButton: true,
                    confirmButtonColor: '#ef4444',
                    cancelButtonColor: '#6b7280',
                    confirmButtonText: '그만두기',
                    cancelButtonText: '계속하기',
                    reverseButtons: true,
                  })
                  
                  if (result.isConfirmed) {
                    navigate('/sessions')
                  }
                }}
              >
                그만두기
              </button>
            </div>
            <p style={styles.sub}>
              {phase === 'pre' ? (
                <>
                  이번 차시에서는 '인구 다양성(다양한 사람들이 가진 상황·특성·필요)'에 대해 학습할 예정입니다.<br />
                  아래 설문은 수업을 듣기 전, 여러분이 이 주제에 대해 현재 어느 정도 알고 있고 어떻게 생각하는지 확인하기 위한 것입니다.<br />
                  정답은 없으며, 지금의 생각을 솔직하게 표시해 주세요.
                </>
              ) : (
                <>
                  수업을 마친 후, 여러분의 인식과 태도 변화, 그리고 학습 내용에 대한 성찰을 확인하는 설문입니다.<br />
                  솔직하게 응답해주시면 됩니다.
                </>
              )}
            </p>
            <form onSubmit={handleSubmit} style={styles.form}>
              {currentGroup?.questions.map((q) => {
                const isMissing = missingQuestions.includes(q.id)
                return (
                <div 
                  key={q.id} 
                  id={`question-${q.id}`}
                  style={{
                    ...styles.questionBlock,
                    ...(isMissing ? styles.questionBlockWarning : {}),
                  }}
                >
                  <p style={styles.questionTitle}>
                    {q.id}. {q.text}
                    {isMissing && <span style={styles.warningIcon}> ⚠️</span>}
                  </p>
                  {/* D 영역 이미지 기반 문항 처리 */}
                  {q.type === 'image-text' || q.id.includes('D-1') ? (
                    <div>
                      <img
                        src="/stairs_characters.png"
                        alt="계단 환경 이미지"
                        style={styles.image}
                      />
                      <input
                        style={styles.input}
                        value={answers[q.id]}
                        onChange={(e) => handleTextChange(q.id, e.target.value)}
                        placeholder="예: 1,3,5"
                        required
                      />
                    </div>
                  ) : q.type === 'likert' ? (
                    <LikertQuestion
                      question={q}
                      value={answers[q.id]}
                      onChange={(val) => handleLikertChange(q.id, val)}
                    />
                  ) : q.type === 'likert-growth' ? (
                    <LikertGrowthQuestion
                      question={q}
                      value={answers[q.id]}
                      onChange={(val) => handleLikertChange(q.id, val)}
                    />
                  ) : q.type === 'textarea' ? (
                    <textarea
                      style={styles.textarea}
                      value={answers[q.id]}
                      onChange={(e) => handleTextChange(q.id, e.target.value)}
                      placeholder="답변을 입력해주세요"
                      rows={4}
                      required
                    />
                  ) : (
                    <input
                      style={styles.input}
                      value={answers[q.id]}
                      onChange={(e) => handleTextChange(q.id, e.target.value)}
                      required
                    />
                  )}
                </div>
                )
              })}
              <div style={styles.buttonGroup}>
                <div style={styles.buttonRow}>
                  {currentGroupIndex > 0 && (
                    <button
                      type="button"
                      style={styles.prevButton}
                      onClick={handlePrevGroup}
                    >
                      ← 이전 영역으로
                    </button>
                  )}
                  {!isLastGroup ? (
                    <button
                      type="button"
                      style={styles.nextButton}
                      onClick={handleNextGroup}
                    >
                      다음 영역으로 →
                    </button>
                ) : (
                  <button 
                    style={styles.submit} 
                    type="submit" 
                    disabled={saving || loadingFeedback || userRole === 'teacher'}
                    title={userRole === 'teacher' ? '교사는 설문을 제출할 수 없습니다.' : ''}
                  >
                    {saving || loadingFeedback
                      ? loadingFeedback
                        ? '피드백 생성 중...'
                        : '제출 중...'
                      : userRole === 'teacher'
                      ? '제출 불가 (교사)'
                      : '제출하기'}
                  </button>
                )}
                </div>
              </div>
            </form>
          </>
        ) : (
          <>
            <h2>
              {phase === 'pre' ? '사전 설문' : '사후 설문'} 제출 완료
            </h2>
            <p style={styles.sub}>설문이 성공적으로 제출되었습니다.</p>

            {/* 제출된 응답 요약 (접기/펼치기 가능) */}
            <div style={styles.summaryCard}>
              <div 
                style={styles.summaryHeader}
                onClick={() => setShowSummary(!showSummary)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setShowSummary(!showSummary)
                  }
                }}
              >
                <h3 style={styles.summaryTitle}>📋 제출된 응답 요약</h3>
                <button 
                  style={styles.toggleButton}
                  onClick={(e) => {
                    e.stopPropagation()
                    setShowSummary(!showSummary)
                  }}
                >
                  {showSummary ? '▲ 접기' : '▼ 펼치기'}
                </button>
              </div>
              {showSummary && (
                <div style={styles.summaryContent}>
                  {questions.map((q) => {
                    const answer = answers[q.id]
                    if (!answer) return null
                    return (
                      <div key={q.id} style={styles.summaryItem}>
                        <div style={styles.summaryQuestion}>{q.id}. {q.text}</div>
                        <div style={styles.summaryAnswer}>
                          응답: {q.type === 'likert' || q.type === 'likert-growth'
                            ? getAnswerLabel(answer, q.type)
                            : answer}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* GPT 피드백 표시 */}
            {loadingFeedback ? (
              <div style={styles.loadingCard}>
                <p style={styles.loadingText}>
                  <span style={styles.loadingSpinner}>⏳</span>
                  <br />
                  AI가 당신의 응답을 분석하여 맞춤형 피드백을 생성하고 있습니다.
                  <br />
                  <span style={styles.loadingSubtext}>잠시만 기다려주세요... (약 10-20초 소요)</span>
                </p>
              </div>
            ) : feedback ? (
              <div style={styles.feedbackCard}>
                <h3 style={styles.feedbackTitle}>📝 설문 피드백</h3>
                <div style={styles.feedbackContent}>{feedback}</div>
                <div style={styles.feedbackActions}>
                  <button
                    style={styles.feedbackButton}
                    onClick={() => navigate('/sessions')}
                  >
                    차시 선택으로 돌아가기
                  </button>
                </div>
              </div>
            ) : null}
          </>
        )}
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
    maxWidth: 1000,
    width: '100%',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    boxSizing: 'border-box',
  },
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  title: {
    margin: 0,
    flex: 1,
  },
  cancelButton: {
    padding: '10px 20px',
    background: 'linear-gradient(135deg, #ef4444 0%, #f87171 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(239, 68, 68, 0.2)',
    whiteSpace: 'nowrap',
  },
  sub: { 
    color: '#2d8659', 
    marginBottom: 24,
    lineHeight: '1.8',
    fontSize: '1.05rem',
  },
  form: { display: 'grid', gap: 24 },
  questionBlock: {
    padding: '20px',
    border: '2px solid rgba(45, 134, 89, 0.2)',
    borderRadius: 16,
    background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    textAlign: 'left',
    boxSizing: 'border-box',
    transition: 'all 0.2s',
  },
  questionBlockWarning: {
    border: '3px solid #ef4444',
    background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
    animation: 'pulse 1s ease-in-out',
  },
  warningIcon: {
    color: '#ef4444',
    fontWeight: 700,
    marginLeft: '8px',
  },
  questionTitle: { 
    fontWeight: 600, 
    marginBottom: 12, 
    textAlign: 'left',
    color: '#2d8659',
    fontSize: '1.1rem',
  },
  input: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: 12,
    border: '2px solid rgba(45, 134, 89, 0.2)',
    fontSize: '1rem',
    boxSizing: 'border-box',
    transition: 'all 0.2s',
    background: '#fff',
  },
  textarea: {
    width: '100%',
    padding: '12px 16px',
    borderRadius: 12,
    border: '2px solid rgba(45, 134, 89, 0.2)',
    fontSize: '1rem',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
    resize: 'vertical',
    minHeight: '120px',
    transition: 'all 0.2s',
    background: '#fff',
  },
  groupIndicator: {
    fontSize: '1.1rem',
    color: '#2d8659',
    fontWeight: 600,
    marginBottom: '8px',
  },
  buttonGroup: {
    marginTop: '32px',
    display: 'flex',
    justifyContent: 'flex-end',
  },
  buttonRow: {
    display: 'flex',
    gap: '12px',
    width: '100%',
    justifyContent: 'flex-end',
  },
  prevButton: {
    padding: '14px 24px',
    background: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontSize: '1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(107, 114, 128, 0.2)',
  },
  nextButton: {
    padding: '14px 24px',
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
  nextButtonWarning: {
    background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)',
    boxShadow: '0 4px 6px rgba(245, 158, 11, 0.3)',
  },
  image: {
    width: '100%',
    maxWidth: '400px',
    marginBottom: '10px',
    display: 'block',
  },
  submit: {
    marginTop: 12,
    padding: '14px 24px',
    background: 'linear-gradient(135deg, #2d8659 0%, #4ade80 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    fontSize: '1.1rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(45, 134, 89, 0.2)',
  },
  feedbackCard: {
    marginTop: '32px',
    padding: '24px',
    background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
    border: '2px solid rgba(45, 134, 89, 0.3)',
    borderRadius: 16,
    boxSizing: 'border-box',
  },
  feedbackTitle: {
    marginTop: 0,
    marginBottom: '20px',
    color: '#2d8659',
    fontSize: '1.5rem',
    fontWeight: 700,
  },
  feedbackContent: {
    color: '#1e3a8a',
    lineHeight: '1.8',
    whiteSpace: 'pre-wrap',
    marginBottom: '20px',
  },
  feedbackActions: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
  },
  feedbackButton: {
    padding: '10px 20px',
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: '1rem',
    cursor: 'pointer',
    fontWeight: 600,
  },
  summaryCard: {
    marginTop: '24px',
    padding: '20px',
    background: '#f9fafb',
    border: '1px solid #e5e7eb',
    borderRadius: 12,
    boxSizing: 'border-box',
    marginBottom: '24px',
  },
  summaryHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    userSelect: 'none',
  },
  summaryTitle: {
    marginTop: 0,
    marginBottom: 0,
    color: '#111827',
    fontSize: '1.1rem',
    fontWeight: 700,
  },
  toggleButton: {
    padding: '8px 16px',
    background: 'linear-gradient(135deg, #6b7280 0%, #9ca3af 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    fontSize: '0.9rem',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    boxShadow: '0 2px 4px rgba(107, 114, 128, 0.2)',
  },
  summaryContent: {
    display: 'grid',
    gap: '12px',
    marginTop: '16px',
    animation: 'fadeIn 0.3s ease-in',
  },
  summaryItem: {
    padding: '12px',
    background: '#fff',
    border: '1px solid #e5e7eb',
    borderRadius: 8,
  },
  summaryQuestion: {
    fontWeight: 600,
    color: '#374151',
    marginBottom: '6px',
    fontSize: '0.95rem',
  },
  summaryAnswer: {
    color: '#6b7280',
    fontSize: '0.9rem',
  },
  loadingCard: {
    marginTop: '24px',
    padding: '24px',
    background: '#fef3c7',
    border: '1px solid #fbbf24',
    borderRadius: 12,
    textAlign: 'center',
    color: '#92400e',
  },
  loadingText: {
    margin: 0,
    fontSize: '1rem',
    lineHeight: '1.8',
  },
  loadingSpinner: {
    fontSize: '2rem',
    display: 'inline-block',
  },
  loadingSubtext: {
    fontSize: '0.9rem',
    color: '#78350f',
    marginTop: '8px',
    display: 'block',
  },
}

export default SurveyPage
