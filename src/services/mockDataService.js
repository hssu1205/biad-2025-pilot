/**
 * 가상 데이터 생성 서비스
 */

import { collection, addDoc, getDocs, deleteDoc, doc, serverTimestamp, query, where, updateDoc } from 'firebase/firestore'
import { db } from '../firebase'
import { surveySchema } from './surveySchema'
import { generateFeedback } from './gptService'

/**
 * 주관식 문항에 대한 현실적인 답변 생성
 * @param {string} questionId - 문항 ID
 * @param {string} questionText - 문항 텍스트
 * @returns {string} 답변 텍스트
 */
const generateRealisticTextAnswer = (questionId, questionText) => {
  // C1: 인구 다양성의 핵심 + 수업 활동 근거
  if (questionId === 'C1') {
    const cores = [
      '인구 다양성은 연령, 장애, 문화, 경제 상황 등 다양한 배경을 가진 사람들이 함께 살아가는 사회의 특성입니다.',
      '인구 다양성은 단순히 사람들이 다르다는 것이 아니라, 그 차이로 인해 각자 다른 필요와 요구를 가진다는 점을 이해하는 것입니다.',
      '인구 다양성은 모든 사람이 동등한 권리와 기회를 가질 수 있도록 사회와 환경이 변화해야 한다는 인식입니다.',
      '인구 다양성은 나와 다른 사람의 입장을 이해하고 존중하는 것이 공정한 사회를 만드는 기초라는 것입니다.',
    ]
    const activities = [
      '오늘 수업에서 계단 이미지를 보며 휠체어를 사용하는 사람이나 유모차를 끄는 사람이 불편할 수 있다는 점을 깨달았습니다.',
      '그룹 토론을 통해 같은 공간이라도 사람에 따라 위험하거나 불편할 수 있다는 사례들을 공유하면서 이해가 깊어졌습니다.',
      '다양한 사람의 관점에서 공간을 분석하는 활동을 통해 단순히 불편하다는 것을 넘어 공정성의 문제라는 것을 알게 되었습니다.',
      '실제 사례를 통해 인구 다양성을 고려하지 않은 환경이 얼마나 많은 사람을 배제하는지 직접 확인할 수 있었습니다.',
    ]
    return `${cores[Math.floor(Math.random() * cores.length)]} ${activities[Math.floor(Math.random() * activities.length)]}`
  }
  
  // C2: 전에는 놓쳤지만 이제는 보이게 된 점 + 불편/위험 설명
  if (questionId === 'C2') {
    const observations = [
      '공공 건물의 입구에 계단만 있고 경사로나 엘리베이터가 없는 경우가 많다는 점',
      '버스 정류장의 높이가 버스와 맞지 않아 휠체어나 유모차 이용이 어렵다는 점',
      '화장실이 좁아서 휠체어로는 들어갈 수 없거나, 손잡이가 없는 경우',
      '교통 신호등의 신호음이 없어 시각 장애인이 횡단보도를 건너기 어렵다는 점',
      '공원이나 광장에 벤치가 없어서 노인이나 장애인이 쉴 곳이 없다는 점',
      '건물 내부의 복도가 좁아서 보행 보조기를 사용하는 사람이 지나가기 어렵다는 점',
    ]
    const impacts = [
      '이런 환경은 휠체어를 사용하는 사람이나 유모차를 끄는 부모에게는 물리적으로 접근이 불가능하게 만듭니다. 또한 노인이나 다리가 불편한 사람에게는 위험할 수 있습니다.',
      '이러한 불편함은 단순히 개인의 문제가 아니라 사회 전체가 다양한 사람을 배제하고 있다는 구조적 문제를 보여줍니다.',
      '이런 환경은 장애인, 노인, 임산부 등 많은 사람들이 일상생활을 제대로 할 수 없게 만드는 배제의 문제입니다.',
      '이러한 불편함은 특정 집단을 사회에서 소외시키고, 그들의 권리를 침해하는 결과를 초래합니다.',
    ]
    const observation = observations[Math.floor(Math.random() * observations.length)]
    const impact = impacts[Math.floor(Math.random() * impacts.length)]
    return `${observation}을 이제는 보이게 되었습니다. ${impact}`
  }
  
  // C3: 관찰/배려/기획 중 선택 + 실천 의지
  if (questionId === 'C3') {
    const types = [
      {
        type: '관찰',
        commitments: [
          '앞으로 공간을 볼 때 누가 불편할 수 있을지 먼저 생각해보겠습니다. 일상에서 만나는 건물, 교통수단, 공원 등을 다양한 사람의 관점에서 관찰하고, 불편한 점을 발견하면 기록하거나 주변 사람들과 공유하겠습니다.',
          '공간을 이용할 때 단순히 편리한지만 보지 않고, 다양한 연령대와 상황의 사람들이 어떻게 느낄지 관찰하는 습관을 기르겠습니다. 이를 통해 더 포용적인 환경에 대한 감각을 키우겠습니다.',
          '일상생활에서 접하는 모든 공간을 비판적으로 관찰하겠습니다. 누가 배제되고 있는지, 어떤 개선이 필요한지 지속적으로 생각하고 메모하겠습니다.',
        ],
      },
      {
        type: '배려',
        commitments: [
          '다른 사람의 입장에서 생각하는 습관을 기르겠습니다. 팀 프로젝트나 토론에서 다양한 관점을 제시하고, 모든 사람이 참여할 수 있는 방식을 고민하겠습니다.',
          '일상에서 만나는 사람들의 불편함을 이해하고 도울 수 있는 방법을 찾겠습니다. 작은 배려부터 실천하여 포용적인 문화를 만들어가겠습니다.',
          '나와 다른 상황의 사람들을 존중하고 그들의 필요를 이해하려고 노력하겠습니다. 이를 통해 더 공정하고 포용적인 사회를 만들기 위한 태도를 기르겠습니다.',
        ],
      },
      {
        type: '기획',
        commitments: [
          '앞으로 프로젝트나 디자인을 할 때 다양한 사람의 입장을 반영하겠습니다. 사용자 조사를 통해 다양한 배경의 사람들의 의견을 듣고, 그들의 필요를 반영한 결과물을 만들겠습니다.',
          '공간이나 서비스를 기획할 때 인구 다양성을 필수 요소로 고려하겠습니다. 접근성, 안전성, 편의성을 모두 고려하여 누구나 이용할 수 있는 것을 목표로 하겠습니다.',
          '미래의 디자인 프로젝트에서 다양한 사람을 배제하지 않는 포용적 디자인을 실천하겠습니다. 이를 위해 관련 지식을 더 배우고, 실제 사례를 연구하겠습니다.',
        ],
      },
    ]
    const selected = types[Math.floor(Math.random() * types.length)]
    const commitment = selected.commitments[Math.floor(Math.random() * selected.commitments.length)]
    return `${selected.type} 유형을 선택했습니다. ${commitment}`
  }
  
  // 기본값 (혹시 모를 경우)
  return '학습 내용을 바탕으로 작성한 답변입니다.'
}

/**
 * 랜덤 응답 생성 함수
 * @param {Array} questions - 설문 문항 배열
 * @param {string} phase - 설문 단계 ('pre' 또는 'post')
 * @param {boolean} isPost - 사후 설문 여부 (사후는 평균 점수가 더 높게)
 * @returns {Object} 응답 객체
 */
const generateRandomAnswers = (questions, phase, isPost = false) => {
  const answers = {}
  
  questions.forEach((q) => {
    if (q.type === 'likert' || q.type === 'likert-growth') {
      // 사후 설문은 평균적으로 더 높은 점수
      if (isPost && q.type === 'likert') {
        // 사후 설문: 3-5점 사이에 더 많이 분포
        const rand = Math.random()
        if (rand < 0.3) {
          answers[q.id] = '3'
        } else if (rand < 0.7) {
          answers[q.id] = '4'
        } else {
          answers[q.id] = '5'
        }
      } else if (isPost && q.type === 'likert-growth') {
        // 증진도: 3-5점 사이에 더 많이 분포
        const rand = Math.random()
        if (rand < 0.2) {
          answers[q.id] = '3'
        } else if (rand < 0.6) {
          answers[q.id] = '4'
        } else {
          answers[q.id] = '5'
        }
      } else {
        // 사전 설문: 1-5점 균등 분포
        answers[q.id] = String(Math.floor(Math.random() * 5) + 1)
      }
    } else if (q.type === 'image-text') {
      // D문항: 1-16 중 랜덤 2-5개 선택
      const count = Math.floor(Math.random() * 4) + 2 // 2-5개
      const selected = []
      while (selected.length < count) {
        const num = Math.floor(Math.random() * 16) + 1
        if (!selected.includes(num)) selected.push(num)
      }
      answers[q.id] = selected.sort((a, b) => a - b).join(', ')
    } else if (q.type === 'textarea') {
      // 주관식: 문항별 현실적인 답변 생성
      answers[q.id] = generateRealisticTextAnswer(q.id, q.text)
    }
  })
  
  return answers
}

/**
 * 가상 학생 프로필 생성
 * @param {number} index - 인덱스
 * @returns {Object} 프로필 객체
 */
const generateMockProfile = (index) => {
  const genders = ['female', 'male', 'other', '']
  const grades = ['1학년', '2학년', '3학년', '4학년']
  const careerGoals = [
    '인테리어 디자이너',
    '건축가',
    '공간 디자이너',
    '환경 디자이너',
    '실내건축가',
    '도시 계획가',
    '디자인 컨설턴트',
  ]
  
  return {
    name: `테스트 학생${index + 1}`,
    studentId: `2024${String(index + 1).padStart(3, '0')}`,
    gender: genders[Math.floor(Math.random() * genders.length)],
    age: Math.floor(Math.random() * 5) + 20, // 20-24
    grade: grades[Math.floor(Math.random() * grades.length)],
    careerGoal: careerGoals[Math.floor(Math.random() * careerGoals.length)],
    email: `test${index + 1}@example.com`,
  }
}

/**
 * 컬렉션의 모든 문서 삭제
 * @param {string} collectionPath - 컬렉션 경로
 * @returns {Promise<number>} 삭제된 문서 수
 */
const deleteAllDocuments = async (collectionPath) => {
  try {
    const collectionRef = collection(db, collectionPath)
    const snapshot = await getDocs(collectionRef)
    let deletedCount = 0
    
    for (const docSnapshot of snapshot.docs) {
      await deleteDoc(doc(db, collectionPath, docSnapshot.id))
      deletedCount++
    }
    
    return deletedCount
  } catch (error) {
    // 컬렉션이 없어도 오류로 처리하지 않음
    if (error.code === 'not-found' || error.message.includes('not found')) {
      return 0
    }
    throw error
  }
}

/**
 * JSON 데이터의 문항 ID를 시스템 문항 ID로 변환
 * @param {Object} jsonAnswers - JSON 형식의 응답 객체
 * @param {string} phase - 'pre' 또는 'post'
 * @returns {Object} 변환된 응답 객체
 */
const convertJsonAnswersToSystemFormat = (jsonAnswers, phase) => {
  const converted = {}
  
  // A1-A12 매핑
  const aMapping = {
    'A1': phase === 'pre' ? 'A1-1-pre' : 'A1-1-post',
    'A2': phase === 'pre' ? 'A1-2-pre' : 'A1-2-post',
    'A3': phase === 'pre' ? 'A1-3-pre' : 'A1-3-post',
    'A4': phase === 'pre' ? 'A1-4-pre' : 'A1-4-post',
    'A5': phase === 'pre' ? 'A2-5-pre' : 'A2-5-post',
    'A6': phase === 'pre' ? 'A2-6-pre' : 'A2-6-post',
    'A7': phase === 'pre' ? 'A2-7-pre' : 'A2-7-post',
    'A8': phase === 'pre' ? 'A2-8-pre' : 'A2-8-post',
    'A9': phase === 'pre' ? 'A3-9-pre' : 'A3-9-post',
    'A10': phase === 'pre' ? 'A3-10-pre' : 'A3-10-post',
    'A11': phase === 'pre' ? 'A3-11-pre' : 'A3-11-post',
    'A12': phase === 'pre' ? 'A3-12-pre' : 'A3-12-post',
  }
  
  // A1-A12 변환
  Object.keys(aMapping).forEach((key) => {
    if (jsonAnswers[key] !== undefined) {
      converted[aMapping[key]] = String(jsonAnswers[key])
    }
  })
  
  // D-1-pre/post는 그대로
  if (jsonAnswers[`D-1-${phase}`]) {
    converted[`D-1-${phase}`] = jsonAnswers[`D-1-${phase}`]
  }
  
  // post의 경우 B1-B12, C1-C3는 그대로
  if (phase === 'post') {
    for (let i = 1; i <= 12; i++) {
      if (jsonAnswers[`B${i}`] !== undefined) {
        converted[`B${i}`] = String(jsonAnswers[`B${i}`])
      }
    }
    for (let i = 1; i <= 3; i++) {
      if (jsonAnswers[`C${i}`] !== undefined) {
        converted[`C${i}`] = jsonAnswers[`C${i}`]
      }
    }
  }
  
  return converted
}

/**
 * JSON 파일 URL로부터 가상 데이터 생성
 * @param {string} sessionId - 세션 ID
 * @param {string} jsonUrl - JSON 파일 URL (기본값: '/src/data/mockStudents.json')
 * @param {boolean} reset - 기존 데이터 삭제 여부 (기본값: true)
 * @returns {Promise<Object>} 생성 결과
 */
export const generateMockDataFromJsonUrl = async (sessionId = 'session1', jsonUrl = '/src/data/mockStudents.json', reset = true) => {
  try {
    const response = await fetch(jsonUrl)
    if (!response.ok) {
      throw new Error(`JSON 파일을 불러올 수 없습니다: ${response.statusText}`)
    }
    const jsonData = await response.json()
    return await generateMockDataFromJson(sessionId, jsonData, reset)
  } catch (error) {
    console.error('JSON 파일 로드 오류:', error)
    throw error
  }
}

/**
 * JSON 데이터로부터 가상 데이터 생성
 * @param {string} sessionId - 세션 ID
 * @param {Array} jsonData - JSON 형식의 학생 데이터 배열
 * @param {boolean} reset - 기존 데이터 삭제 여부 (기본값: true)
 * @returns {Promise<Object>} 생성 결과
 */
export const generateMockDataFromJson = async (sessionId = 'session1', jsonData, reset = true) => {
  const profiles = []
  const preResponses = []
  const postResponses = []
  
  // JSON 데이터를 시스템 형식으로 변환
  jsonData.forEach((student, index) => {
    const studentId = student.id.replace('Student-', '')
    const studentInfo = student.studentInfo || {}
    
    // 성별 변환: '여' -> 'female', '남' -> 'male', 기타 -> 'other' 또는 ''
    let gender = ''
    if (studentInfo.gender === '여' || studentInfo.gender === 'female') {
      gender = 'female'
    } else if (studentInfo.gender === '남' || studentInfo.gender === 'male') {
      gender = 'male'
    } else if (studentInfo.gender) {
      gender = 'other'
    }
    
    // 학년 변환: 숫자 -> 'N학년' 형식
    let grade = ''
    if (studentInfo.year) {
      grade = `${studentInfo.year}학년`
    } else if (studentInfo.grade) {
      grade = studentInfo.grade
    }
    
    const profile = {
      name: studentInfo.name || `테스트 학생${studentId}`,
      studentId: studentInfo.studentId || `2024${String(studentId).padStart(3, '0')}`,
      gender: gender,
      age: studentInfo.age || null,
      grade: grade,
      careerGoal: studentInfo.career || studentInfo.careerGoal || '',
      email: studentInfo.email || `test${studentId}@example.com`,
    }
    profiles.push(profile)
    
    // 사전 설문 응답 변환
    const preAnswers = convertJsonAnswersToSystemFormat(student.pre, 'pre')
    preResponses.push({
      ...profile,
      answers: preAnswers,
    })
    
    // 사후 설문 응답 변환
    const postAnswers = convertJsonAnswersToSystemFormat(student.post, 'post')
    postResponses.push({
      ...profile,
      answers: postAnswers,
    })
  })
  
  try {
    // 기존 데이터 삭제 (reset이 true일 때만)
    if (reset) {
      console.log('기존 generated 데이터 삭제 중...')
      const profilesRef = collection(db, 'mockProfiles')
      const generatedProfilesQuery = query(profilesRef, where('dataSource', '==', 'generated'))
      const generatedProfilesSnap = await getDocs(generatedProfilesQuery)
      let deletedProfiles = 0
      for (const docSnapshot of generatedProfilesSnap.docs) {
        await deleteDoc(doc(db, 'mockProfiles', docSnapshot.id))
        deletedProfiles++
      }
      
      const preRef = collection(db, 'mockData', sessionId, 'pre')
      const preQuery = query(preRef, where('dataSource', '==', 'generated'))
      const preSnap = await getDocs(preQuery)
      let deletedPre = 0
      for (const docSnapshot of preSnap.docs) {
        await deleteDoc(doc(db, 'mockData', sessionId, 'pre', docSnapshot.id))
        deletedPre++
      }
      
      const postRef = collection(db, 'mockData', sessionId, 'post')
      const postQuery = query(postRef, where('dataSource', '==', 'generated'))
      const postSnap = await getDocs(postQuery)
      let deletedPost = 0
      for (const docSnapshot of postSnap.docs) {
        await deleteDoc(doc(db, 'mockData', sessionId, 'post', docSnapshot.id))
        deletedPost++
      }
      
      console.log(`삭제 완료: 프로필 ${deletedProfiles}개, 사전 ${deletedPre}개, 사후 ${deletedPost}개`)
    }
    
    // 새 프로필 저장
    console.log('프로필 저장 중...')
    for (const profile of profiles) {
      await addDoc(collection(db, 'mockProfiles'), {
        ...profile,
        createdAt: serverTimestamp(),
        dataSource: 'generated',
      })
    }
    
    // 사전 설문 응답 저장 (피드백 포함)
    console.log('사전 설문 응답 저장 중...')
    const preQuestions = surveySchema.pre
    for (let i = 0; i < preResponses.length; i++) {
      const response = preResponses[i]
      const docRef = await addDoc(collection(db, 'mockData', sessionId, 'pre'), {
        answers: response.answers,
        sessionId,
        phase: 'pre',
        submittedAt: serverTimestamp(),
        userEmail: response.email,
        userName: response.name,
        userId: `generated-${response.studentId}`,
        dataSource: 'generated',
      })
      
      // GPT 피드백 생성 및 저장
      try {
        console.log(`피드백 생성 중... (${i + 1}/${preResponses.length})`)
        const feedback = await generateFeedback(response.answers, preQuestions, 'pre', response.name)
        await updateDoc(docRef, {
          feedback,
          feedbackGeneratedAt: serverTimestamp(),
        })
      } catch (feedbackError) {
        console.error(`피드백 생성 실패 (${response.name}):`, feedbackError)
        // 피드백 생성 실패해도 계속 진행
      }
    }
    
    // 사후 설문 응답 저장 (피드백 포함)
    console.log('사후 설문 응답 저장 중...')
    const postQuestions = surveySchema.post
    for (let i = 0; i < postResponses.length; i++) {
      const response = postResponses[i]
      const docRef = await addDoc(collection(db, 'mockData', sessionId, 'post'), {
        answers: response.answers,
        sessionId,
        phase: 'post',
        submittedAt: serverTimestamp(),
        userEmail: response.email,
        userName: response.name,
        userId: `generated-${response.studentId}`,
        dataSource: 'generated',
      })
      
      // GPT 피드백 생성 및 저장
      try {
        console.log(`피드백 생성 중... (${i + 1}/${postResponses.length})`)
        const feedback = await generateFeedback(response.answers, postQuestions, 'post', response.name)
        await updateDoc(docRef, {
          feedback,
          feedbackGeneratedAt: serverTimestamp(),
        })
      } catch (feedbackError) {
        console.error(`피드백 생성 실패 (${response.name}):`, feedbackError)
        // 피드백 생성 실패해도 계속 진행
      }
    }
    
    console.log(`✅ 가상 데이터 생성 완료: ${jsonData.length}명`)
    return { success: true, count: jsonData.length }
  } catch (error) {
    console.error('가상 데이터 생성 오류:', error)
    throw error
  }
}

/**
 * 가상 데이터 생성 (generated 경로에 저장)
 * @param {string} sessionId - 세션 ID
 * @param {number} count - 생성할 데이터 개수 (기본값: 30)
 * @param {boolean} reset - 기존 데이터 삭제 여부 (기본값: true)
 * @returns {Promise<Object>} 생성 결과
 */
export const generateMockData = async (sessionId = 'session1', count = 30, reset = true) => {
  const preQuestions = surveySchema.pre
  const postQuestions = surveySchema.post
  
  const profiles = []
  const preResponses = []
  const postResponses = []
  
  // 가상 학생 데이터 생성
  for (let i = 0; i < count; i++) {
    const profile = generateMockProfile(i)
    profiles.push(profile)
    
    // 사전 설문 응답 생성
    const preAnswers = generateRandomAnswers(preQuestions, 'pre', false)
    preResponses.push({
      ...profile,
      answers: preAnswers,
    })
    
    // 사후 설문 응답 생성 (평균 점수가 더 높게)
    const postAnswers = generateRandomAnswers(postQuestions, 'post', true)
    postResponses.push({
      ...profile,
      answers: postAnswers,
    })
  }
  
  try {
    // 기존 데이터 삭제 (reset이 true일 때만)
    if (reset) {
      console.log('기존 generated 데이터 삭제 중...')
      // mockProfiles에서 dataSource가 'generated'인 문서들 삭제
      const profilesRef = collection(db, 'mockProfiles')
      const generatedProfilesQuery = query(profilesRef, where('dataSource', '==', 'generated'))
      const generatedProfilesSnap = await getDocs(generatedProfilesQuery)
      let deletedProfiles = 0
      for (const docSnapshot of generatedProfilesSnap.docs) {
        await deleteDoc(doc(db, 'mockProfiles', docSnapshot.id))
        deletedProfiles++
      }
      
      // mockData/{sessionId}/pre에서 dataSource가 'generated'인 문서들 삭제
      const preRef = collection(db, 'mockData', sessionId, 'pre')
      const preQuery = query(preRef, where('dataSource', '==', 'generated'))
      const preSnap = await getDocs(preQuery)
      let deletedPre = 0
      for (const docSnapshot of preSnap.docs) {
        await deleteDoc(doc(db, 'mockData', sessionId, 'pre', docSnapshot.id))
        deletedPre++
      }
      
      // mockData/{sessionId}/post에서 dataSource가 'generated'인 문서들 삭제
      const postRef = collection(db, 'mockData', sessionId, 'post')
      const postQuery = query(postRef, where('dataSource', '==', 'generated'))
      const postSnap = await getDocs(postQuery)
      let deletedPost = 0
      for (const docSnapshot of postSnap.docs) {
        await deleteDoc(doc(db, 'mockData', sessionId, 'post', docSnapshot.id))
        deletedPost++
      }
      
      console.log(`삭제 완료: 프로필 ${deletedProfiles}개, 사전 ${deletedPre}개, 사후 ${deletedPost}개`)
    }
    
    // 새 프로필 저장 (mockProfiles 컬렉션에 dataSource 필드로 구분)
    console.log('프로필 저장 중...')
    for (const profile of profiles) {
      await addDoc(collection(db, 'mockProfiles'), {
        ...profile,
        createdAt: serverTimestamp(),
        dataSource: 'generated',
      })
    }
    
    // 사전 설문 응답 저장 (mockData/{sessionId}/pre에 dataSource 필드로 구분)
    console.log('사전 설문 응답 저장 중...')
    for (const response of preResponses) {
      await addDoc(collection(db, 'mockData', sessionId, 'pre'), {
        answers: response.answers,
        sessionId,
        phase: 'pre',
        submittedAt: serverTimestamp(),
        userEmail: response.email,
        userName: response.name,
        userId: `generated-${response.studentId}`,
        dataSource: 'generated',
      })
    }
    
    // 사후 설문 응답 저장 (mockData/{sessionId}/post에 dataSource 필드로 구분)
    console.log('사후 설문 응답 저장 중...')
    for (const response of postResponses) {
      await addDoc(collection(db, 'mockData', sessionId, 'post'), {
        answers: response.answers,
        sessionId,
        phase: 'post',
        submittedAt: serverTimestamp(),
        userEmail: response.email,
        userName: response.name,
        userId: `generated-${response.studentId}`,
        dataSource: 'generated',
      })
    }
    
    console.log(`✅ 가상 데이터 생성 완료: ${count}명`)
    return { success: true, count }
  } catch (error) {
    console.error('가상 데이터 생성 오류:', error)
    throw error
  }
}

