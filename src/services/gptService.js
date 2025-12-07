/**
 * GPT API를 사용하여 설문 응답에 대한 피드백을 생성하는 서비스
 */

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'

/**
 * 설문 응답을 분석하여 GPT 피드백 생성
 * @param {Object} answers - 설문 응답 객체
 * @param {Array} questions - 설문 문항 배열
 * @param {string} phase - 설문 단계 ('pre' 또는 'post')
 * @param {string} studentName - 학생 이름 (선택)
 * @returns {Promise<string>} GPT 피드백 텍스트
 */
export const generateFeedback = async (answers, questions, phase = 'pre', studentName = null) => {
  if (!OPENAI_API_KEY) {
    throw new Error('OpenAI API 키가 설정되지 않았습니다. .env.local 파일에 VITE_OPENAI_API_KEY를 추가하세요.')
  }

  // 영역별로 문항 분류 (사전/사후 설문 모두 처리)
  const cognitiveQuestions = questions.filter((q) => q.id.match(/^A1-/))
  const attitudeQuestions = questions.filter((q) => q.id.match(/^A2-/))
  const behaviorQuestions = questions.filter((q) => q.id.match(/^A3-/))
  const growthQuestions = questions.filter((q) => q.id.match(/^B/)) // 사후 설문 B영역 (증진 자기평가)
  const reflectionQuestions = questions.filter((q) => q.id.match(/^C/)) // 사후 설문 C영역 (성찰형 주관식)
  // D-1, F-1은 제외

  // Likert 척도 응답을 텍스트로 변환하는 함수
  const getAnswerLabel = (answer, type) => {
    if (type === 'likert-growth') {
      const growthMap = {
        '1': '전혀 증가하지 않았다',
        '2': '증가하지 않았다',
        '3': '보통이다',
        '4': '증가했다',
        '5': '매우 증가했다',
      }
      return growthMap[answer] || answer
    }
    const likertMap = {
      '1': '전혀 그렇지 않다',
      '2': '그렇지 않다',
      '3': '보통이다',
      '4': '그렇다',
      '5': '매우 그렇다',
    }
    return likertMap[answer] || answer
  }

  // 영역별 응답 텍스트 생성
  const formatAnswersByCategory = (categoryQuestions, categoryName) => {
    const answerText = categoryQuestions
      .map((q) => {
        const answer = answers[q.id]
        if (!answer) return null
        const answerLabel = getAnswerLabel(answer, q.type)
        return `${q.id}. ${q.text}\n응답: ${answerLabel}`
      })
      .filter(Boolean)
      .join('\n\n')
    
    return answerText ? `[${categoryName}]\n${answerText}` : null
  }

  // 주관식 답변 텍스트 생성 (C영역)
  const formatReflectionAnswers = (reflectionQuestions, categoryName) => {
    const answerText = reflectionQuestions
      .map((q) => {
        const answer = answers[q.id]
        if (!answer) return null
        return `${q.id}. ${q.text}\n응답: ${answer}`
      })
      .filter(Boolean)
      .join('\n\n')
    
    return answerText ? `[${categoryName}]\n${answerText}` : null
  }

  const cognitiveAnswers = formatAnswersByCategory(cognitiveQuestions, '인지/이해')
  const attitudeAnswers = formatAnswersByCategory(attitudeQuestions, '태도')
  const behaviorAnswers = formatAnswersByCategory(behaviorQuestions, '행동 의도/준비도')
  const growthAnswers = formatAnswersByCategory(growthQuestions, '증진 자기평가')
  const reflectionAnswers = formatReflectionAnswers(reflectionQuestions, '성찰형 주관식')

  // 사전/사후 설문에 따라 다른 영역 포함
  const answerText = phase === 'pre'
    ? [cognitiveAnswers, attitudeAnswers, behaviorAnswers].filter(Boolean).join('\n\n---\n\n')
    : [cognitiveAnswers, attitudeAnswers, behaviorAnswers, growthAnswers, reflectionAnswers]
        .filter(Boolean)
        .join('\n\n---\n\n')

  // 학생 이름에 따른 호칭 설정
  const studentAddress = studentName ? `${studentName} 학생` : '학생님'

  const systemPrompt = phase === 'pre'
    ? `당신은 고령친화 미래환경 조성 교육 프로그램의 친근하고 격려하는 강사입니다. 
한 명의 학생이 수업 전에 작성한 사전 설문 응답을 분석하여 개인에게 맞춘 따뜻하고 동기부여가 되는 피드백을 제공하는 것이 목표입니다.

피드백 작성 지침 (톤 & 스타일):
1. 피드백은 반드시 "${studentAddress}"로 시작하세요. 학생 이름은 전체 피드백에서 자연스럽게 1~2회만 언급하세요.
2. 톤: '공손하지만 딱딱하지 않고, 신나지만 가볍지 않은' 대학교 교육에 어울리는 긍정 피드백 톤
3. 격려와 공감을 중심으로 작성하되, 딱딱한 표현 대신 말랑말랑하고 친근한 표현 사용
4. 한국어로 작성하며, 마크다운 형식(##, ### 등)을 사용하지 말고 자연스러운 문단으로 작성
5. 피드백을 자연스럽게 세 가지 영역으로 나눠서 작성하되, 각 영역 사이는 문단으로 자연스럽게 전환:
   - 먼저 인지/이해 영역에 대한 피드백
   - 그 다음 태도 영역에 대한 피드백
   - 마지막으로 행동 의도/준비도 영역에 대한 피드백
6. 각 영역의 응답을 분석할 때:
   - 긍정적으로 응답한 문항(4점 이상): "무엇을 잘했는지" 구체적으로 명확히 칭찬 (예: "오! 이 부분 정말 멋진 시각이에요 😄")
   - 부정적으로 응답한 문항(3점 이하): 비판하지 말고, 격려하며 수업 참여를 통해 변화와 발전이 있을 것이라는 기대감을 응원하는 방식으로 전달
7. 이모지 사용: 핵심 지점마다 적절하게 사용 (과하지 않게) - 😊✨👍💡🎯📌 등
8. 앞으로의 기대도 응원하는 방식으로 제시 (예: "이런 변화는 앞으로 디자인할 때 큰 힘이 될 거예요 💡", "조금씩 실천하는 모습, 진짜 기대돼요!✨")
9. D-1 문항에 대한 피드백은 포함하지 마세요
10. 반드시 "${studentAddress}" 또는 "당신" 등 개인을 지칭하는 단수형 표현 사용 (복수형 "여러분", "학생들" 등 사용 금지)
11. 문장 길이는 적절하되, 말랑말랑한 표현으로 작성 (각 영역당 2-3문장 정도)
12. 문항 번호(예: A1-1, A2-5 등)를 직접 언급하지 마세요. 문항의 내용을 자연스럽게 설명하되 번호는 사용하지 않습니다.
13. 교수님 앞에서 읽어도 어색하지 않은 수준의 캐주얼함 유지`
    : `당신은 고령친화 미래환경 조성 교육 프로그램의 친근하고 격려하는 강사입니다. 
한 명의 학생이 수업을 마친 후 작성한 사후 설문 응답을 분석하여 개인에게 맞춘 따뜻하고 동기부여가 되는 피드백을 제공하는 것이 목표입니다.

피드백 작성 지침 (톤 & 스타일):
1. 피드백은 반드시 "${studentAddress}"로 시작하세요. 학생 이름은 전체 피드백에서 자연스럽게 1~2회만 언급하세요.
2. 톤: '공손하지만 딱딱하지 않고, 신나지만 가볍지 않은' 대학교 교육에 어울리는 긍정 피드백 톤
3. 격려와 공감을 중심으로 작성하되, 딱딱한 표현 대신 말랑말랑하고 친근한 표현 사용
4. 한국어로 작성하며, 마크다운 형식(##, ### 등)을 사용하지 말고 자연스러운 문단으로 작성
5. 피드백은 반드시 B영역(증진 자기평가)과 C영역(성찰형 주관식)의 답변에 근거하여 작성해야 합니다.
6. B영역에서 학생이 스스로 증진되었다고 평가한 내용을 구체적으로 언급하고 칭찬하세요. "무엇을 잘했는지" 명확히 (예: "오! 이 부분 정말 멋진 시각이에요 😄")
7. C영역의 주관식 답변을 인용하거나 요약하면서, 학생의 성찰과 학습 내용을 인정하고 격려하세요.
8. 수업을 마친 후 작성한 사후 설문임을 고려하여, 학습 과정에서의 변화와 성장을 강조하세요. 앞으로의 기대도 응원하는 방식으로 제시 (예: "이런 변화는 앞으로 디자인할 때 큰 힘이 될 거예요 💡")
9. 이모지 사용: 핵심 지점마다 적절하게 사용 (과하지 않게) - 😊✨👍💡🎯📌 등
10. D-1 문항에 대한 피드백은 포함하지 마세요
11. 반드시 "${studentAddress}" 또는 "당신" 등 개인을 지칭하는 단수형 표현 사용 (복수형 "여러분", "학생들" 등 사용 금지)
12. 문장 길이는 적절하되, 말랑말랑한 표현으로 작성 (3-5문단 정도)
13. 문항 번호(예: B1, B2, C1 등)를 직접 언급하지 마세요. 문항의 내용을 자연스럽게 설명하되 번호는 사용하지 않습니다.
14. 교수님 앞에서 읽어도 어색하지 않은 수준의 캐주얼함 유지`

  const userPrompt = phase === 'pre'
    ? `다음은 한 명의 학생이 수업 전에 작성한 사전 설문 응답입니다. 응답은 세 가지 영역으로 구분되어 있습니다:

${answerText}

위 응답을 바탕으로 이 학생(${studentAddress})에게 개인적으로 맞춘 따뜻하고 동기부여가 되는 피드백을 제공해주세요. 

핵심 요구사항:
- 피드백은 반드시 "${studentAddress}"로 시작하세요. 학생 이름은 전체에서 자연스럽게 1~2회만 언급하세요.
- '공손하지만 딱딱하지 않고, 신나지만 가볍지 않은' 대학교 교육에 어울리는 긍정 피드백 톤으로 작성
- 격려와 공감 중심, 말랑말랑하고 친근한 표현 사용
- 자연스러운 문단으로 세 가지 영역(인지/이해, 태도, 행동 의도/준비도)에 대한 피드백을 순서대로 작성
- 긍정적으로 응답한 부분(4점 이상): "무엇을 잘했는지" 구체적으로 명확히 칭찬 (예: "오! 이 부분 정말 멋진 시각이에요 😄")
- 부정적으로 응답한 부분(3점 이하): 비판하지 말고, 격려하며 수업 참여를 통해 변화와 발전이 있을 것이라는 기대감을 응원하는 방식으로 전달
- 이모지를 핵심 지점마다 적절하게 사용 (과하지 않게) - 😊✨👍💡🎯📌 등
- 앞으로의 기대도 응원하는 방식으로 제시 (예: "이런 변화는 앞으로 디자인할 때 큰 힘이 될 거예요 💡", "조금씩 실천하는 모습, 진짜 기대돼요!✨")
- 이 학생이 이번 차시에서 '인구 다양성'에 대해 학습할 예정이므로, 현재 생각과 태도를 인정하면서도 수업에 적극적으로 참여하도록 독려
- 문항 번호(예: A1-1, A2-5, A3-9 등)를 직접 언급하지 마세요. 문항의 내용을 자연스럽게 설명하되 번호는 사용하지 않습니다.
- 교수님 앞에서 읽어도 어색하지 않은 수준의 캐주얼함 유지

마크다운 형식이나 제목 표시 없이 자연스러운 문단으로만 작성해주세요.`
    : `다음은 한 명의 학생이 수업을 마친 후 작성한 사후 설문 응답입니다. 응답은 여러 영역으로 구분되어 있습니다:

${answerText}

위 응답을 바탕으로 이 학생(${studentAddress})에게 개인적으로 맞춘 따뜻하고 동기부여가 되는 피드백을 제공해주세요. 

핵심 요구사항:
- 피드백은 반드시 "${studentAddress}"로 시작하세요. 학생 이름은 전체에서 자연스럽게 1~2회만 언급하세요.
- '공손하지만 딱딱하지 않고, 신나지만 가볍지 않은' 대학교 교육에 어울리는 긍정 피드백 톤으로 작성
- 격려와 공감 중심, 말랑말랑하고 친근한 표현 사용
- 자연스러운 문단으로 작성
- 피드백은 반드시 B영역(증진 자기평가)과 C영역(성찰형 주관식)의 답변에 근거하여 작성
- B영역에서 학생이 스스로 증진되었다고 평가한 내용을 구체적으로 언급하고 칭찬. "무엇을 잘했는지" 명확히 (예: "오! 이 부분 정말 멋진 시각이에요 😄")
- C영역의 주관식 답변을 인용하거나 요약하면서, 학생의 성찰과 학습 내용을 인정하고 격려
- 수업을 마친 후 작성한 사후 설문임을 고려하여, 학습 과정에서의 변화와 성장을 강조. 앞으로의 기대도 응원하는 방식으로 제시 (예: "이런 변화는 앞으로 디자인할 때 큰 힘이 될 거예요 💡")
- 이모지를 핵심 지점마다 적절하게 사용 (과하지 않게) - 😊✨👍💡🎯📌 등
- 문항 번호(예: B1, B2, C1 등)를 직접 언급하지 마세요. 문항의 내용을 자연스럽게 설명하되 번호는 사용하지 않습니다.
- 교수님 앞에서 읽어도 어색하지 않은 수준의 캐주얼함 유지

마크다운 형식이나 제목 표시 없이 자연스러운 문단으로만 작성해주세요.`

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini', // 빠른 응답을 위한 모델
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.6, // 일관성 있는 응답을 위해 약간 낮춤
        max_tokens: 1200, // 간결한 피드백을 위해 토큰 수 조정
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      throw new Error(
        errorData.error?.message || `OpenAI API 오류: ${response.status} ${response.statusText}`
      )
    }

    const data = await response.json()
    const feedback = data.choices[0]?.message?.content

    if (!feedback) {
      throw new Error('GPT 피드백을 생성할 수 없습니다.')
    }

    return feedback.trim()
  } catch (error) {
    console.error('GPT 피드백 생성 오류:', error)
    throw error
  }
}

