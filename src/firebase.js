import { initializeApp } from 'firebase/app'
import { getAuth, GoogleAuthProvider } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// 환경변수 확인 (디버깅용 - 배포 전 제거)
console.log('🔍 환경변수 로드 확인:')
console.log('  - VITE_FIREBASE_API_KEY:', import.meta.env.VITE_FIREBASE_API_KEY ? '✅ 로드됨' : '❌ 없음')
console.log('  - VITE_FIREBASE_AUTH_DOMAIN:', import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ? '✅ 로드됨' : '❌ 없음')
console.log('  - VITE_FIREBASE_PROJECT_ID:', import.meta.env.VITE_FIREBASE_PROJECT_ID ? '✅ 로드됨' : '❌ 없음')
console.log('  - 모든 import.meta.env:', Object.keys(import.meta.env).filter(k => k.startsWith('VITE_')))

const envCheck = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
}

if (!envCheck.apiKey || !envCheck.authDomain || !envCheck.projectId) {
  console.error('❌ Firebase 환경변수가 설정되지 않았습니다!')
  console.error('📝 해결 방법:')
  console.error('   1. 프로젝트 루트 폴더에 .env.local 파일 생성')
  console.error('   2. 파일 내용에 VITE_FIREBASE_API_KEY=값 형식으로 입력')
  console.error('   3. 개발 서버를 완전히 종료 후 재시작 (npm run dev)')
  console.error('   4. 파일 위치: 프로젝트 루트 (package.json과 같은 폴더)')
  console.error('현재 값:', envCheck)
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()
export const db = getFirestore(app)