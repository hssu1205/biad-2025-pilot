# Firestore 보안 규칙 설정 가이드

현재 "Missing or insufficient permissions" 오류가 발생하고 있습니다. 
Firestore 보안 규칙을 설정해야 합니다.

## 해결 방법

### 방법 1: Firebase 콘솔에서 설정 (권장)

1. **Firebase 콘솔 접속**
   - https://console.firebase.google.com 접속
   - 프로젝트 선택

2. **Firestore Database로 이동**
   - 왼쪽 메뉴에서 "Firestore Database" 클릭
   - 상단 탭에서 "규칙" 클릭

3. **보안 규칙 입력**
   - 아래 규칙을 복사하여 붙여넣기:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // 사용자 인증 확인 헬퍼 함수
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    // users 컬렉션: 사용자는 자신의 문서를 읽고 쓸 수 있음
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow write: if isOwner(userId);
    }
    
    // profiles 컬렉션: 사용자는 자신의 프로필을 읽고 쓸 수 있음
    match /profiles/{userId} {
      allow read: if isAuthenticated();
      allow write: if isOwner(userId);
    }
    
    // surveys 컬렉션: 사용자는 자신의 설문 응답을 읽고 쓸 수 있음
    match /surveys/{userId}/{document=**} {
      allow read: if isAuthenticated();
      allow write: if isOwner(userId);
    }
    
    // mockProfiles 컬렉션: 인증된 사용자가 읽고 쓸 수 있음 (테스트용)
    match /mockProfiles/{documentId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }
    
    // mockData 컬렉션: 인증된 사용자가 읽고 쓸 수 있음 (테스트용)
    match /mockData/{sessionId}/{phase}/{documentId} {
      allow read: if isAuthenticated();
      allow write: if isAuthenticated();
    }
  }
}
```

4. **게시 버튼 클릭**
   - 규칙 입력 후 "게시" 버튼 클릭
   - 몇 초 후 적용됨

### 방법 2: Firebase CLI 사용 (선택사항)

프로젝트 루트에 `firestore.rules` 파일이 있습니다.

```bash
# Firebase CLI 설치 (없는 경우)
npm install -g firebase-tools

# Firebase 로그인
firebase login

# 프로젝트 초기화 (처음만)
firebase init firestore

# 규칙 배포
firebase deploy --only firestore:rules
```

## 규칙 설명

- **`isAuthenticated()`**: 로그인한 사용자인지 확인
- **`isOwner(userId)`**: 현재 사용자가 해당 문서의 소유자인지 확인
- **`users/{userId}`**: 사용자 역할 정보 저장
- **`profiles/{userId}`**: 사용자 프로필 정보 저장
- **`surveys/{userId}/{document=**}`**: 설문 응답 저장 (하위 경로 포함)

## 주의사항

⚠️ **개발/테스트 중에는 다음 규칙을 사용할 수 있지만, 프로덕션에서는 권장하지 않습니다:**

```javascript
// ⚠️ 개발용만 사용 (모든 인증된 사용자가 모든 데이터 읽기/쓰기 가능)
match /{document=**} {
  allow read, write: if request.auth != null;
}
```

## 확인 방법

규칙 적용 후:
1. 브라우저 새로고침
2. 다시 로그인 시도
3. 콘솔에서 권한 오류가 사라졌는지 확인

