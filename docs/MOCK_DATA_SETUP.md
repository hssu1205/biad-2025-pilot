# 가상 데이터 생성 가이드

가상 데이터를 미리 생성하여 `mockData/generated` 경로에 저장하는 방법입니다.

**⚠️ 주의: 가상 데이터는 딱 한 번만 생성하세요. 이미 생성된 데이터가 있다면 다시 생성하지 마세요.**

## 방법: 브라우저 콘솔에서 실행

1. 애플리케이션을 실행합니다 (`npm run dev`)
2. 교사 계정 또는 테스트 계정으로 로그인합니다
3. 브라우저 개발자 도구를 엽니다 (F12)
4. 콘솔 탭에서 아래 코드를 실행합니다:

```javascript
// 모듈을 직접 import
const { generateMockData } = await import('./src/services/mockDataService.js')

// 30명의 가상 데이터 생성 (기존 데이터 삭제 후 새로 생성)
await generateMockData('session1', 30, true)
```

생성이 완료되면 콘솔에 "✅ 가상 데이터 생성 완료: 30명" 메시지가 표시됩니다.

## 생성되는 데이터

- **프로필**: 30명의 가상 학생 프로필 (이름, 학번, 성별, 나이, 학년, 희망진로)
- **사전 설문**: 각 학생의 사전 설문 응답 (Likert 척도, D문항)
- **사후 설문**: 각 학생의 사후 설문 응답 (Likert 척도, 증진도, **현실적인 주관식 답변**, D문항)

### 주관식 답변의 특징

주관식 문항(C1, C2, C3)은 다음과 같이 현실적인 답변이 생성됩니다:

- **C1**: 인구 다양성의 핵심 설명 + 수업 활동 근거 (4가지 변형)
- **C2**: 전에는 놓쳤지만 이제 보이는 점 + 불편/위험 설명 (6가지 관찰 × 4가지 영향)
- **C3**: 관찰/배려/기획 중 선택 + 실천 의지 (각 유형별 3가지 변형)

## 함수 파라미터

```javascript
generateMockData(sessionId, count, reset)
```

- `sessionId` (string): 세션 ID (기본값: 'session1')
- `count` (number): 생성할 데이터 개수 (기본값: 30)
- `reset` (boolean): 기존 데이터 삭제 여부 (기본값: true)

## 저장 경로

생성된 데이터는 다음 경로에 저장됩니다:

- **프로필**: `mockProfiles/generated/{documentId}`
- **사전 설문**: `mockData/generated/{sessionId}/pre/{documentId}`
- **사후 설문**: `mockData/generated/{sessionId}/post/{documentId}`

## 데이터 구조

### 프로필 데이터
```javascript
{
  name: "테스트 학생1",
  studentId: "2024001",
  gender: "female" | "male" | "other" | "",
  age: 20-24,
  grade: "1학년" | "2학년" | "3학년" | "4학년",
  careerGoal: "인테리어 디자이너" | "건축가" | ...,
  email: "test1@example.com",
  dataSource: "generated",
  createdAt: Timestamp
}
```

### 설문 응답 데이터
```javascript
{
  answers: {
    "A1-1": "3",
    "A1-2": "4",
    // ... 모든 설문 문항
  },
  sessionId: "session1",
  phase: "pre" | "post",
  userEmail: "test1@example.com",
  userName: "테스트 학생1",
  userId: "generated-2024001",
  dataSource: "generated",
  submittedAt: Timestamp
}
```

## 주의사항

1. **권한**: Firestore 보안 규칙이 인증된 사용자의 읽기/쓰기를 허용해야 합니다.
2. **데이터 삭제**: `reset: true`로 설정하면 기존 `generated` 데이터가 모두 삭제됩니다.
3. **생성 시간**: 30명의 데이터 생성에는 약 10-30초 정도 소요될 수 있습니다.

## 확인 방법

생성된 데이터는 교사 대시보드에서 "가상 데이터" 체크박스를 선택하여 확인할 수 있습니다.

