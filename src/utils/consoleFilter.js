/**
 * 개발 환경에서 불필요한 콘솔 경고 필터링
 * Cross-Origin-Opener-Policy 경고는 Firebase Auth 팝업과 관련된 것으로 기능에 영향 없음
 */

// 모든 환경에서 필터링 적용 (개발 및 프로덕션)
const originalWarn = console.warn
const originalError = console.error
const originalLog = console.log

// Cross-Origin-Opener-Policy 관련 경고 필터링
const filteredMessages = [
  'Cross-Origin-Opener-Policy',
  'window.closed call',
  'window.close call',
  'policy would block',
  'would block the window',
]

const shouldFilter = (message) => {
  if (typeof message !== 'string') {
    message = String(message)
  }
  return filteredMessages.some((filter) => message.includes(filter))
}

console.warn = function (...args) {
  const message = args.map(arg => typeof arg === 'string' ? arg : String(arg)).join(' ')
  if (shouldFilter(message)) {
    // 필터링된 경고는 무시 (기능에 영향 없음)
    return
  }
  originalWarn.apply(console, args)
}

console.error = function (...args) {
  const message = args.map(arg => typeof arg === 'string' ? arg : String(arg)).join(' ')
  if (shouldFilter(message)) {
    // 필터링된 경고는 무시 (기능에 영향 없음)
    return
  }
  originalError.apply(console, args)
}

console.log = function (...args) {
  const message = args.map(arg => typeof arg === 'string' ? arg : String(arg)).join(' ')
  if (shouldFilter(message)) {
    // 필터링된 로그는 무시 (기능에 영향 없음)
    return
  }
  originalLog.apply(console, args)
}

