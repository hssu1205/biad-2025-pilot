/**
 * 학생 기본정보 통계 대시보드
 */

import { useState, useEffect, useMemo } from 'react'
import * as XLSX from 'xlsx'
import { getUserRole } from '../../services/roleService'
import {
  getAllStudentProfiles,
  calculateGenderStats,
  calculateGradeStats,
  calculateAgeStats,
  calculateCareerGoalStats,
} from '../../services/profileService'
import CategoryComparisonChart from '../../components/dashboard/CategoryComparisonChart'
import DashboardStatsCard from '../../components/dashboard/DashboardStatsCard'

const ProfileStatsDashboard = ({ user, onBack }) => {
  const [profiles, setProfiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('overview') // 'overview' 또는 'students'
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
        const data = await getAllStudentProfiles(user, { dataSource })
        setProfiles(data)
      } catch (err) {
        console.error('데이터 로드 오류:', err)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [user, userRole, dataSource])

  // 통계 계산
  const genderStats = useMemo(() => calculateGenderStats(profiles), [profiles])
  const gradeStats = useMemo(() => calculateGradeStats(profiles), [profiles])
  const ageStats = useMemo(() => calculateAgeStats(profiles), [profiles])
  const careerGoalStats = useMemo(() => calculateCareerGoalStats(profiles), [profiles])

  // 성별 차트 데이터
  const genderChartData = useMemo(() => [
    {
      category: '여성',
      average: genderStats.female,
      preAverage: genderStats.female,
    },
    {
      category: '남성',
      average: genderStats.male,
      preAverage: genderStats.male,
    },
    {
      category: '기타',
      average: genderStats.other,
      preAverage: genderStats.other,
    },
    {
      category: '미입력',
      average: genderStats.notSpecified,
      preAverage: genderStats.notSpecified,
    },
  ], [genderStats])

  // 학년 차트 데이터
  const gradeChartData = useMemo(() => {
    return Object.entries(gradeStats)
      .map(([grade, count]) => ({
        category: grade,
        average: count,
        preAverage: count,
      }))
      .sort((a, b) => {
        // 학년 순서로 정렬 (1학년, 2학년 등)
        const aNum = parseInt(a.category) || 999
        const bNum = parseInt(b.category) || 999
        return aNum - bNum
      })
  }, [gradeStats])

  // 나이 차트 데이터
  const ageChartData = useMemo(() => {
    return Object.entries(ageStats.distribution)
      .map(([age, count]) => ({
        category: `${age}세`,
        average: count,
        preAverage: count,
      }))
      .sort((a, b) => {
        const aAge = parseInt(a.category) || 0
        const bAge = parseInt(b.category) || 0
        return aAge - bAge
      })
  }, [ageStats])

  // XLSX 다운로드 함수
  const handleDownloadCSV = () => {
    try {
      const headers = ['성명', '학번', '성별', '나이', '학년', '희망 진로', '이메일']
      const rows = profiles.map((profile) => [
        profile.name || '',
        profile.studentId || '',
        profile.gender === 'female' ? '여성' : profile.gender === 'male' ? '남성' : profile.gender === 'other' ? '기타' : '미입력',
        profile.age || '',
        profile.grade || '',
        profile.careerGoal || '',
        profile.email || '',
      ])

      const excelData = [headers, ...rows]
      const ws = XLSX.utils.aoa_to_sheet(excelData)
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, ws, '학생 기본정보')

      // 파일명 생성
      const fileName = `학생_기본정보_${new Date().toISOString().split('T')[0]}.xlsx`
      XLSX.writeFile(wb, fileName)
    } catch (error) {
      console.error('엑셀 다운로드 오류:', error)
      alert('엑셀 파일 다운로드 중 오류가 발생했습니다.')
    }
  }

  if (loading) {
    return (
      <div style={styles.container} className="dashboard-container">
        <div style={styles.loading}>데이터를 불러오는 중...</div>
      </div>
    )
  }

  // 학생 목록 뷰
  if (view === 'students') {
    return (
      <div style={styles.container} className="dashboard-container">
        <div style={styles.header} className="dashboard-header">
          <h1>학생별 기본정보</h1>
          <div style={styles.headerButtons}>
            <button
              style={styles.downloadButton}
              className="download-button"
              onClick={handleDownloadCSV}
            >
              📥 엑셀 다운로드
            </button>
            <button style={styles.backButton} onClick={() => setView('overview')}>
              ← 통계로
            </button>
            <button style={styles.backButton} onClick={onBack}>
              ← 대시보드 메뉴로
            </button>
          </div>
        </div>

        <div style={styles.tableContainer} className="dashboard-table-container">
          <table style={styles.table} className="dashboard-table">
            <thead>
              <tr>
                <th style={styles.th}>성명</th>
                <th style={styles.th}>학번</th>
                <th style={styles.th}>성별</th>
                <th style={styles.th}>나이</th>
                <th style={styles.th}>학년</th>
                <th style={styles.th}>희망 진로</th>
                <th style={styles.th}>이메일</th>
              </tr>
            </thead>
            <tbody>
              {profiles.length === 0 ? (
                <tr>
                  <td colSpan="7" style={styles.emptyCell}>
                    데이터가 없습니다.
                  </td>
                </tr>
              ) : (
                profiles.map((profile, index) => (
                  <tr key={profile.uid || index}>
                    <td style={styles.td}>{profile.name || '-'}</td>
                    <td style={styles.td}>{profile.studentId || '-'}</td>
                    <td style={styles.td}>
                      {profile.gender === 'female'
                        ? '여성'
                        : profile.gender === 'male'
                        ? '남성'
                        : profile.gender === 'other'
                        ? '기타'
                        : '미입력'}
                    </td>
                    <td style={styles.td}>{profile.age || '-'}</td>
                    <td style={styles.td}>{profile.grade || '-'}</td>
                    <td style={styles.td}>{profile.careerGoal || '-'}</td>
                    <td style={styles.td}>{profile.email || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  const handleDataSourceChange = (source) => {
    setDataSource((prev) => {
      if (prev.includes(source)) {
        // 이미 선택된 경우 제거 (단, 하나는 반드시 선택되어야 함)
        if (prev.length > 1) {
          return prev.filter((s) => s !== source)
        }
        return prev
      } else {
        // 선택되지 않은 경우 추가
        return [...prev, source]
      }
    })
  }

  // 통계 뷰
  return (
    <div style={styles.container} className="dashboard-container">
      <div style={styles.header} className="dashboard-header">
        <h1>학생 기본정보 통계</h1>
        <div style={styles.headerButtons}>
            <button
              style={styles.viewButton}
              className="view-button"
              onClick={() => setView('students')}
            >
              👥 학생별 데이터 보기
            </button>
          <button style={styles.backButton} onClick={onBack}>
            ← 대시보드 메뉴로
          </button>
        </div>
      </div>

      {/* 데이터 소스 선택 필터 (test 역할만 표시) */}
      {userRole !== 'teacher' && (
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

      {/* 전체 통계 카드 */}
      <div style={styles.statsGrid} className="dashboard-stats-grid">
        <DashboardStatsCard
          title="전체 학생 수"
          value={`${profiles.length}명`}
          className="dashboard-stat-card"
        />
        <DashboardStatsCard
          title="평균 나이"
          value={ageStats.average > 0 ? `${ageStats.average.toFixed(1)}세` : '데이터 없음'}
          className="dashboard-stat-card"
        />
        <DashboardStatsCard
          title="나이 범위"
          value={
            ageStats.min && ageStats.max
              ? `${ageStats.min}세 ~ ${ageStats.max}세`
              : '데이터 없음'
          }
          className="dashboard-stat-card"
        />
      </div>

      {/* 성별 분포 차트 */}
      <div style={styles.chartCard} className="dashboard-chart-card">
        <h3 style={styles.chartTitle}>성별 분포</h3>
        <CategoryComparisonChart
          data={genderChartData}
          title="성별 분포"
          showComparison={false}
          yAxisLabel="명"
        />
      </div>

      {/* 학년 분포 차트 */}
      <div style={styles.chartCard} className="dashboard-chart-card">
        <h3 style={styles.chartTitle}>학년 분포</h3>
        <CategoryComparisonChart
          data={gradeChartData}
          title="학년 분포"
          showComparison={false}
          yAxisLabel="명"
        />
      </div>

      {/* 나이 분포 차트 */}
      {ageChartData.length > 0 && (
        <div style={styles.chartCard} className="dashboard-chart-card">
          <h3 style={styles.chartTitle}>나이 분포</h3>
          <CategoryComparisonChart
            data={ageChartData}
            title="나이 분포"
            showComparison={false}
            yAxisLabel="명"
          />
        </div>
      )}

      {/* 희망진로 목록 */}
      <div style={styles.careerCard} className="dashboard-card">
        <h3 style={styles.chartTitle}>희망 진로</h3>
        <div style={styles.careerList}>
          {careerGoalStats.length > 0 ? (
            careerGoalStats.map((item, index) => (
              <div key={index} style={styles.careerItem}>
                <span style={styles.careerGoal}>{item.goal}</span>
                <span style={styles.careerCount}>{item.count}명</span>
              </div>
            ))
          ) : (
            <p style={styles.noData}>데이터가 없습니다.</p>
          )}
        </div>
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
  viewButton: {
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
  downloadButton: {
    padding: '10px 20px',
    background: 'linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: 12,
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: 600,
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 6px rgba(59, 130, 246, 0.2)',
  },
  tableContainer: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    padding: '24px',
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '800px',
  },
  th: {
    padding: '12px 16px',
    textAlign: 'left',
    backgroundColor: '#f9fafb',
    borderBottom: '2px solid #e5e7eb',
    color: '#111827',
    fontWeight: 600,
    fontSize: '0.95rem',
  },
  td: {
    padding: '12px 16px',
    borderBottom: '1px solid #e5e7eb',
    color: '#374151',
    fontSize: '0.95rem',
  },
  emptyCell: {
    padding: '40px',
    textAlign: 'center',
    color: '#9ca3af',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  },
  chartCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    padding: '24px',
    marginBottom: '24px',
  },
  chartTitle: {
    marginTop: 0,
    marginBottom: '20px',
    color: '#2d8659',
    fontSize: '1.3rem',
    fontWeight: 700,
  },
  careerCard: {
    background: 'rgba(255, 255, 255, 0.95)',
    backdropFilter: 'blur(10px)',
    borderRadius: 20,
    boxShadow: '0 12px 32px rgba(45, 134, 89, 0.15)',
    border: '2px solid rgba(45, 134, 89, 0.1)',
    padding: '24px',
    marginBottom: '24px',
  },
  careerList: {
    display: 'grid',
    gap: '12px',
  },
  careerItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 16px',
    background: '#f9fafb',
    borderRadius: 8,
    border: '1px solid #e5e7eb',
  },
  careerGoal: {
    flex: 1,
    color: '#374151',
    fontSize: '1rem',
  },
  careerCount: {
    color: '#2d8659',
    fontSize: '1rem',
    fontWeight: 600,
    marginLeft: '16px',
  },
  loading: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '1.1rem',
    color: '#6b7280',
  },
  noData: {
    textAlign: 'center',
    color: '#9ca3af',
    padding: '20px',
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

export default ProfileStatsDashboard

