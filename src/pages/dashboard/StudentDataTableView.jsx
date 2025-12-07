/**
 * 학생 응답 데이터 표 보기 컴포넌트
 */

import { useMemo } from 'react'
import * as XLSX from 'xlsx'
import { surveySchema } from '../../services/surveySchema'

const StudentDataTableView = ({ responses, phase, onBack }) => {
  const questions = phase === 'pre' ? surveySchema.pre : surveySchema.post

  // 엑셀 다운로드용 데이터 준비
  const excelData = useMemo(() => {
    const headers = ['이름', '이메일', '제출 시간']
    const questionHeaders = questions.map((q) => q.text)
    headers.push(...questionHeaders)
    if (phase === 'post') {
      headers.push('AI 피드백')
    }

    const rows = responses.map((response) => {
      const row = [
        response.name || '',
        response.email || '',
        response.submittedAt?.toDate?.().toLocaleString() || '알 수 없음',
      ]

      questions.forEach((q) => {
        const answer = response.answers?.[q.id] || ''
        row.push(answer)
      })

      if (phase === 'post' && response.feedback) {
        row.push(response.feedback)
      } else if (phase === 'post') {
        row.push('')
      }

      return row
    })

    return [headers, ...rows]
  }, [responses, questions, phase])

  // 엑셀 다운로드 함수
  const handleDownloadExcel = () => {
    try {
      const ws = XLSX.utils.aoa_to_sheet(excelData)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, '학생 응답 데이터')

      // 파일명 생성
      const fileName = `${phase === 'pre' ? '사전' : '사후'}설문_학생응답_${new Date().toISOString().split('T')[0]}.xlsx`
      XLSX.writeFile(wb, fileName)
    } catch (error) {
      console.error('엑셀 다운로드 오류:', error)
      alert('엑셀 파일 다운로드 중 오류가 발생했습니다.')
    }
  }

  return (
    <div style={styles.container} className="dashboard-container">
      <div style={styles.header} className="dashboard-header">
        <h1>{phase === 'pre' ? '사전' : '사후'} 설문 - 학생 응답 데이터 표</h1>
        <div style={styles.headerButtons}>
          <button style={styles.downloadButton} onClick={handleDownloadExcel}>
            📥 엑셀 다운로드
          </button>
          <button style={styles.backButton} onClick={onBack}>
            ← 목록으로
          </button>
        </div>
      </div>

      <div style={styles.tableContainer}>
        {responses.length === 0 ? (
          <div style={styles.emptyState}>
            <p>아직 응답이 없습니다.</p>
          </div>
        ) : (
          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>이름</th>
                  <th style={styles.th}>이메일</th>
                  <th style={styles.th}>제출 시간</th>
                  {questions.map((q) => (
                    <th key={q.id} style={styles.th} title={q.text}>
                      {q.text.length > 30 ? `${q.text.substring(0, 30)}...` : q.text}
                    </th>
                  ))}
                  {phase === 'post' && <th style={styles.th}>AI 피드백</th>}
                </tr>
              </thead>
              <tbody>
                {responses.map((response, index) => (
                  <tr key={response.uid || index} style={index % 2 === 0 ? styles.trEven : styles.trOdd}>
                    <td style={styles.td}>{response.name || ''}</td>
                    <td style={styles.td}>{response.email || ''}</td>
                    <td style={styles.td}>
                      {response.submittedAt?.toDate?.().toLocaleString() || '알 수 없음'}
                    </td>
                    {questions.map((q) => {
                      const answer = response.answers?.[q.id] || ''
                      return (
                        <td key={q.id} style={styles.td}>
                          {typeof answer === 'string' && answer.length > 50
                            ? `${answer.substring(0, 50)}...`
                            : answer}
                        </td>
                      )
                    })}
                    {phase === 'post' && (
                      <td style={styles.td}>
                        {response.feedback
                          ? (response.feedback.length > 100
                              ? `${response.feedback.substring(0, 100)}...`
                              : response.feedback)
                          : ''}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

const styles = {
  container: {
    maxWidth: '100%',
    margin: '0 auto',
    padding: '20px',
    overflowX: 'auto',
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
  downloadButton: {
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
  tableContainer: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    padding: '20px',
    overflowX: 'auto',
  },
  tableWrapper: {
    overflowX: 'auto',
    width: '100%',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '800px',
  },
  th: {
    background: 'linear-gradient(135deg, #2d8659 0%, #4ade80 100%)',
    color: '#fff',
    padding: '12px 8px',
    textAlign: 'left',
    fontWeight: 600,
    fontSize: '0.9rem',
    position: 'sticky',
    top: 0,
    zIndex: 10,
    whiteSpace: 'nowrap',
    maxWidth: '200px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  td: {
    padding: '10px 8px',
    borderBottom: '1px solid #e5e7eb',
    fontSize: '0.85rem',
    color: '#374151',
    maxWidth: '200px',
    wordBreak: 'break-word',
    verticalAlign: 'top',
  },
  trEven: {
    background: '#ffffff',
  },
  trOdd: {
    background: '#f9fafb',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px',
    color: '#6b7280',
  },
}

export default StudentDataTableView

