/**
 * 학생별 기록 보기 컴포넌트
 */

import { useState } from 'react'
import { surveySchema } from '../../services/surveySchema'
import StudentDataTableView from './StudentDataTableView'

const StudentRecordsView = ({ responses, phase, onBack }) => {
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [showTableView, setShowTableView] = useState(false)

  const questions = phase === 'pre' ? surveySchema.pre : surveySchema.post

  // 표 보기 모드
  if (showTableView) {
    return (
      <StudentDataTableView
        responses={responses}
        phase={phase}
        onBack={() => setShowTableView(false)}
      />
    )
  }

  if (selectedStudent) {
    const student = responses.find((r) => r.uid === selectedStudent)
    if (!student) {
      setSelectedStudent(null)
      return null
    }

    return (
      <div style={styles.container}>
        <div style={styles.header}>
          <button style={styles.backButton} onClick={() => setSelectedStudent(null)}>
            ← 목록으로
          </button>
          <h2>{student.name} 학생의 {phase === 'pre' ? '사전' : '사후'} 설문 기록</h2>
        </div>

        <div style={styles.card}>
          <div style={styles.studentInfo}>
            <p><strong>이름:</strong> {student.name}</p>
            <p><strong>이메일:</strong> {student.email || '없음'}</p>
            {student.submittedAt && (
              <p><strong>제출 시간:</strong> {student.submittedAt.toDate?.().toLocaleString() || '알 수 없음'}</p>
            )}
          </div>

          <div style={styles.answersSection}>
            <h3>응답 내용</h3>
            {questions.map((q) => {
              const answer = student.answers[q.id]
              if (!answer) return null

              return (
                <div key={q.id} style={styles.answerItem}>
                  <div style={styles.questionText}>{q.text}</div>
                  <div style={styles.answerValue}>
                    {q.type === 'likert' || q.type === 'likert-growth' ? (
                      <span>점수: {answer}</span>
                    ) : q.type === 'image-text' ? (
                      <span>응답: {answer}</span>
                    ) : (
                      <div style={styles.textAnswer}>{answer}</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>

          {student.feedback && (
            <div style={styles.feedbackSection}>
              <h3>AI 피드백</h3>
              <div style={styles.feedbackContent}>{student.feedback}</div>
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <div style={styles.container} className="dashboard-container">
      <div style={styles.header} className="dashboard-header">
        <h1>{phase === 'pre' ? '사전' : '사후'} 설문 - 학생별 기록</h1>
        <div style={styles.headerButtons}>
          <button style={styles.tableButton} onClick={() => setShowTableView(true)}>
            📊 표로 보기
          </button>
          <button style={styles.backButton} onClick={onBack}>
            ← 대시보드로
          </button>
        </div>
      </div>

      <div style={styles.studentList} className="dashboard-student-list">
        {responses.length === 0 ? (
          <div style={styles.emptyState}>
            <p>아직 응답이 없습니다.</p>
          </div>
        ) : (
          responses.map((response) => (
            <div
              key={response.uid}
              style={styles.studentCard}
              onClick={() => setSelectedStudent(response.uid)}
            >
              <div style={styles.studentName}>{response.name}</div>
              <div style={styles.studentEmail}>{response.email || '이메일 없음'}</div>
              {response.submittedAt && (
                <div style={styles.submitTime}>
                  제출: {response.submittedAt.toDate?.().toLocaleString() || '알 수 없음'}
                </div>
              )}
            </div>
          ))
        )}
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
    marginBottom: '24px',
    flexWrap: 'wrap',
    gap: '12px',
  },
  headerButtons: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  tableButton: {
    padding: '10px 20px',
    background: 'linear-gradient(135deg, #2d8659 0%, #4ade80 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: 600,
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(45, 134, 89, 0.2)',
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
  studentList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
    gap: '16px',
  },
  studentCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '20px',
    borderRadius: 16,
    boxShadow: '0 8px 16px rgba(45, 134, 89, 0.1)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  },
  studentName: {
    fontSize: '1.1rem',
    fontWeight: 600,
    color: '#111827',
    marginBottom: '8px',
  },
  studentEmail: {
    fontSize: '0.9rem',
    color: '#6b7280',
    marginBottom: '4px',
  },
  submitTime: {
    fontSize: '0.85rem',
    color: '#9ca3af',
    marginTop: '8px',
  },
  card: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '24px',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
  },
  studentInfo: {
    marginBottom: '24px',
    paddingBottom: '24px',
    borderBottom: '1px solid #e5e7eb',
  },
  answersSection: {
    marginBottom: '24px',
  },
  answerItem: {
    marginBottom: '20px',
    padding: '16px',
    background: '#f9fafb',
    borderRadius: 8,
    border: '1px solid #e5e7eb',
  },
  questionText: {
    fontWeight: 600,
    color: '#111827',
    marginBottom: '8px',
  },
  answerValue: {
    color: '#374151',
  },
  textAnswer: {
    whiteSpace: 'pre-wrap',
    lineHeight: '1.6',
  },
  feedbackSection: {
    marginTop: '24px',
    paddingTop: '24px',
    borderTop: '1px solid #e5e7eb',
  },
  feedbackContent: {
    whiteSpace: 'pre-wrap',
    lineHeight: '1.6',
    color: '#374151',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px',
    color: '#6b7280',
  },
}

export default StudentRecordsView

