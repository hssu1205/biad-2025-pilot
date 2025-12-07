/**
 * 대시보드용 GPT 분석 서비스
 */

import { generateFeedback } from './gptService'

const OPENAI_API_KEY = import.meta.env.VITE_OPENAI_API_KEY
const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'

/**
 * 사전 설문만 있을 때 간단한 인사이트 생성
 * @param {Object} stats - 통계 데이터
 * @returns {Promise<string>} 인사이트 텍스트
 */
export const generatePreInsights = async (stats) => {
  if (!OPENAI_API_KEY) {
    return 'OpenAI API 키가 설정되지 않아 인사이트를 생성할 수 없습니다.'
  }

  const prompt = `다음은 학생들의 사전 설문 응답 통계입니다:

- 인지/이해 영역 평균: ${stats.cognitiveAvg.toFixed(2)}점
- 태도 영역 평균: ${stats.attitudeAvg.toFixed(2)}점
- 행동 의도/준비도 영역 평균: ${stats.behaviorAvg.toFixed(2)}점
- 평균 점수가 낮은 문항:
${stats.lowestQuestions.map((q, i) => `${i + 1}. ${q.text} (평균: ${q.average.toFixed(2)}점)`).join('\n')}
- 총 응답 수: ${stats.totalResponses}명

위 데이터를 바탕으로 학생들의 출발선 진단 인사이트를 간결하게 작성해주세요. (3-4문단, 한국어)`

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: '당신은 교육 프로그램 분석 전문가입니다. 설문 데이터를 분석하여 간결하고 실용적인 인사이트를 제공합니다.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.6,
        max_tokens: 500,
      }),
    })

    if (!response.ok) {
      throw new Error('GPT API 오류')
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || '인사이트를 생성할 수 없습니다.'
  } catch (error) {
    console.error('인사이트 생성 오류:', error)
    return '인사이트 생성에 실패했습니다.'
  }
}

/**
 * 사후 설문까지 있을 때 효과성 분석 보고서 생성
 * @param {Object} comparison - 사전/사후 비교 데이터
 * @param {Object} growth - 증진도 데이터
 * @param {Array} individualChanges - 개별 학생 변화 데이터
 * @returns {Promise<string>} 분석 보고서
 */
export const generateEffectivenessReport = async (comparison, growth, individualChanges) => {
  if (!OPENAI_API_KEY) {
    return 'OpenAI API 키가 설정되지 않아 보고서를 생성할 수 없습니다.'
  }

  const comparisonText = comparison
    .map(
      (item) =>
        `${item.category}: 사전 ${item.preAverage.toFixed(2)}점 → 사후 ${item.postAverage.toFixed(2)}점 (변화: ${item.change >= 0 ? '+' : ''}${item.change.toFixed(2)}점)`
    )
    .join('\n')

  const growthText = `증진도 평균: ${growth.overall.toFixed(2)}점`

  const individualText = individualChanges
    .slice(0, 5)
    .map((item) => `${item.name}: 전체 변화 ${item.totalChange >= 0 ? '+' : ''}${item.totalChange.toFixed(2)}점`)
    .join('\n')

  const prompt = `다음은 교육 프로그램 효과성 분석 데이터입니다:

[사전/사후 비교]
${comparisonText}

[증진도 분석]
${growthText}

[개별 학생 변화 (상위 5명)]
${individualText}

위 데이터를 바탕으로 다음 내용을 포함한 효과성 분석 보고서를 작성해주세요:
1. 가장 향상된 영역과 그 이유
2. 향상이 미흡한 영역과 개선 방안
3. 다음 차시 교수전략 제안

간결하고 실용적으로 작성해주세요. (5-7문단, 한국어)`

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: '당신은 교육 프로그램 평가 전문가입니다. 설문 데이터를 분석하여 효과성 보고서를 작성합니다.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.6,
        max_tokens: 1000,
      }),
    })

    if (!response.ok) {
      throw new Error('GPT API 오류')
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || '보고서를 생성할 수 없습니다.'
  } catch (error) {
    console.error('보고서 생성 오류:', error)
    return '보고서 생성에 실패했습니다.'
  }
}

/**
 * 사전 설문 전체 진단 피드백 생성
 * @param {Object} stats - 통계 데이터
 * @returns {Promise<string>} 진단 피드백
 */
export const generatePreOverallInsights = async (stats) => {
  if (!OPENAI_API_KEY) {
    return 'OpenAI API 키가 설정되지 않아 인사이트를 생성할 수 없습니다.'
  }

  const prompt = `다음은 학생들의 사전 설문 응답 통계입니다:

[영역별 평균 점수]
- 인지/이해 영역: ${stats.cognitiveAvg.toFixed(2)}점
- 태도 영역: ${stats.attitudeAvg.toFixed(2)}점
- 행동 의도/준비도 영역: ${stats.behaviorAvg.toFixed(2)}점
- 총 응답 수: ${stats.totalResponses}명

위 데이터를 바탕으로 학생 전반에 대한 진단 피드백을 작성해주세요. 다음 내용을 포함해주세요:
1. 각 영역별 현재 수준 평가
2. 전체적으로 보이는 학생들의 강점과 개선이 필요한 부분
3. 수업 전 출발선 진단에 대한 종합 평가

중요: D문항(이미지 기반 문항)에 대한 분석이나 언급은 포함하지 마세요. D문항은 피드백에서 완전히 제외해야 합니다.

간결하고 실용적으로 작성해주세요. (5-7문단, 한국어)`

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: '당신은 교육 프로그램 분석 전문가입니다. 설문 데이터를 분석하여 간결하고 실용적인 진단 피드백을 제공합니다.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.6,
        max_tokens: 1000,
      }),
    })

    if (!response.ok) {
      throw new Error('GPT API 오류')
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || '인사이트를 생성할 수 없습니다.'
  } catch (error) {
    console.error('인사이트 생성 오류:', error)
    return '인사이트 생성에 실패했습니다.'
  }
}

/**
 * 사후 설문 전체 효과성 분석 보고서 생성
 * @param {Object} comparison - 사전/사후 비교 데이터
 * @param {Object} growth - 증진도 데이터
 * @param {Array} individualChanges - 개별 학생 변화 데이터
 * @returns {Promise<string>} 분석 보고서
 */
export const generatePostOverallInsights = async (comparison, growth, individualChanges) => {
  if (!OPENAI_API_KEY) {
    return 'OpenAI API 키가 설정되지 않아 보고서를 생성할 수 없습니다.'
  }

  const comparisonText = comparison
    .map(
      (item) =>
        `${item.category}: 사전 ${item.preAverage.toFixed(2)}점 → 사후 ${item.postAverage.toFixed(2)}점 (변화: ${item.change >= 0 ? '+' : ''}${item.change.toFixed(2)}점)`
    )
    .join('\n')

  const growthText = `증진도 평균: ${growth.overall.toFixed(2)}점`

  const prompt = `다음은 교육 프로그램 효과성 분석 데이터입니다:

[사전/사후 비교]
${comparisonText}

[증진도 분석]
${growthText}

위 데이터를 바탕으로 다음 내용을 포함한 효과성 분석 보고서를 작성해주세요:
1. 가장 향상된 영역과 그 이유
2. 향상이 미흡한 영역과 개선 방안
3. 전체 학생들에게 제공할 수 있는 피드백 (어떤 점을 칭찬하고, 어떤 점을 더 노력해야 하는지)

다음 차시 교수전략 제안은 포함하지 마세요.

간결하고 실용적으로 작성해주세요. (5-7문단, 한국어)`

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: '당신은 교육 프로그램 평가 전문가입니다. 설문 데이터를 분석하여 효과성 보고서를 작성합니다.',
          },
          { role: 'user', content: prompt },
        ],
        temperature: 0.6,
        max_tokens: 1000,
      }),
    })

    if (!response.ok) {
      throw new Error('GPT API 오류')
    }

    const data = await response.json()
    return data.choices[0]?.message?.content || '보고서를 생성할 수 없습니다.'
  } catch (error) {
    console.error('보고서 생성 오류:', error)
    return '보고서 생성에 실패했습니다.'
  }
}

