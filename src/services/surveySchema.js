export const surveySchema = {
    pre: [
      { id: "A1-1-pre", text: "나는 ‘인구 다양성’이 무엇인지 내 말로 간단히 설명할 수 있다.", type: "likert", category: "인지" },
      { id: "A1-2-pre", text: "나는 사람들의 차이(연령, 장애, 문화, 경제 상황 등)가 생활 방식과 필요를 달라지게 할 수 있음을 알고 있다.", type: "likert", category: "인지" },
      { id: "A1-3-pre", text: "나는 같은 공간/서비스라도 사람에 따라 불편하거나 위험할 수 있다는 점을 이해한다.", type: "likert", category: "인지" },
      { id: "A1-4-pre", text: "나는 인구 다양성을 고려하는 것이 공간(주거/공공환경)에서 왜 중요한지 말할 수 있다.", type: "likert", category: "인지" },
      { id: "A2-5-pre", text: "나는 나와 다른 사람의 상황과 요구를 존중하는 것이 중요하다고 생각한다.", type: "likert", category: "태도" },
      { id: "A2-6-pre", text: "나는 사회/환경이 다양한 사람을 배제하지 않도록 바뀌어야 한다고 생각한다.", type: "likert", category: "태도" },
      { id: "A2-7-pre", text: "나는 취약한 상황의 사람을 고려하는 것이 ‘특별대우’가 아니라 공정함의 문제라고 생각한다.", type: "likert", category: "태도" },
      { id: "A2-8-pre", text: "나는 다양한 사람의 입장에서 생각해보는 것이 내게도 도움이 되는 중요한 태도라고 느낀다.", type: "likert", category: "태도" },
      { id: "A3-9-pre", text: "나는 일상에서 공간이나 서비스를 볼 때 ‘누가 불편할 수 있을지’를 한 번 더 생각해보는 편이다.", type: "likert", category: "행동" },
      { id: "A3-10-pre", text: "나는 수업/팀 활동/토론 등 의견을 나눌 기회가 있을 때, 다양한 사람을 고려한 의견을 말해보는 편이다.", type: "likert", category: "행동" },
      { id: "A3-11-pre", text: "나는 불편하거나 위험해 보이는 환경 요소를 발견하면, 이유를 설명하거나 개선 아이디어를 내보려는 편이다.", type: "likert", category: "행동" },
      { id: "A3-12-pre", text: "나는 앞으로 무언가를 기획/디자인/제안할 때 다양한 사람의 입장을 반영하려고 노력할 것 같다.", type: "likert", category: "행동" },
  
      // D 문항 (이미지 기반)
      { id: "D-1-pre", text: "계단 환경을 이용할 수 없는 사람의 번호를 모두 적어주세요(쉼표로 구분하여 입력하세요. 예: 1,2,3).", type: "image-text", category: "이미지관찰" }
    ],
  
    post: [
      { id: "A1-1-post", text: "나는 ‘인구 다양성’이 무엇인지 내 말로 간단히 설명할 수 있다.", type: "likert", category: "인지" },
      { id: "A1-2-post", text: "나는 사람들의 차이(연령, 장애, 문화, 경제 상황 등)가 생활 방식과 필요를 달라지게 할 수 있음을 알고 있다.", type: "likert", category: "인지" },
      { id: "A1-3-post", text: "나는 같은 공간/서비스라도 사람에 따라 불편하거나 위험할 수 있다는 점을 이해한다.", type: "likert", category: "인지" },
      { id: "A1-4-post", text: "나는 인구 다양성을 고려하는 것이 공간(주거/공공환경)에서 왜 중요한지 말할 수 있다.", type: "likert", category: "인지" },
      { id: "A2-5-post", text: "나는 나와 다른 사람의 상황과 요구를 존중하는 것이 중요하다고 생각한다.", type: "likert", category: "태도" },
      { id: "A2-6-post", text: "나는 사회/환경이 다양한 사람을 배제하지 않도록 바뀌어야 한다고 생각한다.", type: "likert", category: "태도" },
      { id: "A2-7-post", text: "나는 취약한 상황의 사람을 고려하는 것이 ‘특별대우’가 아니라 공정함의 문제라고 생각한다.", type: "likert", category: "태도" },
      { id: "A2-8-post", text: "나는 다양한 사람의 입장에서 생각해보는 것이 내게도 도움이 되는 중요한 태도라고 느낀다.", type: "likert", category: "태도" },
      { id: "A3-9-post", text: "나는 일상에서 공간이나 서비스를 볼 때 ‘누가 불편할 수 있을지’를 한 번 더 생각해보는 편이다.", type: "likert", category: "행동" },
      { id: "A3-10-post", text: "나는 수업/팀 활동/토론 등 기회가 있을 때, 다양한 사람을 고려한 의견을 말해보려는 편이다.", type: "likert", category: "행동" },
      { id: "A3-11-post", text: "나는 불편하거나 위험해 보이는 환경 요소를 발견하면, 이유를 설명하거나 개선 아이디어를 내보려는 편이다.", type: "likert", category: "행동" },
      { id: "A3-12-post", text: "나는 앞으로 무언가를 기획/디자인/제안할 때 다양한 사람의 입장을 반영하려고 노력할 것 같다.", type: "likert", category: "행동" },
  
      // 증진 자기평가
      { id: "B1", text: "인구 다양성의 의미를 설명할 수 있는 능력", type: "likert-growth", category: "증진" },
      { id: "B2", text: "사람들의 차이(연령, 장애, 문화, 경제 상황 등)가 생활 방식과 필요를 바꿀 수 있다는 이해", type: "likert-growth", category: "증진" },
      { id: "B3", text: "같은 공간/서비스라도 사람에 따라 불편하거나 위험할 수 있다는 이해", type: "likert-growth", category: "증진" },
      { id: "B4", text: "인구 다양성을 고려하는 것이 공간(주거/공공환경)에서 왜 중요한지 설명할 수 있는 능력", type: "likert-growth", category: "증진" },
      { id: "B5", text: "나와 다른 사람의 상황과 필요(요구)를 존중하는 태도", type: "likert-growth", category: "증진" },
      { id: "B6", text: "사회/환경이 다양한 사람을 배제하지 않도록 바뀌어야 한다는 문제의식", type: "likert-growth", category: "증진" },
      { id: "B7", text: "취약한 상황의 사람을 고려하는 것이 ‘특별대우’가 아니라 공정함의 문제라는 인식", type: "likert-growth", category: "증진" },
      { id: "B8", text: "다양한 사람의 입장에서 생각해보는 것이 내게도 도움이 된다는 수용 태도", type: "likert-growth", category: "증진" },
      { id: "B9", text: "공간/서비스를 볼 때 ‘누가 불편할 수 있을지’를 한 번 더 생각해보는 관찰 습관(의향)", type: "likert-growth", category: "증진" },
      { id: "B10", text: "수업/팀 활동/토론 등 기회가 있을 때, 다양한 사람을 고려한 의견을 말해보려는 태도", type: "likert-growth", category: "증진" },
      { id: "B11", text: "불편하거나 위험해 보이는 환경 요소를 발견하면, 이유를 설명하거나 개선 아이디어를 내보려는 의향", type: "likert-growth", category: "증진" },
      { id: "B12", text: "앞으로 기획/디자인/제안에서 다양한 사람의 입장을 반영하려는 의지", type: "likert-growth", category: "증진" },
  
      // 성찰형 주관식
      { id: "C1", text: "오늘 수업을 통해 새롭게 알게 된 ‘인구 다양성’의 핵심을 1문장으로 쓰고, 수업 활동 중 하나를 근거로 1문장 덧붙이세요.", type: "textarea", category: "성찰" },
      { id: "C2", text: "오늘 이후 공간/환경을 볼 때 ‘전에는 놓쳤지만 이제는 보이게 된 점’ 1가지를 쓰고(1문장), 그것이 누구에게 어떤 불편/위험이 되는지 설명하세요.", type: "textarea", category: "성찰" },
      { id: "C3", text: "관찰/배려/기획 세 가지 중 1가지 유형을 선택하여, 앞으로의 실천 의지를 2~3문장으로 쓰세요.", type: "textarea", category: "성찰" },
  
      // D 문항 (이미지 기반, 동일 이미지)
      { id: "D-1-post", text: "계단 환경을 이용할 수 없는 사람의 번호를 모두 적어주세요.", type: "image-text", category: "이미지관찰" }
    ]
  };
  