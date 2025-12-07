/**
 * 사후 설문 전체 기록 보기
 */

import { useState, useEffect, useMemo } from 'react'
import {
  getAllSurveyResponses,
  generateComparisonData,
  analyzeGrowthQuestions,
  analyzeIndividualChanges,
  analyzeDQuestionResponses,
} from '../../services/dashboardService'
import { generatePostOverallInsights } from '../../services/dashboardGPT'
import { surveySchema } from '../../services/surveySchema'
import CategoryComparisonChart from '../../components/dashboard/CategoryComparisonChart'
import GrowthRadarChart from '../../components/dashboard/GrowthRadarChart'
import DQuestionBarChart from '../../components/dashboard/DQuestionBarChart'
import InsightsPanel from '../../components/dashboard/InsightsPanel'

const OverallPostRecordsView = ({ user, userRole, responses, dataSource = ['real'], onDataSourceChange, onStudentsView, onBack }) => {
  const [preResponses, setPreResponses] = useState([])
  const [insights, setInsights] = useState(null)
  const [loadingInsights, setLoadingInsights] = useState(false)
  const [showIndividualChanges, setShowIndividualChanges] = useState(false)
  const [showCQuestions, setShowCQuestions] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadPreData = async () => {
      setLoading(true)
      try {
        const pre = await getAllSurveyResponses('session1', 'pre', { dataSource })
        setPreResponses(pre)
      } catch (err) {
        console.error('사전 설문 데이터 로드 오류:', err)
      } finally {
        setLoading(false)
      }
    }

    if (userRole !== null) {
      loadPreData()
    }
  }, [userRole, dataSource])

  useEffect(() => {
    const generateInsights = async () => {
      if (preResponses.length === 0 || responses.length === 0) return

      setLoadingInsights(true)
      try {
        const comparison = generateComparisonData(preResponses, responses)
        const growth = analyzeGrowthQuestions(responses)
        const individualChanges = analyzeIndividualChanges(preResponses, responses)

        const report = await generatePostOverallInsights(comparison, growth, individualChanges)
        setInsights(report)
      } catch (err) {
        console.error('인사이트 생성 오류:', err)
      } finally {
        setLoadingInsights(false)
      }
    }

    generateInsights()
  }, [preResponses.length, responses.length])

  // 모든 hooks는 조건문 이전에 호출되어야 함
  // D문항 통계 (메모이제이션)
  // D문항 통계 (사전)
  const preDQuestionStats = useMemo(() => analyzeDQuestionResponses(preResponses, 'pre'), [preResponses])
  
  // D문항 통계 (사후)
  const dQuestionStats = useMemo(() => analyzeDQuestionResponses(responses, 'post'), [responses])
  
  // C문항 주관식 응답 수집 (문항별로 그룹화, 익명)
  const cQuestionResponses = useMemo(() => {
    const cQuestions = surveySchema.post.filter((q) => q.id.startsWith('C'))
    const questionGroups = {}
    
    // 각 문항별로 그룹화
    cQuestions.forEach((q) => {
      questionGroups[q.id] = {
        questionId: q.id,
        questionText: q.text,
        answers: [],
      }
    })
    
    // 각 응답을 문항별로 수집
    responses.forEach((response, index) => {
      cQuestions.forEach((q) => {
        const answer = response.answers[q.id]
        if (answer && answer.trim()) {
          questionGroups[q.id].answers.push({
            studentNumber: index + 1, // 익명 처리: 학생 번호만 표시
            answer: answer.trim(),
          })
        }
      })
    })
    
    // 응답이 있는 문항만 반환
    return Object.values(questionGroups).filter((group) => group.answers.length > 0)
  }, [responses])

  // 계산된 데이터 (메모이제이션)
  const comparisonData = useMemo(() => {
    return preResponses.length > 0
      ? generateComparisonData(preResponses, responses)
      : null
  }, [preResponses, responses])

  const growthData = useMemo(() => analyzeGrowthQuestions(responses), [responses])
  
  const individualChangesData = useMemo(() => {
    return preResponses.length > 0
      ? analyzeIndividualChanges(preResponses, responses)
      : []
  }, [preResponses, responses])

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.loading}>데이터를 불러오는 중...</div>
      </div>
    )
  }

  return (
    <div style={styles.container} className="dashboard-container">
      <div style={styles.header} className="dashboard-header">
        <h1>사후 설문 전체 기록</h1>
        <div style={styles.headerButtons}>
          {onStudentsView && (
            <button style={styles.studentsButton} onClick={onStudentsView}>
              👥 학생별 기록
            </button>
          )}
          <button style={styles.backButton} onClick={onBack}>
            ← 대시보드 메뉴로
          </button>
        </div>
      </div>

      {/* 데이터 소스 선택 필터 (test 역할만 표시) */}
      {onDataSourceChange && userRole !== 'teacher' && (
        <div style={styles.filterCard} className="dashboard-card">
          <h3 style={styles.filterTitle}>데이터 소스 선택</h3>
          <div style={styles.filterOptions}>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={dataSource.includes('real')}
                onChange={() => {
                  const newDataSource = dataSource.includes('real')
                    ? (dataSource.length > 1 ? dataSource.filter((s) => s !== 'real') : dataSource)
                    : [...dataSource, 'real']
                  onDataSourceChange(newDataSource)
                }}
                style={styles.checkbox}
              />
              <span>실제 학생 데이터</span>
            </label>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={dataSource.includes('manualTests')}
                onChange={() => {
                  const newDataSource = dataSource.includes('manualTests')
                    ? (dataSource.length > 1 ? dataSource.filter((s) => s !== 'manualTests') : dataSource)
                    : [...dataSource, 'manualTests']
                  onDataSourceChange(newDataSource)
                }}
                style={styles.checkbox}
              />
              <span>테스트 수동 입력 데이터</span>
            </label>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={dataSource.includes('generated')}
                onChange={() => {
                  const newDataSource = dataSource.includes('generated')
                    ? (dataSource.length > 1 ? dataSource.filter((s) => s !== 'generated') : dataSource)
                    : [...dataSource, 'generated']
                  onDataSourceChange(newDataSource)
                }}
                style={styles.checkbox}
              />
              <span>가상 데이터</span>
            </label>
          </div>
        </div>
      )}

      <div style={styles.statsGrid} className="dashboard-stats-grid">
        <div style={styles.statCard} className="dashboard-card">
          <h3>사전 설문 응답</h3>
          <p style={styles.statValue} className="dashboard-stat-value">{preResponses.length}명</p>
        </div>
        <div style={styles.statCard} className="dashboard-card">
          <h3>사후 설문 응답</h3>
          <p style={styles.statValue} className="dashboard-stat-value">{responses.length}명</p>
        </div>
        <div style={styles.statCard} className="dashboard-card">
          <h3>응답률</h3>
          <p style={styles.statValue} className="dashboard-stat-value">
            {preResponses.length > 0
              ? `${((responses.length / preResponses.length) * 100).toFixed(0)}%`
              : '0%'}
          </p>
        </div>
      </div>

      {comparisonData && (
        <div style={styles.chartGrid} className="dashboard-chart-grid">
          <div style={styles.chartCard} className="dashboard-chart-card">
            <CategoryComparisonChart
              data={comparisonData}
              title="사전/사후 비교"
              showComparison={true}
            />
          </div>
          {growthData && growthData.averages.length > 0 && (
            <div style={styles.chartCard} className="dashboard-chart-card">
              <GrowthRadarChart data={growthData.averages} />
            </div>
          )}
        </div>
      )}

      {/* C문항 주관식 응답 (문항별, 익명) */}
      {cQuestionResponses.length > 0 && (
        <div style={styles.card} className="dashboard-card">
          <div
            style={styles.collapsibleHeader}
            onClick={() => setShowCQuestions(!showCQuestions)}
          >
            <h3>C문항 주관식 응답 (익명)</h3>
            <span style={styles.arrow}>
              {showCQuestions ? '▼' : '▶'}
            </span>
          </div>
          {showCQuestions && (
            <div style={styles.cResponsesContainer}>
              {cQuestionResponses.map((questionGroup) => (
                <div key={questionGroup.questionId} style={styles.cQuestionGroupCard}>
                  <h4 style={styles.cQuestionTitle}>{questionGroup.questionText}</h4>
                  <div style={styles.cAnswersList}>
                    {questionGroup.answers.map((item, answerIndex) => (
                      <div key={answerIndex} style={styles.cAnswerBox}>
                        <p style={styles.cAnswerText}>{item.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* D문항 응답 통계 (사전/사후 비교) */}
      {dQuestionStats && dQuestionStats.data && dQuestionStats.data.length > 0 && (
        <div style={styles.chartCard} className="dashboard-chart-card">
          <DQuestionBarChart 
            data={dQuestionStats} 
            title="계단 불가 접근 인물 응답 통계" 
            showComparison={preDQuestionStats && preDQuestionStats.data && preDQuestionStats.data.length > 0}
            preData={preDQuestionStats}
          />
        </div>
      )}

      {individualChangesData.length > 0 && (
        <div style={styles.card} className="dashboard-card">
          <div
            style={styles.collapsibleHeader}
            onClick={() => setShowIndividualChanges(!showIndividualChanges)}
          >
            <h3>개별 학생 변화 분석</h3>
            <span style={styles.arrow}>
              {showIndividualChanges ? '▼' : '▶'}
            </span>
          </div>
          {showIndividualChanges && (
            <div style={styles.tableContainer} className="dashboard-table-container">
              <table style={styles.table} className="dashboard-table">
                <thead>
                  <tr>
                    <th style={styles.tableHeader}>학생</th>
                    <th style={styles.tableHeader}>인지/이해</th>
                    <th style={styles.tableHeader}>태도</th>
                    <th style={styles.tableHeader}>행동 의도</th>
                    <th style={styles.tableHeader}>전체 변화</th>
                  </tr>
                </thead>
                <tbody>
                  {individualChangesData
                    .sort((a, b) => b.totalChange - a.totalChange)
                    .map((item) => (
                      <tr
                        key={item.uid}
                        style={styles.tableRow}
                        onMouseEnter={(e) => (e.currentTarget.style.background = '#f9fafb')}
                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                      >
                        <td style={styles.tableCell}>{item.name}</td>
                        <td style={styles.tableCell}>
                          {item.categories[0].change >= 0 ? '+' : ''}
                          {item.categories[0].change.toFixed(2)}
                        </td>
                        <td style={styles.tableCell}>
                          {item.categories[1].change >= 0 ? '+' : ''}
                          {item.categories[1].change.toFixed(2)}
                        </td>
                        <td style={styles.tableCell}>
                          {item.categories[2].change >= 0 ? '+' : ''}
                          {item.categories[2].change.toFixed(2)}
                        </td>
                        <td style={{ ...styles.tableCell, ...(item.totalChange >= 0 ? styles.positive : styles.negative) }}>
                          {item.totalChange >= 0 ? '+' : ''}
                          {item.totalChange.toFixed(2)}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}


      <div className="dashboard-insights-panel">
        <InsightsPanel
          title="효과성 분석 보고서"
          content={insights}
          loading={loadingInsights}
        />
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
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  statCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '20px',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    textAlign: 'center',
  },
  statValue: {
    fontSize: '2rem',
    fontWeight: 700,
    color: '#2d8659',
    margin: '8px 0 0 0',
  },
  chartGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(500px, 1fr))',
    gap: '24px',
    marginBottom: '24px',
  },
  chartCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    padding: '20px',
  },
  card: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    padding: '24px',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    marginBottom: '24px',
  },
  collapsibleHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    userSelect: 'none',
  },
  arrow: {
    fontSize: '1.2rem',
    color: '#6b7280',
  },
  tableContainer: {
    overflowX: 'auto',
    marginTop: '16px',
    WebkitOverflowScrolling: 'touch',
  },
  table: {
    width: '100%',
    minWidth: '600px',
    borderCollapse: 'collapse',
  },
  tableHeader: {
    padding: '12px',
    textAlign: 'left',
    borderBottom: '2px solid #e5e7eb',
    fontWeight: 600,
    color: '#374151',
    background: '#f9fafb',
    whiteSpace: 'nowrap',
  },
  tableRow: {
    transition: 'background 0.2s',
  },
  tableCell: {
    padding: '12px',
    borderBottom: '1px solid #e5e7eb',
    color: '#374151',
    whiteSpace: 'nowrap',
  },
  positive: {
    color: '#10b981',
    fontWeight: 600,
  },
  negative: {
    color: '#ef4444',
    fontWeight: 600,
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '1.1rem',
    color: '#6b7280',
  },
  headerButtons: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  studentsButton: {
    padding: '8px 16px',
    background: 'linear-gradient(135deg, #2d8659 0%, #4ade80 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: '0.85rem',
    fontWeight: 600,
    transition: 'all 0.3s ease',
    boxShadow: '0 2px 4px rgba(45, 134, 89, 0.2)',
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
  cResponsesContainer: {
    marginTop: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  cQuestionGroupCard: {
    background: '#f9fafb',
    padding: '20px',
    borderRadius: 12,
    border: '1px solid #e5e7eb',
  },
  cQuestionTitle: {
    margin: '0 0 16px 0',
    color: '#2d8659',
    fontSize: '1.1rem',
    fontWeight: 600,
    lineHeight: '1.5',
  },
  cAnswersList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  cAnswerBox: {
    background: '#ffffff',
    padding: '16px',
    borderRadius: 8,
    border: '1px solid #e5e7eb',
    marginLeft: '16px',
  },
  cAnswerText: {
    margin: 0,
    color: '#111827',
    fontSize: '0.95rem',
    lineHeight: '1.6',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
}

export default OverallPostRecordsView

