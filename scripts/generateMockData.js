/**
 * 가상 데이터 생성 스크립트
 * 
 * 사용 방법:
 * 1. Node.js 환경에서 실행:
 *    node scripts/generateMockData.js
 * 
 * 2. 또는 브라우저 콘솔에서 실행:
 *    개발자 도구 콘솔에서 아래 코드를 실행
 */

import { generateMockData } from '../src/services/mockDataService.js'

// 스크립트 실행
const main = async () => {
  try {
    console.log('가상 데이터 생성 시작...')
    const result = await generateMockData('session1', 30, true)
    console.log('생성 완료:', result)
    process.exit(0)
  } catch (error) {
    console.error('오류 발생:', error)
    process.exit(1)
  }
}

// Node.js 환경에서 실행되는 경우
if (typeof window === 'undefined') {
  main()
}

// 브라우저 콘솔에서 실행할 수 있도록 export
export { generateMockData }

