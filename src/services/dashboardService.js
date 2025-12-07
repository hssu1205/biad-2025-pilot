/**
 * 대시보드 데이터 집계 서비스
 */

import { collection, getDocs, doc, getDoc, query, where } from 'firebase/firestore'
import { db } from '../firebase'
import { surveySchema } from './surveySchema'

/**
 * Likert 점수를 숫자로 변환
 */
const likertToNumber = (value) => {
  if (typeof value === 'string') {
    return parseInt(value, 10) || 0
  }
  return value || 0
}

/**
 * 모든 학생의 설문 응답 수집
 * @param {string} sessionId - 세션 ID
 * @param {string} phase - 설문 단계 ('pre' 또는 'post')
 * @param {Object} options - 옵션 객체
 * @param {string|Array} options.dataSource - 데이터 소스 ('real', 'manualTests', 'generated' 또는 배열, 기본값: 'real')
 * @returns {Promise<Array>} 학생 응답 배열
 */
export const getAllSurveyResponses = async (sessionId = 'session1', phase = 'pre', options = {}) => {
  try {
    const { dataSource = 'real' } = options
    // dataSource를 배열로 변환
    const dataSources = Array.isArray(dataSource) ? dataSource : [dataSource]
    
    const responses = []
    
    // 1. 실제 학생 데이터 수집
    if (dataSources.includes('real')) {
      const profilesRef = collection(db, 'profiles')
      const profilesSnap = await getDocs(profilesRef)
      
      for (const profileDoc of profilesSnap.docs) {
        const uid = profileDoc.id
        const profileData = profileDoc.data()
        
        try {
          // 설문 응답 확인
          const surveyRef = doc(db, 'surveys', uid, sessionId, phase)
          const surveySnap = await getDoc(surveyRef)
          
          if (surveySnap.exists()) {
            const surveyData = surveySnap.data()
            if (surveyData.answers) {
              responses.push({
                uid,
                name: profileData.name || profileData.email || '이름 없음',
                email: profileData.email,
                answers: surveyData.answers,
                submittedAt: surveyData.submittedAt,
                feedback: surveyData.feedback,
                dataSource: 'real',
              })
            }
          }
        } catch (err) {
          console.error(`사용자 ${uid} 설문 응답 로드 오류:`, err)
        }
      }
    }
    
    // 2. 테스트 수동 입력 데이터 수집 (mockData/{sessionId}/{phase}에서 dataSource='manualTests' 필터링)
    if (dataSources.includes('manualTests')) {
      try {
        const manualTestsRef = collection(db, 'mockData', sessionId, phase)
        const manualTestsQuery = query(manualTestsRef, where('dataSource', '==', 'manualTests'))
        const manualTestsSnap = await getDocs(manualTestsQuery)
        
        manualTestsSnap.docs.forEach((doc) => {
          const data = doc.data()
          if (data.answers) {
            responses.push({
              uid: `manual-${doc.id}`,
              name: data.userName || data.userEmail || '테스트 학생',
              email: data.userEmail || '',
              answers: data.answers,
              submittedAt: data.submittedAt,
              feedback: data.feedback || null,
              dataSource: 'manualTests',
            })
          }
        })
      } catch (err) {
        console.error('manualTests 로드 오류:', err)
        // 컬렉션이 없어도 계속 진행
      }
    }
    
    // 3. 가상 데이터 수집 (mockData/{sessionId}/{phase}에서 dataSource='generated' 필터링)
    if (dataSources.includes('generated')) {
      try {
        const generatedRef = collection(db, 'mockData', sessionId, phase)
        const generatedQuery = query(generatedRef, where('dataSource', '==', 'generated'))
        const generatedSnap = await getDocs(generatedQuery)
        
        generatedSnap.docs.forEach((doc) => {
          const data = doc.data()
          if (data.answers) {
            responses.push({
              uid: `generated-${doc.id}`,
              name: data.userName || data.userEmail || '가상 학생',
              email: data.userEmail || '',
              answers: data.answers,
              submittedAt: data.submittedAt,
              feedback: data.feedback || null,
              dataSource: 'generated',
            })
          }
        })
      } catch (err) {
        console.error('generated 데이터 로드 오류:', err)
        // 컬렉션이 없어도 계속 진행
      }
    }
    
    return responses
  } catch (error) {
    console.error('설문 응답 수집 오류:', error)
    throw error
  }
}

/**
 * 영역별 평균 점수 계산
 * @param {Array} responses - 응답 배열
 * @param {string} categoryPrefix - 영역 접두사 ('A1', 'A2', 'A3')
 * @param {string} phase - 설문 단계 ('pre' 또는 'post', 기본값: 'pre')
 * @returns {number} 평균 점수
 */
export const calculateCategoryAverage = (responses, categoryPrefix, phase = 'pre') => {
  if (!responses || responses.length === 0) return 0
  
  // phase에 따라 적절한 스키마 선택
  const schema = phase === 'post' ? surveySchema.post : surveySchema.pre
  const questions = schema.filter((q) => q.id.startsWith(categoryPrefix))
  if (questions.length === 0) return 0
  
  let totalScore = 0
  let totalCount = 0
  
  responses.forEach((response) => {
    questions.forEach((q) => {
      const answer = response.answers[q.id]
      if (answer) {
        totalScore += likertToNumber(answer)
        totalCount++
      }
    })
  })
  
  return totalCount > 0 ? totalScore / totalCount : 0
}

/**
 * 평균 점수가 낮은 문항 찾기 (상위 3개)
 * @param {Array} responses - 응답 배열
 * @returns {Array} 낮은 점수 문항 배열
 */
export const findLowestScoringQuestions = (responses) => {
  if (!responses || responses.length === 0) return []
  
  const questions = surveySchema.pre.filter((q) => q.type === 'likert')
  const questionScores = []
  
  questions.forEach((q) => {
    let totalScore = 0
    let count = 0
    
    responses.forEach((response) => {
      const answer = response.answers[q.id]
      if (answer) {
        totalScore += likertToNumber(answer)
        count++
      }
    })
    
    if (count > 0) {
      questionScores.push({
        id: q.id,
        text: q.text,
        average: totalScore / count,
        count,
      })
    }
  })
  
  // 평균 점수 기준 오름차순 정렬
  questionScores.sort((a, b) => a.average - b.average)
  
  return questionScores.slice(0, 3)
}

/**
 * 사전/사후 비교 데이터 생성
 * @param {Array} preResponses - 사전 설문 응답
 * @param {Array} postResponses - 사후 설문 응답
 * @returns {Object} 비교 데이터
 */
export const generateComparisonData = (preResponses, postResponses) => {
  const categories = [
    { prefix: 'A1', name: '인지/이해' },
    { prefix: 'A2', name: '태도' },
    { prefix: 'A3', name: '행동 의도/준비도' },
  ]
  
  const comparison = categories.map((cat) => ({
    category: cat.name,
    preAverage: calculateCategoryAverage(preResponses, cat.prefix, 'pre'),
    postAverage: calculateCategoryAverage(postResponses, cat.prefix, 'post'),
    change: 0, // 계산 후 설정
  }))
  
  // 변화량 계산
  comparison.forEach((item) => {
    item.change = item.postAverage - item.preAverage
  })
  
  return comparison
}

/**
 * B 영역 증진도 분석
 * @param {Array} postResponses - 사후 설문 응답
 * @returns {Object} 증진도 데이터
 */
export const analyzeGrowthQuestions = (postResponses) => {
  if (!postResponses || postResponses.length === 0) return { averages: [], overall: 0 }
  
  const growthQuestions = surveySchema.post.filter((q) => q.id.startsWith('B'))
  const averages = []
  
  growthQuestions.forEach((q) => {
    let totalScore = 0
    let count = 0
    
    postResponses.forEach((response) => {
      const answer = response.answers[q.id]
      if (answer) {
        totalScore += likertToNumber(answer)
        count++
      }
    })
    
    if (count > 0) {
      averages.push({
        id: q.id,
        text: q.text,
        average: totalScore / count,
      })
    }
  })
  
  // 전체 평균
  const overall = averages.length > 0
    ? averages.reduce((sum, item) => sum + item.average, 0) / averages.length
    : 0
  
  return { averages, overall }
}

/**
 * 개별 학생 변화 폭 분석
 * @param {Array} preResponses - 사전 설문 응답
 * @param {Array} postResponses - 사후 설문 응답
 * @returns {Array} 학생별 변화 데이터
 */
export const analyzeIndividualChanges = (preResponses, postResponses) => {
  const changes = []
  
  // 사전/사후 모두 응답한 학생 찾기
  postResponses.forEach((postResponse) => {
    const preResponse = preResponses.find((r) => r.uid === postResponse.uid)
    if (!preResponse) return
    
    const categories = [
      { prefix: 'A1', name: '인지/이해' },
      { prefix: 'A2', name: '태도' },
      { prefix: 'A3', name: '행동 의도/준비도' },
    ]
    
    const categoryChanges = categories.map((cat) => {
      const preQuestions = surveySchema.pre.filter((q) => q.id.startsWith(cat.prefix))
      const postQuestions = surveySchema.post.filter((q) => q.id.startsWith(cat.prefix))
      
      let preTotal = 0
      let preCount = 0
      let postTotal = 0
      let postCount = 0
      
      preQuestions.forEach((q) => {
        const answer = preResponse.answers[q.id]
        if (answer) {
          preTotal += likertToNumber(answer)
          preCount++
        }
      })
      
      postQuestions.forEach((q) => {
        const answer = postResponse.answers[q.id]
        if (answer) {
          postTotal += likertToNumber(answer)
          postCount++
        }
      })
      
      const preAvg = preCount > 0 ? preTotal / preCount : 0
      const postAvg = postCount > 0 ? postTotal / postCount : 0
      
      return {
        category: cat.name,
        preAverage: preAvg,
        postAverage: postAvg,
        change: postAvg - preAvg,
      }
    })
    
    const totalChange = categoryChanges.reduce((sum, item) => sum + item.change, 0) / categoryChanges.length
    
    changes.push({
      uid: postResponse.uid,
      name: postResponse.name,
      categories: categoryChanges,
      totalChange,
    })
  })
  
  return changes
}

/**
 * D문항 응답 통계 분석
 * @param {Array} responses - 응답 배열
 * @param {string} phase - 설문 단계 ('pre' 또는 'post')
 * @returns {Object} D문항 통계 데이터
 */
export const analyzeDQuestionResponses = (responses, phase = 'pre') => {
  const questionId = phase === 'pre' ? 'D-1-pre' : 'D-1-post'
  
  // 번호별 선택 횟수 카운트 (1-17번)
  const numberCounts = {}
  for (let i = 1; i <= 17; i++) {
    numberCounts[i] = 0
  }
  
  let totalResponses = 0
  
  responses.forEach((response) => {
    const answer = response.answers[questionId]
    if (answer) {
      totalResponses++
      // 응답을 파싱 (쉼표로 구분된 번호들)
      const numbers = answer.toString().split(/[,\s]+/).map((n) => parseInt(n.trim(), 10)).filter((n) => !isNaN(n) && n >= 1 && n <= 17)
      numbers.forEach((num) => {
        if (numberCounts[num] !== undefined) {
          numberCounts[num]++
        }
      })
    }
  })
  
  return {
    questionId,
    numberCounts,
    totalResponses,
    data: Object.keys(numberCounts).map((num) => ({
      number: parseInt(num, 10),
      count: numberCounts[num],
      percentage: totalResponses > 0 ? ((numberCounts[num] / totalResponses) * 100).toFixed(1) : 0,
    })),
  }
}

