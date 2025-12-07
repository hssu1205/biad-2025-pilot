/**
 * 학생 프로필 데이터 수집 서비스
 */

import { collection, getDocs, query, where } from 'firebase/firestore'
import { db } from '../firebase'

/**
 * 모든 학생 프로필 수집
 * @param {Object} currentUser - 현재 로그인한 사용자 (테스트 계정 필터링용)
 * @param {Object} options - 옵션 객체
 * @param {string|Array} options.dataSource - 데이터 소스 ('real', 'manualTests', 'generated' 또는 배열, 기본값: 'real')
 * @returns {Promise<Array>} 학생 프로필 배열
 */
export const getAllStudentProfiles = async (currentUser = null, options = {}) => {
  try {
    const { dataSource = 'real' } = options
    // dataSource를 배열로 변환
    const dataSources = Array.isArray(dataSource) ? dataSource : [dataSource]
    
    const TEST_ACCOUNT_EMAIL = import.meta.env.VITE_TEST_ACCOUNT_EMAIL
    const isCurrentUserTestAccount = currentUser?.email === TEST_ACCOUNT_EMAIL
    
    const profiles = []
    
    // 1. 실제 프로필 수집
    if (dataSources.includes('real')) {
      const profilesRef = collection(db, 'profiles')
      const profilesSnap = await getDocs(profilesRef)
      
      for (const profileDoc of profilesSnap.docs) {
        const uid = profileDoc.id
        const profileData = profileDoc.data()
        
        // 테스트 계정 필터링: 현재 사용자가 테스트 계정이 아니면 테스트 계정 프로필 제외
        if (!isCurrentUserTestAccount && profileData.email === TEST_ACCOUNT_EMAIL) {
          continue
        }
        
        // 기본 정보가 있는 프로필만 포함
        if (profileData.name || profileData.studentId) {
          profiles.push({
            uid,
            name: profileData.name || '이름 없음',
            studentId: profileData.studentId || '',
            gender: profileData.gender || '',
            age: profileData.age || null,
            grade: profileData.grade || '',
            careerGoal: profileData.careerGoal || '',
            email: profileData.email || '',
            dataSource: 'real',
          })
        }
      }
    }
    
    // 2. 테스트 수동 입력 프로필 수집 (mockProfiles에서 dataSource='manualTests' 필터링)
    if (dataSources.includes('manualTests')) {
      try {
        const manualTestsRef = collection(db, 'mockProfiles')
        const manualTestsQuery = query(manualTestsRef, where('dataSource', '==', 'manualTests'))
        const manualTestsSnap = await getDocs(manualTestsQuery)
        
        manualTestsSnap.docs.forEach((doc) => {
          const profileData = doc.data()
          profiles.push({
            uid: `manual-${doc.id}`,
            name: profileData.name || '테스트 학생',
            studentId: profileData.studentId || '',
            gender: profileData.gender || '',
            age: profileData.age || null,
            grade: profileData.grade || '',
            careerGoal: profileData.careerGoal || '',
            email: profileData.email || '',
            dataSource: 'manualTests',
          })
        })
      } catch (err) {
        console.error('manualTests 프로필 로드 오류:', err)
        // 컬렉션이 없어도 계속 진행
      }
    }
    
    // 3. 가상 데이터 프로필 수집 (mockProfiles에서 dataSource='generated' 필터링)
    if (dataSources.includes('generated')) {
      try {
        const generatedRef = collection(db, 'mockProfiles')
        const generatedQuery = query(generatedRef, where('dataSource', '==', 'generated'))
        const generatedSnap = await getDocs(generatedQuery)
        
        generatedSnap.docs.forEach((doc) => {
          const profileData = doc.data()
          profiles.push({
            uid: `generated-${doc.id}`,
            name: profileData.name || '가상 학생',
            studentId: profileData.studentId || '',
            gender: profileData.gender || '',
            age: profileData.age || null,
            grade: profileData.grade || '',
            careerGoal: profileData.careerGoal || '',
            email: profileData.email || '',
            dataSource: 'generated',
          })
        })
      } catch (err) {
        console.error('generated 프로필 로드 오류:', err)
        // 컬렉션이 없어도 계속 진행
      }
    }
    
    return profiles
  } catch (error) {
    console.error('프로필 수집 오류:', error)
    throw error
  }
}

/**
 * 성별 통계 계산
 * @param {Array} profiles - 프로필 배열
 * @returns {Object} 성별 통계
 */
export const calculateGenderStats = (profiles) => {
  const stats = {
    female: 0,
    male: 0,
    other: 0,
    notSpecified: 0,
  }
  
  profiles.forEach((profile) => {
    if (!profile.gender) {
      stats.notSpecified++
    } else if (profile.gender === 'female') {
      stats.female++
    } else if (profile.gender === 'male') {
      stats.male++
    } else {
      stats.other++
    }
  })
  
  return stats
}

/**
 * 학년 통계 계산
 * @param {Array} profiles - 프로필 배열
 * @returns {Object} 학년 통계
 */
export const calculateGradeStats = (profiles) => {
  const stats = {}
  
  profiles.forEach((profile) => {
    const grade = profile.grade || '미입력'
    stats[grade] = (stats[grade] || 0) + 1
  })
  
  return stats
}

/**
 * 나이 통계 계산
 * @param {Array} profiles - 프로필 배열
 * @returns {Object} 나이 통계
 */
export const calculateAgeStats = (profiles) => {
  const stats = {}
  const ages = profiles
    .map((p) => p.age)
    .filter((age) => age != null && age > 0)
    .sort((a, b) => a - b)
  
  ages.forEach((age) => {
    stats[age] = (stats[age] || 0) + 1
  })
  
  return {
    distribution: stats,
    average: ages.length > 0 ? ages.reduce((a, b) => a + b, 0) / ages.length : 0,
    min: ages.length > 0 ? Math.min(...ages) : null,
    max: ages.length > 0 ? Math.max(...ages) : null,
  }
}

/**
 * 희망진로 통계 계산
 * @param {Array} profiles - 프로필 배열
 * @returns {Array} 희망진로 목록 (빈도순 정렬)
 */
export const calculateCareerGoalStats = (profiles) => {
  const goals = {}
  
  profiles.forEach((profile) => {
    const goal = profile.careerGoal?.trim() || '미입력'
    goals[goal] = (goals[goal] || 0) + 1
  })
  
  // 빈도순으로 정렬
  return Object.entries(goals)
    .map(([goal, count]) => ({ goal, count }))
    .sort((a, b) => b.count - a.count)
}

