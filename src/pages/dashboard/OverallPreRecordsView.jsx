/**
 * 사전 설문 전체 기록 보기
 */

import { useState, useEffect, useMemo } from 'react'
import {
  calculateCategoryAverage,
  analyzeDQuestionResponses,
} from '../../services/dashboardService'
import { generatePreOverallInsights } from '../../services/dashboardGPT'
import CategoryComparisonChart from '../../components/dashboard/CategoryComparisonChart'
import DQuestionBarChart from '../../components/dashboard/DQuestionBarChart'
import InsightsPanel from '../../components/dashboard/InsightsPanel'

const OverallPreRecordsView = ({ responses, dataSource = ['real'], userRole, onDataSourceChange, onStudentsView, onBack }) => {
  const [insights, setInsights] = useState(null)
  const [loadingInsights, setLoadingInsights] = useState(false)

  // 영역별 평균 계산 (메모이제이션)
  const cognitiveAvg = useMemo(() => calculateCategoryAverage(responses, 'A1'), [responses])
  const attitudeAvg = useMemo(() => calculateCategoryAverage(responses, 'A2'), [responses])
  const behaviorAvg = useMemo(() => calculateCategoryAverage(responses, 'A3'), [responses])

  // D문항 통계 (메모이제이션)
  const dQuestionStats = useMemo(() => analyzeDQuestionResponses(responses, 'pre'), [responses])

  // 카테고리 데이터 (메모이제이션)
  const categoryData = useMemo(() => [
    { category: '인지/이해', average: cognitiveAvg, preAverage: cognitiveAvg },
    { category: '태도', average: attitudeAvg, preAverage: attitudeAvg },
    { category: '행동 의도/준비도', average: behaviorAvg, preAverage: behaviorAvg },
  ], [cognitiveAvg, attitudeAvg, behaviorAvg])

  useEffect(() => {
    const generateInsights = async () => {
      if (responses.length === 0) return
      
      setLoadingInsights(true)
      try {
        const stats = {
          cognitiveAvg,
          attitudeAvg,
          behaviorAvg,
          dQuestionStats,
          totalResponses: responses.length,
        }
        const preInsights = await generatePreOverallInsights(stats)
        setInsights(preInsights)
      } catch (err) {
        console.error('인사이트 생성 오류:', err)
      } finally {
        setLoadingInsights(false)
      }
    }

    generateInsights()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [responses.length])

  const handleDataSourceChange = (source) => {
    if (!onDataSourceChange) return
    const newDataSource = dataSource.includes(source)
      ? (dataSource.length > 1 ? dataSource.filter((s) => s !== source) : dataSource)
      : [...dataSource, source]
    onDataSourceChange(newDataSource)
  }

  return (
    <div style={styles.container} className="dashboard-container">
      <div style={styles.header} className="dashboard-header">
        <h1>사전 설문 전체 기록</h1>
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
                onChange={() => handleDataSourceChange('real')}
                style={styles.checkbox}
              />
              <span>실제 학생 데이터</span>
            </label>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={dataSource.includes('manualTests')}
                onChange={() => handleDataSourceChange('manualTests')}
                style={styles.checkbox}
              />
              <span>테스트 수동 입력 데이터</span>
            </label>
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={dataSource.includes('generated')}
                onChange={() => handleDataSourceChange('generated')}
                style={styles.checkbox}
              />
              <span>가상 데이터</span>
            </label>
          </div>
        </div>
      )}

      <div style={styles.statsGrid} className="dashboard-stats-grid">
        <div style={styles.statCard} className="dashboard-card">
          <h3>응답 현황</h3>
          <p style={styles.statValue} className="dashboard-stat-value">{responses.length}명</p>
        </div>
        <div style={styles.statCard} className="dashboard-card">
          <h3>인지/이해 평균</h3>
          <p style={styles.statValue} className="dashboard-stat-value">{cognitiveAvg.toFixed(2)}점</p>
        </div>
        <div style={styles.statCard} className="dashboard-card">
          <h3>태도 평균</h3>
          <p style={styles.statValue} className="dashboard-stat-value">{attitudeAvg.toFixed(2)}점</p>
        </div>
        <div style={styles.statCard} className="dashboard-card">
          <h3>행동 의도 평균</h3>
          <p style={styles.statValue} className="dashboard-stat-value">{behaviorAvg.toFixed(2)}점</p>
        </div>
      </div>

      <div style={styles.chartGrid} className="dashboard-chart-grid">
        <div style={styles.chartCard} className="dashboard-chart-card">
          <CategoryComparisonChart data={categoryData} title="영역별 평균 점수" />
        </div>
        <div style={styles.chartCard} className="dashboard-chart-card">
          <DQuestionBarChart data={dQuestionStats} title="계단 불가 접근 인물 응답 통계" />
        </div>
      </div>

      <div className="dashboard-insights-panel">
        <InsightsPanel
          title="학생 전반 진단 피드백"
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
}

export default OverallPreRecordsView

