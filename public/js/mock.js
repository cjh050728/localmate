// ─────────────────────────────────────────────
// 테스트 모드용 예시 답변
// API 키가 없을 때만 사용돼요. 실제 AI가 만든 답변이 아니므로
// 화면에 항상 "테스트 모드" 표시가 함께 나와요.
// ─────────────────────────────────────────────

const P = (text, pron, ko, tone, when, replies = []) => ({ text, pron, ko, tone, when, replies });
const R = (text, ko) => ({ text, ko });

const SCENARIOS = [
  {
    keys: ['세탁', '빨래', '세탁기', '건조기', 'laundry', '코인'],
    answer: {
      title: '미국 코인 세탁방(Laundromat) 이용하기',
      category: 'laundry',
      understanding:
        '미국 세탁방은 세탁기(washer)와 건조기(dryer)가 따로 있고, 동전(주로 25센트 쿼터)·카드·전용 앱 중 하나로 결제하는 경우가 많아요. 세제는 직접 챙기거나 안에 있는 자판기에서 사야 할 때가 많아요.',
      solution: '먼저 결제 방식을 확인하고, 세제를 준비한 뒤 세탁 → 건조 순서로 진행하면 돼요. 모르면 직원(attendant)에게 물어보는 게 가장 빨라요.',
      steps: [
        '기계에 붙은 안내를 보고 결제 방식을 확인해요 (동전 투입구 / 카드 리더 / QR 앱).',
        '동전이 필요하면 지폐를 쿼터로 바꿔 주는 교환기(change machine)를 찾아요.',
        '세제를 넣어요. 캡슐형(pods)은 보통 세제 칸이 아니라 드럼 안에 옷과 함께 넣어요.',
        '물 온도를 골라요. 잘 모르겠으면 대부분 Cold(찬물)가 무난해요.',
        '결제 후 Start를 눌러요. 끝나면 옷을 건조기로 옮겨요.',
        '건조기는 결제한 만큼 시간이 늘어나는 방식이 많아요. 니트·잘 줄어드는 옷은 Low로 하거나 건조기에 넣지 마세요.',
      ],
      cautions: [
        '세탁이 끝나면 바로 꺼내세요. 오래 두면 다른 사람이 옷을 꺼내 두기도 해요.',
        '건조기 사용 전 먼지 필터(lint trap)를 비워 주는 게 매너예요.',
        '요금과 결제 방식은 세탁방마다 달라요.',
      ],
      askForHelp: '직원이 있다면 카운터에 있는 사람에게, 직원이 없는 무인 세탁방이면 벽에 붙은 안내문의 연락처를 확인하세요.',
      phrases: [
        P('Could you help me figure out how to use this machine?', '쿠쥬 헬프 미 피겨 아웃 하우 투 유즈 디스 머신?', '이 기계를 어떻게 사용하는지 알려주실 수 있나요?', '정중', '직원에게 사용법을 물어볼 때',
          [R('Sure, you just put the quarters in here.', '그럼요, 여기에 쿼터를 넣으면 돼요.'), R('It takes cards. Just tap here.', '카드 돼요. 여기에 갖다 대세요.')]),
        P('Where can I get quarters?', '웨어 캔 아이 겟 쿼러즈?', '쿼터(25센트 동전)는 어디서 바꿀 수 있나요?', '일상', '동전이 없을 때',
          [R("The change machine is over there.", '동전 교환기는 저쪽에 있어요.'), R('Sorry, we only take the app.', '죄송해요, 여기는 앱 결제만 돼요.')]),
        P('Do you sell detergent here?', '두 유 셀 디터전트 히어?', '여기서 세제 파나요?', '일상', '세제를 안 챙겨 왔을 때',
          [R('Yes, there’s a vending machine by the door.', '네, 문 옆에 자판기가 있어요.')]),
        P('Excuse me, is this dryer free?', '익스큐즈 미, 이즈 디스 드라이어 프리?', '실례지만, 이 건조기 비어 있나요?', '정중', '기계를 써도 되는지 확인할 때',
          [R("Yeah, go ahead.", '네, 쓰세요.'), R("No, someone's using it.", '아니요, 누가 쓰고 있어요.')]),
      ],
      needsLocalCheck: true,
      localCheckNote: '요금·결제 방식·운영 시간은 세탁방마다 달라요.',
    },
  },
  {
    keys: ['주문', '식당', '음식', '메뉴', '웨이터', '레스토랑'],
    answer: {
      title: '식당에서 주문이 잘못 나왔을 때',
      category: 'food',
      understanding: '주문한 것과 다른 음식이 나왔거나, 내가 메뉴를 잘못 골랐을 수 있어요. 미국 식당에서는 담당 서버(server)에게 바로 정중하게 말하면 대부분 바꿔 주거나 방법을 알려줘요.',
      solution: '음식에 손대기 전에 담당 서버를 불러 상황을 짧게 설명하세요. 내가 잘못 주문한 경우에는 바꿔 달라고 정중하게 부탁할 수 있지만 추가 요금이 생길 수 있어요.',
      steps: [
        '음식을 먹기 전에 담당 서버와 눈을 맞추거나 손을 살짝 들어 불러요.',
        '무엇을 주문했고 무엇이 나왔는지 짧게 말해요.',
        '바꿔 줄 수 있는지, 시간이 얼마나 걸리는지 물어봐요.',
        '계산서(check)를 받을 때 잘못된 메뉴가 청구되지 않았는지 확인해요.',
      ],
      cautions: [
        '이미 먹기 시작했다면 교체가 어려울 수 있어요.',
        '미국 식당은 보통 팁 문화가 있어요. 서비스에 문제가 있었다면 화내기보다 매니저에게 이야기하는 게 좋아요.',
      ],
      askForHelp: '담당 서버가 안 보이면 다른 직원에게 "Could you get my server?"라고 하거나 매니저를 찾으면 돼요.',
      phrases: [
        P("Excuse me, I think there's been a mix-up with my order.", '익스큐즈 미, 아이 띵크 데어즈 빈 어 믹스업 위드 마이 오더.', '실례지만, 제 주문이 잘못된 것 같아요.', '정중', '주문과 다른 음식이 나왔을 때',
          [R("Oh, I'm so sorry! What did you order?", '아, 정말 죄송해요! 뭘 주문하셨어요?'), R("Let me check with the kitchen.", '주방에 확인해 볼게요.')]),
        P('I ordered the chicken salad, not the pasta.', '아이 오더드 더 치킨 샐러드, 낫 더 파스타.', '저는 파스타가 아니라 치킨 샐러드를 시켰어요.', '일상', '무엇을 주문했는지 말할 때',
          [R("I'll get that fixed right away.", '바로 바꿔 드릴게요.')]),
        P('Would it be possible to change my order?', '우드 잇 비 파서블 투 체인지 마이 오더?', '주문을 바꿀 수 있을까요?', '정중', '내가 잘못 시켰을 때',
          [R("Sure, but it'll take about 10 minutes.", '네, 그런데 10분 정도 걸려요.'), R('There might be an extra charge.', '추가 요금이 있을 수 있어요.')]),
        P("No worries, it's fine.", '노 워리즈, 잇츠 파인.', '괜찮아요, 신경 쓰지 마세요.', '일상', '그냥 먹기로 했을 때'),
      ],
      needsLocalCheck: false,
      localCheckNote: '',
    },
  },
  {
    keys: ['버스', '지하철', '기차', '잘못 탔', '정류장', '교통', '우버'],
    answer: {
      title: '버스를 잘못 탔을 때',
      category: 'transport',
      understanding: '목적지와 다른 방향이나 다른 노선의 버스를 탄 상황이에요. 당황하지 않아도 돼요. 다음 정류장에서 내려 다시 타면 대부분 해결돼요.',
      solution: '지도 앱으로 현재 위치를 확인하고, 다음 정류장에서 내려 올바른 버스로 갈아타세요. 기사님에게 물어보는 것도 좋아요.',
      steps: [
        '구글 지도 등 지도 앱으로 지금 어디에 있는지 확인해요.',
        '하차 벨(줄을 당기거나 버튼을 누르는 방식)을 눌러 다음 정류장에서 내려요.',
        '반대 방향 정류장이나 올바른 노선의 정류장을 찾아요.',
        '환승이 무료인지, 시간 제한이 있는지는 도시마다 다르니 교통카드/앱 안내를 확인해요.',
      ],
      cautions: [
        '밤 늦은 시간에는 인적이 드문 정류장에서 오래 기다리지 말고 차량 공유 앱(Uber·Lyft 등)도 고려하세요.',
        '환승 규정과 요금은 도시·교통기관마다 달라요.',
      ],
      askForHelp: '탈 때나 정차 중에 기사님에게 짧게 물어보세요. 운전 중에는 길게 말 거는 걸 피하는 게 좋아요.',
      phrases: [
        P('Does this bus go to downtown?', '더즈 디스 버스 고 투 다운타운?', '이 버스 시내로 가나요?', '일상', '타기 전에 확인할 때',
          [R('No, you need the 38.', '아니요, 38번을 타야 해요.'), R('Yep, hop on.', '네, 타세요.')]),
        P("I think I'm on the wrong bus. Where should I get off?", '아이 띵크 아임 온 더 렁 버스. 웨어 슈다이 겟 오프?', '버스를 잘못 탄 것 같아요. 어디서 내려야 할까요?', '정중', '잘못 탄 걸 알았을 때',
          [R('Get off at the next stop and cross the street.', '다음 정류장에서 내려서 길 건너편에서 타세요.')]),
        P('Can I get a transfer?', '캔 아이 겟 어 트랜스퍼?', '환승할 수 있나요?', '일상', '갈아탈 때 요금을 물어볼 때',
          [R("It's free within 90 minutes with your card.", '카드로 90분 안에는 무료예요.')]),
      ],
      needsLocalCheck: true,
      localCheckNote: '노선·환승 규정·요금은 도시마다 달라요. 해당 지역 교통기관 안내를 확인하세요.',
    },
  },
  {
    keys: ['마트', '물건', '찾', '상품', '라벨', '쇼핑', '식품'],
    answer: {
      title: '마트에서 원하는 물건을 못 찾을 때',
      category: 'shopping',
      understanding: '미국 마트는 매장이 넓고, 상품이 통로(aisle) 번호별로 분류되어 있어요. 통로 위쪽 표지판에 그 통로에 있는 품목이 적혀 있어요.',
      solution: '통로 표지판을 먼저 확인하고, 그래도 없으면 직원에게 물건 이름이나 사진을 보여주며 물어보세요.',
      steps: [
        '통로 위 표지판(aisle sign)에서 찾는 품목 카테고리를 확인해요.',
        '한국과 이름이 다를 수 있어요. 예) 부침가루·고추장 → 보통 "International" 또는 "Asian" 코너',
        '매장 앱이 있으면 상품 위치(aisle 번호)를 검색할 수 있는 경우가 있어요.',
        '못 찾으면 직원에게 물어보세요. 사진을 보여주면 더 빨라요.',
      ],
      cautions: ['재고가 없을 수 있어요. 다른 지점 재고를 물어볼 수도 있어요.', '술을 살 때는 신분증(여권 등) 확인을 해요. 미국은 21세 이상만 구매 가능해요.'],
      askForHelp: '파란색·빨간색 등 유니폼이나 명찰을 단 사람이 직원이에요. 계산대 근처 고객센터(Customer Service)도 도움을 줘요.',
      phrases: [
        P('Excuse me, where can I find rice?', '익스큐즈 미, 웨어 캔 아이 파인드 라이스?', '실례지만, 쌀은 어디에 있나요?', '정중', '물건 위치를 물어볼 때',
          [R("It's in aisle 7.", '7번 통로에 있어요.'), R('Follow me, I’ll show you.', '따라오세요, 알려 드릴게요.')]),
        P('Do you carry this?', '두 유 캐리 디스?', '이 상품 여기서 파나요?', '일상', '사진을 보여주면서',
          [R("Sorry, we don't carry that.", '죄송해요, 그건 안 팔아요.')]),
        P('Is this out of stock?', '이즈 디스 아웃 오브 스탁?', '이거 품절인가요?', '일상', '진열대가 비어 있을 때',
          [R('We should get more on Thursday.', '목요일에 더 들어올 거예요.')]),
      ],
      needsLocalCheck: false,
      localCheckNote: '',
    },
  },
  {
    keys: ['결제', '추가 금액', '청구', '카드', '팁', '세금', '돈', '영수증'],
    answer: {
      title: '결제할 때 생각보다 돈이 더 나왔을 때',
      category: 'money',
      understanding: '미국은 가격표에 판매세(sales tax)가 포함되지 않는 경우가 많고, 식당은 팁이나 서비스 요금(service charge)이 붙을 수 있어요. 해외 카드 결제 수수료나 호텔 보증금(hold)이 원인일 수도 있어요.',
      solution: '영수증에서 어떤 항목이 추가됐는지 먼저 확인하고, 모르는 항목은 직원에게 설명을 요청하세요. 잘못 청구된 거라면 그 자리에서 정정을 요청하는 게 가장 쉬워요.',
      steps: [
        '영수증(receipt)을 받아 항목을 확인해요: Tax, Tip, Service charge, Fee 등.',
        '이해가 안 되는 항목은 직원에게 무엇인지 물어봐요.',
        '두 번 결제된 것 같으면 카드사 앱에서 승인 내역을 확인해요.',
        '카드 단말기에서 원화(KRW)와 달러(USD) 중 고르라고 하면 보통 현지 통화(USD)를 고르는 게 수수료 면에서 유리해요.',
      ],
      cautions: ['영수증은 문제가 해결될 때까지 보관하세요.', '서명하거나 확인 버튼을 누르기 전에 금액을 꼭 확인하세요.', '세율과 요금 규정은 지역·가게마다 달라요.'],
      askForHelp: '계산한 직원에게 먼저 묻고, 해결이 안 되면 매니저(manager)를 요청하세요.',
      phrases: [
        P('Excuse me, could you explain this charge?', '익스큐즈 미, 쿠쥬 익스플레인 디스 차지?', '실례지만, 이 금액이 뭔지 설명해 주실 수 있나요?', '정중', '모르는 항목이 있을 때',
          [R("That's the sales tax.", '그건 판매세예요.'), R("That's a service charge for groups.", '단체 손님 서비스 요금이에요.')]),
        P('I think I was charged twice.', '아이 띵크 아이 워즈 차지드 트와이스.', '두 번 결제된 것 같아요.', '일상', '이중 결제가 의심될 때',
          [R('Let me take a look.', '확인해 볼게요.')]),
        P('Could I get a receipt, please?', '쿠다이 겟 어 리씨트, 플리즈?', '영수증 받을 수 있을까요?', '정중', '영수증이 필요할 때',
          [R('Printed or emailed?', '종이로 드릴까요, 이메일로 드릴까요?')]),
      ],
      needsLocalCheck: true,
      localCheckNote: '판매세율·팁 관례·수수료는 지역과 가게마다 달라요.',
    },
  },
];

const GENERIC = {
  title: '상황을 정리하고 도움 요청하기',
  category: 'emergency',
  understanding: '테스트 모드에서는 질문 내용을 실제로 분석하지 못해요. 대신 처음 겪는 상황에서 공통으로 쓸 수 있는 방법을 보여 드릴게요.',
  solution: '무엇이 문제인지 한 문장으로 정리하고, 가까운 직원에게 짧은 영어로 도움을 요청해 보세요.',
  steps: ['지금 무엇이 문제인지 한 문장으로 정리해요.', '주변에 직원·안내 데스크가 있는지 찾아요.', '아래 표현으로 도움을 요청해요.', '말이 빠르면 천천히 말해 달라고 하거나 적어 달라고 부탁해요.'],
  cautions: ['다치거나 위험한 상황이면 바로 긴급번호(미국 911)에 전화하세요.'],
  askForHelp: '"I\'m new here"라고 먼저 말하면 대부분 더 천천히, 친절하게 설명해 줘요.',
  phrases: [
    P('Excuse me, could you help me?', '익스큐즈 미, 쿠쥬 헬프 미?', '실례지만, 좀 도와주실 수 있나요?', '정중', '도움이 필요할 때', [R('Sure, what do you need?', '그럼요, 뭐가 필요하세요?')]),
    P("I'm new here, so I'm not sure how this works.", '아임 뉴 히어, 쏘 아임 낫 슈어 하우 디스 웍스.', '제가 여기 처음이라 어떻게 하는지 잘 모르겠어요.', '일상', '상황을 설명할 때', [R('No problem, let me show you.', '괜찮아요, 알려 드릴게요.')]),
    P('Could you say that again more slowly?', '쿠쥬 세이 댓 어게인 모어 슬로울리?', '다시 한 번 천천히 말씀해 주실 수 있나요?', '정중', '못 알아들었을 때'),
    P('Could you write it down for me?', '쿠쥬 라잇 잇 다운 포 미?', '적어 주실 수 있나요?', '정중', '말로 이해하기 어려울 때'),
  ],
  needsLocalCheck: false,
  localCheckNote: '',
};

function clone(o) { return JSON.parse(JSON.stringify(o)); }

export function mockAsk({ text = '', image = null } = {}) {
  const q = String(text).toLowerCase();
  const found = SCENARIOS.find((s) => s.keys.some((k) => q.includes(k)));
  const a = clone(found ? found.answer : image ? SCENARIOS[0].answer : GENERIC);
  a.imageAnalysis = image
    ? '테스트 모드에서는 사진을 실제로 분석하지 않아요. 실제 AI 모드에서는 이 자리에 사진 속 글자·기계·상황에 대한 설명이 나와요.'
    : '';
  a.confidence = 'medium';
  return a;
}

export function mockCorrect({ sentence = '' } = {}) {
  const raw = String(sentence).trim();
  const isKorean = /[가-힣]/.test(raw);
  if (isKorean) {
    return {
      inputType: 'korean',
      corrected: 'Could you help me with this, please?',
      pron: '쿠쥬 헬프 미 위드 디스, 플리즈?',
      ko: '이것 좀 도와주실 수 있나요?',
      explanation: '테스트 모드에서는 한국어 문장을 실제로 번역하지 않아요. 실제 AI 모드에서는 입력한 말에 딱 맞는 자연스러운 표현을 만들어 줘요.',
      changes: [],
      alternatives: [{ text: 'Can you help me out?', ko: '좀 도와줄 수 있어요?', tone: '일상' }],
    };
  }
  // 아주 단순한 규칙 기반 예시 교정 (실제 AI 교정이 아님)
  let s = raw.replace(/\bi\b/g, 'I').replace(/\s+/g, ' ');
  const changes = [];
  if (s !== raw) changes.push('소문자 i는 항상 대문자 I로 써요.');
  if (/^can you/i.test(s)) { s = s.replace(/^can you/i, 'Could you'); changes.push('Can you보다 Could you가 더 정중하게 들려요.'); }
  if (s && s[0] !== s[0].toUpperCase()) { s = s[0].toUpperCase() + s.slice(1); changes.push('문장 첫 글자는 대문자로 써요.'); }
  if (s && !/[.?!]$/.test(s)) { s += /^(could|can|would|do|does|is|are|where|what|how|when|why)\b/i.test(s) ? '?' : '.'; changes.push('문장 끝에 문장부호를 넣었어요.'); }
  return {
    inputType: 'target',
    corrected: s || 'Could you help me, please?',
    pron: '',
    ko: '',
    explanation: '테스트 모드의 간단한 규칙 교정이에요. 문법·자연스러움에 대한 진짜 피드백은 실제 AI 모드에서 받을 수 있어요.',
    changes,
    alternatives: [],
  };
}

export function mockLocalSearch() {
  return {
    available: false,
    answer: '',
    sources: [],
    message: '지역 최신 정보 검색은 실제 AI 모드에서만 작동해요. 테스트 모드에서는 확인되지 않은 정보를 보여주지 않기 위해 검색 결과를 만들지 않아요.',
  };
}
