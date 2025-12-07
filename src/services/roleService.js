/**
 * 사용자 역할 관리 서비스
 * 구글 로그인 UID로 교사를 식별합니다.
 */

import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../firebase'

// 교사 UID 목록 (환경변수 또는 하드코딩)
// .env.local 파일에 VITE_TEACHER_UIDS=uid1,uid2,uid3 형식으로 추가 가능
const getTeacherUids = () => {
  const envUids = import.meta.env.VITE_TEACHER_UIDS
  
  // 디버깅: 환경변수 로드 확인
  console.log('🔍 교사 UID 환경변수 확인:')
  console.log('  - VITE_TEACHER_UIDS 원본:', envUids)
  console.log('  - 타입:', typeof envUids)
  
  if (envUids) {
    const uids = envUids.split(',').map((uid) => uid.trim()).filter(Boolean)
    console.log('  - 파싱된 교사 UID 목록:', uids)
    return uids
  }
  
  // 환경변수가 없으면 빈 배열 반환 (Firestore에서 확인)
  console.log('  - ⚠️ 환경변수가 설정되지 않았습니다. Firestore에서 확인합니다.')
  return []
}

// 테스트 계정 UID 목록 (환경변수)
// .env.local 파일에 VITE_TEST_UIDS=uid1,uid2,uid3 형식으로 추가 가능
const getTestUids = () => {
  const envUids = import.meta.env.VITE_TEST_UIDS
  
  // 디버깅: 환경변수 로드 확인
  console.log('🔍 테스트 계정 UID 환경변수 확인:')
  console.log('  - VITE_TEST_UIDS 원본:', envUids)
  console.log('  - 타입:', typeof envUids)
  
  if (envUids) {
    const uids = envUids.split(',').map((uid) => uid.trim()).filter(Boolean)
    console.log('  - 파싱된 테스트 계정 UID 목록:', uids)
    return uids
  }
  
  // 환경변수가 없으면 빈 배열 반환 (Firestore에서 확인)
  console.log('  - ⚠️ 환경변수가 설정되지 않았습니다. Firestore에서 확인합니다.')
  return []
}

/**
 * 사용자 역할 가져오기
 * @param {string} uid - 사용자 UID
 * @param {string} email - 사용자 이메일 (선택)
 * @returns {Promise<'teacher' | 'student' | 'test'>} 역할
 */
export const getUserRole = async (uid, email = null) => {
  try {
    console.log('👤 사용자 역할 확인 시작:', { uid, email })
    
    // 1. Firestore users/{uid} 문서 확인 (가장 우선)
    const userRef = doc(db, 'users', uid)
    const userSnap = await getDoc(userRef)
    
    if (userSnap.exists()) {
      const userData = userSnap.data()
      console.log('  - Firestore 사용자 데이터:', userData)
      if (userData.role === 'teacher' || userData.role === 'test') {
        console.log(`  - ✅ ${userData.role}로 인식됨 (Firestore 기반)`)
        return userData.role
      }
    }
    
    // 2-1. 환경변수에서 테스트 계정 UID 목록 확인
    const testUids = getTestUids()
    console.log('  - 현재 사용자 UID:', uid)
    console.log('  - 테스트 계정 UID 목록에 포함 여부:', testUids.includes(uid))
    
    if (testUids.includes(uid)) {
      // 테스트 계정 UID 목록에 있으면 자동으로 test 역할 설정
      console.log('  - ✅ 테스트 계정으로 인식됨 (환경변수 기반)')
      // Firestore 저장 시도 (실패해도 역할은 반환)
      try {
        await setUserRole(uid, 'test', email)
      } catch (saveError) {
        console.warn('  - ⚠️ Firestore 저장 실패 (권한 오류일 수 있음):', saveError.message)
        console.warn('  - 역할 인식은 계속 작동합니다.')
      }
      return 'test'
    }
    
    // 2-2. 환경변수에서 교사 UID 목록 확인
    const teacherUids = getTeacherUids()
    console.log('  - 교사 UID 목록에 포함 여부:', teacherUids.includes(uid))
    
    if (teacherUids.includes(uid)) {
      // 교사 UID 목록에 있으면 자동으로 teacher 역할 설정
      console.log('  - ✅ 교사로 인식됨 (환경변수 기반)')
      // Firestore 저장 시도 (실패해도 역할은 반환)
      try {
        await setUserRole(uid, 'teacher', email)
      } catch (saveError) {
        console.warn('  - ⚠️ Firestore 저장 실패 (권한 오류일 수 있음):', saveError.message)
        console.warn('  - 역할 인식은 계속 작동합니다.')
      }
      return 'teacher'
    }
    
    // 3. 기본값은 student
    console.log('  - 📚 학생으로 설정됨')
    // Firestore 저장 시도 (실패해도 역할은 반환)
    try {
      await setUserRole(uid, 'student', email)
    } catch (saveError) {
      console.warn('  - ⚠️ Firestore 저장 실패 (권한 오류일 수 있음):', saveError.message)
      console.warn('  - 역할 인식은 계속 작동합니다.')
    }
    return 'student'
  } catch (error) {
    console.error('역할 가져오기 오류:', error)
    // 오류 시 기본값
    return 'student'
  }
}

/**
 * 사용자 역할 설정
 * @param {string} uid - 사용자 UID
 * @param {string} role - 역할 ('teacher', 'student', 또는 'test')
 * @param {string} email - 이메일
 * @param {string} name - 이름 (선택)
 */
export const setUserRole = async (uid, role, email, name = null) => {
  try {
    await setDoc(
      doc(db, 'users', uid),
      {
        role,
        email,
        name: name || email,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    )
    console.log(`  - ✅ Firestore에 역할 저장 성공: ${role}`)
  } catch (error) {
    // 권한 오류는 경고로만 표시 (역할 인식은 계속 작동)
    if (error.code === 'permission-denied' || error.message.includes('permissions')) {
      console.warn('  - ⚠️ Firestore 권한 오류:', error.message)
      console.warn('  - 📝 Firestore 보안 규칙을 설정해주세요. (아래 안내 참고)')
    } else {
      console.error('역할 설정 오류:', error)
    }
    throw error
  }
}

/**
 * 교사 권한 확인
 * @param {string} uid - 사용자 UID
 * @returns {Promise<boolean>} 교사 여부
 */
export const isTeacher = async (uid) => {
  const role = await getUserRole(uid)
  return role === 'teacher'
}

