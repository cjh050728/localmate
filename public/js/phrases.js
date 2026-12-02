// ─────────────────────────────────────────────
// 홈 화면 "오늘의 추천 표현" 목록
// 날짜마다 다른 표현 2개를 골라서 보여줘요. 여기에 한 줄씩 추가하면 돼요.
// ─────────────────────────────────────────────

export const RECOMMENDED = {
  en: [
    { text: "Excuse me, could you help me?", pron: '익스큐즈 미, 쿠쥬 헬프 미?', ko: '실례지만, 좀 도와주실 수 있나요?', when: '도움이 필요할 때' },
    { text: "I'm new here, so I'm not sure how this works.", pron: '아임 뉴 히어, 쏘 아임 낫 슈어 하우 디스 웍스.', ko: '여기 처음이라 어떻게 하는지 잘 모르겠어요.', when: '상황을 설명할 때' },
    { text: 'Could you say that again more slowly?', pron: '쿠쥬 세이 댓 어게인 모어 슬로울리?', ko: '다시 한 번 천천히 말씀해 주실 수 있나요?', when: '못 알아들었을 때' },
    { text: "Can I get this to go?", pron: '캔 아이 겟 디스 투 고?', ko: '이거 포장해 갈 수 있나요?', when: '식당·카페에서 포장할 때' },
    { text: 'Do you take cards?', pron: '두 유 테익 카즈?', ko: '카드 되나요?', when: '결제 전에 확인할 때' },
    { text: 'Where is the restroom?', pron: '웨어 이즈 더 레스트룸?', ko: '화장실이 어디예요?', when: '화장실을 찾을 때' },
    { text: 'Could you write it down for me?', pron: '쿠쥬 라잇 잇 다운 포 미?', ko: '적어 주실 수 있나요?', when: '말로 이해하기 어려울 때' },
    { text: "I'm just looking, thanks.", pron: '아임 저슷 루킹, 땡스.', ko: '그냥 둘러보는 중이에요, 고마워요.', when: '가게에서 직원이 말을 걸 때' },
  ],
  ja: [
    { text: 'すみません、ちょっといいですか？', pron: '스미마셍, 춋토 이이데스카?', ko: '실례지만, 잠깐 괜찮으세요?', when: '말을 걸 때' },
    { text: 'カードは使えますか？', pron: '카-도와 츠카에마스카?', ko: '카드 쓸 수 있나요?', when: '결제 전에 확인할 때' },
    { text: 'もう一度ゆっくり言ってください。', pron: '모- 이치도 윳쿠리 잇테 쿠다사이.', ko: '한 번 더 천천히 말해 주세요.', when: '못 알아들었을 때' },
    { text: 'トイレはどこですか？', pron: '토이레와 도코데스카?', ko: '화장실은 어디예요?', when: '화장실을 찾을 때' },
  ],
};

export function todaysPhrases(lang, count = 2, date = new Date()) {
  const list = RECOMMENDED[String(lang).slice(0, 2)] || RECOMMENDED.en;
  const day = Math.floor(date.getTime() / 86400000);
  const start = (day * count) % list.length;
  return Array.from({ length: Math.min(count, list.length) }, (_, i) => list[(start + i) % list.length]);
}
