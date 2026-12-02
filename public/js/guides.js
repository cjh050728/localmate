// ─────────────────────────────────────────────
// 생활 정보 가이드 데이터 (지금은 미국만 있어요)
//
// ★ 여기 내용은 "미국 일반 기준"이에요. 요금·규정은 주·도시마다 달라서
//   화면에 항상 "지역마다 다를 수 있음 · 검토일"을 같이 보여 줘요.
//   내용을 고치면 REVIEWED_AT 날짜도 같이 바꿔 주세요.
//
// 가이드 하나의 모양
//   { id, category(config.js CATEGORIES의 id), title, summary, keywords[],
//     points[] 꼭 알아 둘 것, steps[] 순서(선택), cautions[] 주의(선택),
//     phrases[{ text, pron, ko, tone, when }], localQuery 지역 최신 정보 검색 예시 }
// ─────────────────────────────────────────────

export const REVIEWED_AT = '2026-11-25';

const P = (text, pron, ko, tone, when) => ({ text, pron, ko, tone, when });

const US = [
  // ── 교통·이동 ──
  {
    id: 'us-transit',
    category: 'transport',
    title: '버스·지하철 타기',
    summary: '교통카드 이름과 요금 내는 방법이 도시마다 달라요.',
    keywords: ['버스', '지하철', '교통카드', '요금', 'clipper', 'omny', 'metro', '대중교통'],
    points: [
      '도시마다 교통카드가 달라요. 샌프란시스코 Clipper, 뉴욕 OMNY, LA TAP, 보스턴 CharlieCard, 시애틀 ORCA, 시카고 Ventra처럼요.',
      '많은 도시가 신용카드나 휴대폰을 단말기에 대기만 하면 되는 터치 결제(contactless)도 받아요. 되는지는 단말기 표시를 확인하세요.',
      '버스에서 현금을 내면 거스름돈을 주지 않는 경우가 많아요. 정확한 금액을 준비하세요.',
      '내릴 정류장이 다가오면 줄(cord)을 당기거나 STOP 버튼을 눌러야 버스가 서요.',
    ],
    steps: [
      '구글 지도나 Apple 지도에서 "대중교통" 경로를 검색해요. 버스 번호와 방향(예: Inbound/Outbound)까지 확인해요.',
      '탈 때 앞문으로 타서 카드나 휴대폰을 단말기에 대요.',
      '내릴 정류장 전에 줄을 당기거나 버튼을 눌러요.',
    ],
    cautions: [
      '밤늦게는 배차 간격이 길어지거나 운행이 끝나는 노선이 있어요.',
      '요금·환승 규칙은 도시마다 다르고 자주 바뀌어요.',
    ],
    phrases: [
      P('Does this bus go to downtown?', '더즈 디스 버스 고 투 다운타운?', '이 버스 시내로 가나요?', '일상', '타기 전에 기사에게 확인할 때'),
      P('Could you let me know when we get to this stop?', '쿠쥬 렛 미 노우 웬 위 겟 투 디스 스탑?', '이 정류장에 도착하면 알려 주실 수 있나요?', '정중', '내릴 곳이 걱정될 때 (지도 화면을 보여 주며)'),
      P('How much is the fare?', '하우 머치 이즈 더 페어?', '요금이 얼마예요?', '일상', '요금을 모를 때'),
    ],
    localQuery: '버스·지하철 요금과 교통카드 사는 곳',
  },
  {
    id: 'us-rideshare',
    category: 'transport',
    title: '우버·리프트 안전하게 타기',
    summary: '타기 전에 번호판과 기사 이름을 꼭 확인해요.',
    keywords: ['우버', '리프트', 'uber', 'lyft', '택시', '차량 호출', '공항'],
    points: [
      '앱에 나온 번호판(license plate), 차 종류, 기사 이름이 실제와 같은지 확인한 뒤에 타요.',
      '먼저 내 이름을 말하지 말고 "누구를 태우러 오셨어요?"라고 물어보면 더 안전해요.',
      '팁은 보통 내린 뒤 앱에서 줘요. 꼭 줘야 하는 건 아니지만 많이들 줘요.',
      '공항에서는 차량 호출 전용 승차 구역(Rideshare pickup)이 따로 있어요. 공항 안내판을 따라가세요.',
    ],
    cautions: [
      '앱 밖에서 "현금으로 싸게 가자"는 차는 타지 마세요.',
      '앱의 "운행 공유(Share trip)" 기능으로 친구에게 위치를 보내 둘 수 있어요.',
    ],
    phrases: [
      P('Hi, who are you here to pick up?', '하이, 후 아 유 히어 투 픽 업?', '안녕하세요, 누구 태우러 오셨어요?', '일상', '차에 타기 전 확인할 때'),
      P("I think you're at the wrong spot. I'm by the main entrance.", '아이 띵크 유어 앳 더 롱 스팟. 아임 바이 더 메인 엔트런스.', '다른 곳에 계신 것 같아요. 저는 정문 앞에 있어요.', '정중', '기사가 다른 장소에 도착했을 때'),
    ],
    localQuery: '공항에서 우버·리프트 타는 곳',
  },

  // ── 쇼핑·마트 ──
  {
    id: 'us-checkout',
    category: 'shopping',
    title: '마트 계산과 세금',
    summary: '가격표에는 세금이 빠져 있어서 계산할 때 더 나와요.',
    keywords: ['마트', '계산', '세금', 'sales tax', '봉투', '셀프 계산대', '회원카드', '가격'],
    points: [
      '미국 가격표에는 판매세(sales tax)가 보통 빠져 있어요. 계산대에서 세금이 더해져요. 세율은 주·도시마다 다르고, 오리건처럼 판매세가 없는 주도 있어요.',
      '마트 회원카드(loyalty card)가 있어야 할인 가격이 되는 곳이 많아요. 전화번호만으로 가입되기도 해요.',
      '비닐·종이봉투를 유료로 파는 도시가 많아요. 장바구니를 챙기면 좋아요.',
      '셀프 계산대(self-checkout)에서 술처럼 나이 확인이 필요한 물건은 직원이 와서 신분증을 확인해요.',
    ],
    cautions: ['술을 살 때는 신분증(여권 등)을 꼭 챙기세요. 나이가 많아 보여도 확인하는 곳이 많아요.'],
    phrases: [
      P('Do you have a rewards card?', '두 유 해브 어 리워즈 카드?', '(직원이 묻는 말) 회원카드 있으세요?', '일상', '계산대에서 자주 듣는 질문'),
      P("No, I don't. Can I sign up with my phone number?", '노우, 아이 돈트. 캔 아이 사인 업 윗 마이 폰 넘버?', '아니요. 전화번호로 가입할 수 있나요?', '정중', '회원카드가 없을 때'),
      P("I don't need a bag, thanks.", '아이 돈트 니드 어 백, 땡스.', '봉투는 괜찮아요, 감사해요.', '일상', '봉투가 필요 없을 때'),
    ],
    localQuery: '판매세 세율과 비닐봉투 요금',
  },
  {
    id: 'us-returns',
    category: 'shopping',
    title: '환불·교환하기',
    summary: '영수증을 챙기고, 매장마다 다른 반품 기간을 확인해요.',
    keywords: ['환불', '교환', '반품', 'refund', 'return', '영수증'],
    points: [
      '미국은 환불·교환이 비교적 쉬운 편이지만, 반품 기간과 조건은 매장마다 달라요. 영수증 아래쪽이나 매장 홈페이지에 적혀 있어요.',
      '영수증(또는 결제한 카드)을 챙겨서 Customer Service나 Returns 카운터로 가요.',
      '보통 결제한 카드로 돌려받아요. 영수증이 없으면 매장 포인트(store credit)로만 주기도 해요.',
    ],
    cautions: ['속옷·화장품·세일 상품처럼 환불이 안 되는(final sale) 물건도 있어요.'],
    phrases: [
      P("I'd like to return this, please.", '아이드 라익 투 리턴 디스, 플리즈.', '이거 반품하고 싶어요.', '정중', '반품 카운터에서'),
      P('Can I exchange this for a different size?', '캔 아이 익스체인지 디스 포 어 디퍼런트 사이즈?', '다른 사이즈로 바꿀 수 있나요?', '정중', '교환하고 싶을 때'),
    ],
    localQuery: '',
  },

  // ── 식당·주문 ──
  {
    id: 'us-tipping',
    category: 'food',
    title: '팁은 얼마나 줘야 할까?',
    summary: '테이블에서 서빙받는 식당은 보통 음식값의 18~20%예요.',
    keywords: ['팁', 'tip', '계산서', '식당', '카페', '서비스 요금'],
    points: [
      '테이블에 앉아 서빙을 받는 식당은 세금 전 음식값의 18~20% 정도를 팁으로 주는 경우가 많아요. 서비스가 별로였다면 15% 정도도 괜찮아요.',
      '카드로 계산하면 영수증에 Tip 칸이 있어요. 금액을 적고 Total에 합계를 쓴 뒤 서명해요. 태블릿으로 고르는 곳도 많아요.',
      '카운터에서 주문하는 카페·패스트푸드에서 팁 화면이 나와도 꼭 줘야 하는 건 아니에요. "No Tip"을 눌러도 돼요.',
      '계산서에 이미 service charge나 gratuity가 들어 있으면 팁을 또 줄 필요는 없어요. 단체 손님에게 자동으로 붙는 경우가 많아요.',
    ],
    phrases: [
      P('Could we get the check, please?', '쿠드 위 겟 더 첵, 플리즈?', '계산서 좀 주시겠어요?', '정중', '식사를 마쳤을 때'),
      P('Is the tip included?', '이즈 더 팁 인클루디드?', '팁이 포함되어 있나요?', '일상', '계산서에 service charge가 보일 때'),
      P('Can we split the check?', '캔 위 스플릿 더 첵?', '따로 계산할 수 있나요?', '일상', '친구와 각자 계산할 때'),
    ],
    localQuery: '',
  },
  {
    id: 'us-restaurant',
    category: 'food',
    title: '식당에 들어가서 주문하기까지',
    summary: '입구에서 기다렸다가 안내받아 앉는 곳이 많아요.',
    keywords: ['식당', '주문', '자리', '포장', '메뉴', '레스토랑', '물'],
    points: [
      '"Please wait to be seated" 표시가 있으면 입구에서 기다렸다가 직원 안내를 받아요. 인원수를 말하면 돼요.',
      '테이블마다 담당 서버(server)가 정해져 있어요. 필요한 게 있으면 담당 서버를 불러요.',
      '수돗물(tap water)은 보통 무료예요. 그냥 "water"라고 하면 병물(유료)을 묻는 곳도 있어요.',
      '남은 음식은 포장해 달라고 하면 용기(box)를 줘요. 흔한 일이에요.',
    ],
    phrases: [
      P('Hi, table for two, please.', '하이, 테이블 포 투, 플리즈.', '안녕하세요, 두 명이에요.', '정중', '입구에서 자리를 안내받을 때'),
      P('Could I get a glass of tap water?', '쿠드 아이 겟 어 글래스 오브 탭 워러?', '수돗물 한 잔 주시겠어요?', '정중', '무료 물을 원할 때'),
      P('Could I get a box for this?', '쿠드 아이 겟 어 박스 포 디스?', '이거 포장 용기 주시겠어요?', '정중', '남은 음식을 싸 가고 싶을 때'),
    ],
    localQuery: '',
  },

  // ── 세탁·생활 ──
  {
    id: 'us-laundromat',
    category: 'laundry',
    title: '코인 세탁방(Laundromat) 쓰기',
    summary: '세탁기와 건조기가 따로 있고, 결제 방식을 먼저 확인해요.',
    keywords: ['세탁', '빨래', '세탁기', '건조기', '코인', 'laundromat', '쿼터', '동전', '세제'],
    points: [
      '세탁기(washer)와 건조기(dryer)가 따로 있어요. 결제는 25센트 동전(quarter), 카드, 전용 앱 중 하나예요.',
      '동전이 필요하면 지폐를 쿼터로 바꿔 주는 교환기(change machine)를 찾아요.',
      '세제는 직접 챙기거나 안에 있는 자판기에서 사요. 캡슐 세제(pods)는 보통 옷과 함께 드럼 안에 넣어요.',
      '물 온도를 모르겠으면 Cold(찬물)가 무난해요.',
    ],
    cautions: [
      '세탁이 끝나면 바로 꺼내세요. 오래 두면 다른 사람이 꺼내 두기도 해요.',
      '건조기를 쓰기 전에 먼지 필터(lint trap)를 비우는 게 매너예요.',
    ],
    phrases: [
      P('Where can I get quarters?', '웨어 캔 아이 겟 쿼러즈?', '쿼터(25센트 동전)는 어디서 바꿀 수 있나요?', '일상', '동전이 없을 때'),
      P('Excuse me, is this dryer free?', '익스큐즈 미, 이즈 디스 드라이어 프리?', '실례지만, 이 건조기 비어 있나요?', '정중', '기계를 써도 되는지 확인할 때'),
    ],
    localQuery: '근처 코인 세탁방 요금과 결제 방식',
  },
  {
    id: 'us-trash',
    category: 'laundry',
    title: '쓰레기·재활용 버리기',
    summary: '분리 규칙과 통 색깔이 도시마다 달라요.',
    keywords: ['쓰레기', '재활용', '분리수거', '음식물', 'trash', 'recycling', 'compost'],
    points: [
      '보통 일반 쓰레기(trash/landfill), 재활용(recycling), 음식물·퇴비(compost)로 나눠요. 음식물 통이 없는 도시도 있어요.',
      '샌프란시스코는 파란 통(재활용), 초록 통(음식물·퇴비), 검은 통(일반 쓰레기)을 써요. 다른 도시는 색이 다를 수 있어요.',
      '집이나 기숙사라면 관리사무소나 룸메이트에게 버리는 곳과 수거 요일을 물어보는 게 가장 정확해요.',
    ],
    phrases: [
      P('Where do I throw this away?', '웨어 두 아이 쓰로우 디스 어웨이?', '이거 어디에 버려요?', '일상', '버릴 곳을 모를 때'),
      P('Which day is trash pickup?', '위치 데이 이즈 트래시 픽업?', '쓰레기 수거는 무슨 요일이에요?', '일상', '집 관리인이나 룸메이트에게'),
    ],
    localQuery: '쓰레기·재활용 분리 규칙',
  },

  // ── 숙소·시설 ──
  {
    id: 'us-housing-repair',
    category: 'housing',
    title: '숙소에 문제가 생겼을 때',
    summary: '수리 요청은 문자나 이메일로 남겨 두면 좋아요.',
    keywords: ['숙소', '기숙사', '수리', '고장', '집주인', '관리사무소', '와이파이', '온수', 'landlord'],
    points: [
      '기숙사는 RA나 하우징 오피스, 아파트는 집주인(landlord)이나 관리사무소(property manager), 호텔은 프런트 데스크에 연락해요.',
      '수리 요청은 말로만 하지 말고 문자·이메일·앱으로 남겨 두세요. 사진도 함께 보내면 좋아요.',
      '와이파이가 안 되면 공유기(router)를 껐다 켜고, 그래도 안 되면 관리하는 사람에게 알려요.',
      '요리할 때 연기 때문에 화재경보기(smoke alarm)가 울리는 일이 많아요. 창문을 열고 환기하세요. 경보기를 떼어 내면 안 돼요.',
    ],
    phrases: [
      P("The hot water isn't working in my room.", '더 핫 워러 이즌트 워킹 인 마이 룸.', '제 방에 온수가 안 나와요.', '일상', '고장을 알릴 때'),
      P('Could you send someone to take a look?', '쿠쥬 센드 썸원 투 테이크 어 룩?', '누군가 보러 와 주실 수 있나요?', '정중', '수리를 부탁할 때'),
      P("I can't connect to the Wi-Fi. Could you check the password?", '아이 캔트 커넥트 투 더 와이파이. 쿠쥬 첵 더 패스워드?', '와이파이에 연결이 안 돼요. 비밀번호 확인해 주실 수 있나요?', '정중', '와이파이가 안 될 때'),
    ],
    localQuery: '',
  },
  {
    id: 'us-packages',
    category: 'housing',
    title: '택배·우편 받기',
    summary: '문 앞 택배는 도난이 잦아서 보관함이나 픽업을 쓰면 좋아요.',
    keywords: ['택배', '우편', '배송', 'package', 'usps', 'ups', 'fedex', '아마존'],
    points: [
      '주로 USPS(우체국), UPS, FedEx, 아마존이 배달해요. 문 앞에 두고 가는 경우가 많아요.',
      '문 앞에 둔 택배를 훔쳐 가는 일이 꽤 있어요. 택배 보관함(locker)이나 매장 픽업을 고르면 안전해요.',
      '집에 없어서 못 받으면 문에 안내 쪽지가 붙어요. 쪽지에 적힌 방법으로 다시 배달을 신청하거나 직접 찾으러 가요.',
      '주소에 아파트 호수(Apt #)를 꼭 넣어야 해요.',
    ],
    phrases: [
      P("I'm here to pick up a package.", '아임 히어 투 픽 업 어 패키지.', '택배 찾으러 왔어요.', '일상', '우체국이나 관리사무소에서'),
      P("My package says delivered, but I didn't get it.", '마이 패키지 세즈 딜리버드, 벗 아이 디든트 겟 잇.', '배송 완료라고 나오는데 못 받았어요.', '정중', '택배가 사라졌을 때'),
    ],
    localQuery: '',
  },

  // ── 결제·금융 ──
  {
    id: 'us-card-payment',
    category: 'money',
    title: '카드로 결제하기',
    summary: '"원화로 결제할까요?"라는 화면이 나오면 달러(USD)를 고르세요.',
    keywords: ['카드', '결제', '체크카드', '신용카드', 'debit', 'credit', '원화', 'dcc', '주유소', 'zip'],
    points: [
      '카드를 단말기에 대거나(tap), 꽂거나(insert), 긁어요(swipe). 단말기에 표시된 방법을 따라 해요.',
      '"Debit or credit?"이라고 물으면 보통 credit을 고르는 게 편해요. debit을 고르면 PIN(비밀번호)을 물어볼 수 있어요.',
      '해외 카드로 결제할 때 "원화(KRW)로 결제할까요?"라는 화면이 나오면 달러(USD)를 고르세요. 원화로 하면 수수료가 더 붙는 경우가 많아요.',
      '주유소 단말기가 ZIP 코드(미국 우편번호)를 물으면 해외 카드로는 안 될 때가 많아요. 안에 있는 계산대에서 결제하세요.',
    ],
    cautions: ['결제가 거절되면 카드사 앱에서 해외 결제가 켜져 있는지 먼저 확인하세요.'],
    phrases: [
      P('Credit, please.', '크레딧, 플리즈.', '신용(credit)으로 할게요.', '일상', '"Debit or credit?"이라고 물을 때'),
      P('Can I pay in US dollars, please?', '캔 아이 페이 인 유에스 달러즈, 플리즈?', '달러로 결제할게요.', '정중', '원화 결제 화면이 나왔을 때'),
      P('My card was declined. Can I try another one?', '마이 카드 워즈 디클라인드. 캔 아이 트라이 어나더 원?', '카드가 거절됐네요. 다른 카드로 해도 될까요?', '정중', '결제가 안 될 때'),
    ],
    localQuery: '',
  },
  {
    id: 'us-cash-atm',
    category: 'money',
    title: '현금과 ATM',
    summary: '카드가 대부분 되지만, 작은 현금은 조금 들고 다니면 좋아요.',
    keywords: ['현금', 'atm', '인출', '수수료', '동전', '달러'],
    points: [
      '대부분 카드가 되지만, 작은 가게·푸드트럭·세탁방은 현금만 받기도 해요.',
      'ATM에서 해외 카드로 뽑으면 ATM 운영사 수수료와 내 카드사 수수료가 둘 다 붙을 수 있어요. 화면에 나오는 수수료를 확인하세요.',
      '편의점 구석 ATM보다 은행 건물 안이나 옆의 ATM이 더 안전해요.',
      'ATM에서도 "원화로 환전해서 인출할까요?"라고 물으면 거절(Decline conversion)하는 게 보통 유리해요.',
    ],
    phrases: [
      P('Do you take cards?', '두 유 테이크 카즈?', '카드 되나요?', '일상', '현금이 없을 때 먼저 물어보기'),
      P('Is there an ATM nearby?', '이즈 데어 언 에이티엠 니어바이?', '근처에 ATM 있나요?', '일상', '현금이 필요할 때'),
    ],
    localQuery: '',
  },

  // ── 긴급·도움 ──
  {
    id: 'us-911',
    category: 'emergency',
    title: '긴급 전화 911',
    summary: '생명이 위험하거나 불이 났거나 범죄가 일어나고 있을 때 걸어요.',
    keywords: ['911', '긴급', '경찰', '구급차', '화재', '응급', '사고', '통역'],
    points: [
      '경찰·소방·구급차 모두 911이에요. 휴대폰 유심이 없어도 걸리는 경우가 많아요.',
      '전화를 받으면 먼저 "어디인지(주소나 근처 건물)"와 "무슨 일인지"를 말해요.',
      '영어가 어려우면 "Korean"이라고 말하세요. 대부분 통역을 연결해 줄 수 있어요.',
      '급하지 않은 신고(도난 신고 등)는 경찰 비긴급 번호를 써요. 번호는 도시마다 달라서 아래 "지역 최신 정보"로 확인하세요.',
    ],
    cautions: ['장난이나 실수로 걸었으면 끊지 말고 "실수로 걸었다"고 말해 주세요.'],
    phrases: [
      P('I need an ambulance. I\'m at 123 Main Street.', '아이 니드 언 앰뷸런스. 아임 앳 원투쓰리 메인 스트릿.', '구급차가 필요해요. 저는 메인 스트릿 123번지에 있어요.', '정중', '911에 위치를 말할 때 (주소는 바꿔서)'),
      P('Korean interpreter, please.', '코리안 인터프리터, 플리즈.', '한국어 통역 부탁해요.', '정중', '영어로 설명하기 어려울 때'),
    ],
    localQuery: '경찰 비긴급 신고 전화번호',
  },
  {
    id: 'us-sick',
    category: 'emergency',
    title: '아플 때 어디로 가야 할까?',
    summary: '급하지 않으면 응급실보다 Urgent Care나 약국이 빠르고 저렴해요.',
    keywords: ['병원', '아파요', '약국', '응급실', 'urgent care', '보험', '감기', '약'],
    points: [
      '생명이 위험한 상황이면 911이나 응급실(ER, Emergency Room)로 가요. 응급실은 기다리는 시간이 길고 비용이 아주 비쌀 수 있어요.',
      '열·감기·작은 상처처럼 급하지만 위험하지는 않으면 예약 없이 가는 Urgent Care가 좋아요.',
      '가벼운 증상은 약국(CVS, Walgreens 등)에서 처방전 없이 사는 약(OTC)으로 해결되기도 해요. 약사(pharmacist)에게 물어보세요.',
      '학생이라면 학교 보건소(Student Health Center)와 내 보험이 어디서 되는지 먼저 확인하세요. 병원에 갈 때는 보험 카드를 꼭 챙겨요.',
    ],
    phrases: [
      P("I've had a fever since yesterday.", '아이브 해드 어 피버 씬스 예스터데이.', '어제부터 열이 나요.', '일상', '증상을 설명할 때'),
      P('Can I get this without a prescription?', '캔 아이 겟 디스 위다웃 어 프리스크립션?', '이거 처방전 없이 살 수 있나요?', '정중', '약국에서'),
      P('Do you accept this insurance?', '두 유 억셉트 디스 인슈어런스?', '이 보험 받으시나요?', '정중', '병원 접수할 때 (보험 카드를 보여 주며)'),
    ],
    localQuery: '근처 Urgent Care와 늦게까지 여는 약국',
  },
  {
    id: 'us-lost-passport',
    category: 'emergency',
    title: '여권을 잃어버렸을 때',
    summary: '경찰 신고서를 받고, 가까운 대한민국 총영사관에 연락해요.',
    keywords: ['여권', '분실', '도난', '영사관', '대사관', 'passport', '잃어버림'],
    points: [
      '가까운 경찰서에 분실·도난 신고를 하고 신고서(police report)를 받아 두세요. 재발급 때 필요할 수 있어요.',
      '내 지역을 담당하는 대한민국 대사관·총영사관에 연락해서 여권 재발급이나 여행증명서 발급 방법을 물어보세요.',
      '외교부 영사콜센터(+82-2-3210-0404, 24시간)에서도 도움을 받을 수 있어요.',
      '미리 여권 사진 면과 비자·I-20 같은 서류를 사진으로 찍어 두면 훨씬 빨라요.',
    ],
    phrases: [
      P('I lost my passport. I need a police report.', '아이 로스트 마이 패스포트. 아이 니드 어 폴리스 리포트.', '여권을 잃어버렸어요. 경찰 신고서가 필요해요.', '정중', '경찰서에서'),
      P('Someone stole my bag.', '썸원 스톨 마이 백.', '누가 제 가방을 훔쳐 갔어요.', '일상', '도난을 신고할 때'),
    ],
    localQuery: '담당 대한민국 총영사관 연락처와 여권 재발급 방법',
  },

  // ── 추가 가이드 (목록에서는 카테고리 순서대로 섞여서 보여요) ──
  {
    id: 'us-crosswalk',
    category: 'transport',
    title: '길 건너기와 보행 신호',
    summary: '버튼을 눌러야 초록불이 켜지는 횡단보도가 많아요.',
    keywords: ['횡단보도', '신호등', '길', '보행자', '버튼', '무단횡단', 'crosswalk'],
    points: [
      '신호등 기둥에 보행자 버튼이 있으면 눌러야 건너는 신호가 켜지는 경우가 많아요.',
      '걷는 사람 모양 = 건너도 돼요. 손바닥이 깜빡이거나 숫자가 줄어들면 = 새로 건너기 시작하지 마세요. 손바닥이 켜져 있으면 = 멈춰요.',
      '미국은 대부분 빨간불에도 차가 오른쪽으로 돌 수 있어요(뉴욕시 등 일부 제외). 초록불이어도 오른쪽에서 꺾어 오는 차를 꼭 확인하세요.',
      '횡단보도가 아닌 곳으로 건너면(jaywalking) 도시에 따라 벌금을 받을 수 있어요.',
    ],
    phrases: [
      P('Excuse me, which way is Market Street?', '익스큐즈 미, 위치 웨이 이즈 마켓 스트릿?', '실례지만, 마켓 스트릿이 어느 쪽이에요?', '정중', '길을 물을 때 (거리 이름은 바꿔서)'),
      P('Is it within walking distance?', '이즈 잇 위딘 워킹 디스턴스?', '걸어갈 수 있는 거리예요?', '일상', '걸어갈지 고민될 때'),
    ],
    localQuery: '',
  },
  {
    id: 'us-phone-plan',
    category: 'shopping',
    title: '휴대폰 유심·eSIM 개통하기',
    summary: '한국 폰이 잠금 해제(자급제)되어 있으면 미국 선불 요금제를 쓸 수 있어요.',
    keywords: ['유심', 'esim', '휴대폰', '요금제', '데이터', '개통', 'sim', '통신사', '전화번호'],
    points: [
      '한국에서 산 폰이 통신사 잠금이 풀린 폰(자급제 등)이어야 미국 유심이나 eSIM을 쓸 수 있어요. 출국 전에 확인하면 좋아요.',
      '단기 체류라면 약정 없는 선불(prepaid) 요금제가 편해요. 큰 통신사 매장이나 온라인, 앱으로 개통할 수 있어요.',
      'eSIM은 폰에서 QR 코드를 찍거나 앱으로 바로 개통돼서, 유심을 갈아 끼울 필요가 없어요.',
      '미국 전화번호가 있으면 은행·학교·배달 앱 인증이 쉬워져요. 한국 번호도 계속 쓰려면 한국 유심을 eSIM으로 바꾸거나 듀얼 심을 쓰는 방법이 있어요.',
    ],
    cautions: ['한국 번호로 오는 인증 문자(은행 등)를 받아야 하면, 출국 전에 한국 통신사에 해외 로밍·유지 방법을 꼭 물어보세요.'],
    phrases: [
      P("I'd like a prepaid plan with unlimited data.", '아이드 라익 어 프리페이드 플랜 윗 언리미티드 데이터.', '데이터 무제한 선불 요금제로 하고 싶어요.', '정중', '통신사 매장에서'),
      P('Is my phone unlocked? Can it use your eSIM?', '이즈 마이 폰 언락트? 캔 잇 유즈 유어 이심?', '제 폰이 잠금 해제돼 있나요? eSIM 쓸 수 있나요?', '정중', '폰이 되는지 확인할 때'),
    ],
    localQuery: '',
  },
  {
    id: 'us-fastfood',
    category: 'food',
    title: '카페·패스트푸드 주문하기',
    summary: '"For here or to go?"를 꼭 물어봐요. 매장에서 먹을지, 가져갈지예요.',
    keywords: ['카페', '커피', '패스트푸드', '주문', '포장', 'to go', '사이즈', '키오스크', '리필'],
    points: [
      '주문할 때 "For here or to go?"(여기서 드세요, 가져가세요?)를 자주 물어봐요.',
      '카페에서는 이름을 물어보고 컵에 써요. 음료가 나오면 이름을 불러 줘요. 어려운 이름이면 짧은 영어 이름을 써도 괜찮아요.',
      '탄산음료는 빈 컵만 받아서 직접 따르고, 리필도 무료인 곳이 많아요.',
      '키오스크나 앱 주문도 흔해요. 소스·냅킨·빨대는 보통 따로 놓인 곳에서 직접 가져가요.',
    ],
    phrases: [
      P("Can I get a medium iced latte, please?", '캔 아이 겟 어 미디엄 아이스드 라테, 플리즈?', '아이스 라테 미디엄 하나 주세요.', '정중', '음료를 주문할 때'),
      P('To go, please.', '투 고, 플리즈.', '가져갈게요.', '일상', '"For here or to go?"라고 물을 때'),
      P('Could I get it without onions?', '쿠드 아이 겟 잇 위다웃 어니언즈?', '양파 빼 주실 수 있나요?', '정중', '빼고 싶은 재료가 있을 때'),
    ],
    localQuery: '',
  },
  {
    id: 'us-units',
    category: 'laundry',
    title: '화씨·마일·파운드 단위 읽기',
    summary: '온도·거리·무게 단위가 달라요. 자주 보는 숫자만 외워 두면 편해요.',
    keywords: ['단위', '화씨', '온도', '마일', '파운드', '갤런', '인치', '날짜', '키', '몸무게'],
    points: [
      '온도는 화씨(°F)예요. 32°F = 0°C, 68°F ≈ 20°C, 86°F = 30°C. 체온 98.6°F = 37°C, 100.4°F(38°C) 이상이면 열이 있는 거예요.',
      '거리: 1마일 ≈ 1.6km. 키: 1피트 ≈ 30cm, 1인치 = 2.54cm (5피트 7인치 ≈ 170cm).',
      '무게: 1파운드(lb) ≈ 0.45kg. 마트 고기·과일 가격은 파운드당(/lb) 값이 많아요.',
      '양: 1갤런 ≈ 3.8L (우유·주유). 음료의 fl oz(액량 온스)는 1온스 ≈ 30mL예요.',
      '날짜는 월/일/연도 순서예요. 03/04/2027 = 2027년 3월 4일.',
    ],
    phrases: [
      P("What's that in Celsius?", '왓츠 댓 인 셀시어스?', '섭씨로는 몇 도예요?', '일상', '온도가 감이 안 올 때'),
      P('How much is it per pound?', '하우 머치 이즈 잇 퍼 파운드?', '1파운드에 얼마예요?', '일상', '마트에서 무게로 살 때'),
    ],
    localQuery: '',
  },
  {
    id: 'us-lockout',
    category: 'housing',
    title: '열쇠를 잃어버리거나 문이 잠겼을 때',
    summary: '숙소 종류마다 연락할 곳이 달라요. 먼저 관리하는 쪽에 연락해요.',
    keywords: ['열쇠', '문', '잠김', '키카드', 'lockout', '기숙사', '호텔', '열쇠공'],
    points: [
      '기숙사는 프런트 데스크나 RA, 밤에는 캠퍼스 보안(campus security)에 연락해요. 문을 열어 주는 비용을 받는 학교도 있어요.',
      '아파트는 관리사무소나 집주인에게 연락해요. 밤에는 긴급 관리 번호(emergency maintenance line)가 따로 있는 경우가 많아요.',
      '호텔은 프런트에 신분증을 보여 주면 새 키카드를 만들어 줘요.',
      '열쇠공(locksmith)을 직접 부르면 비싸요. 부르기 전에 가격을 먼저 물어보세요.',
    ],
    phrases: [
      P("I'm locked out of my room.", '아임 락트 아웃 오브 마이 룸.', '방 문이 잠겨서 못 들어가요.', '일상', '문이 잠겼을 때'),
      P('I lost my key card. Could I get a new one?', '아이 로스트 마이 키 카드. 쿠드 아이 겟 어 뉴 원?', '키카드를 잃어버렸어요. 새로 받을 수 있나요?', '정중', '호텔·기숙사 프런트에서'),
    ],
    localQuery: '',
  },
  {
    id: 'us-coins',
    category: 'money',
    title: '동전·지폐 구별하기',
    summary: '10센트(dime)가 5센트(nickel)보다 작아서 헷갈려요.',
    keywords: ['동전', '지폐', '페니', '니켈', '다임', '쿼터', 'cent', '달러', '현금', '거스름돈'],
    points: [
      '동전: penny 1센트(구릿빛), nickel 5센트, dime 10센트(가장 작음), quarter 25센트. dime이 nickel보다 작으니 크기로 고르면 안 돼요.',
      '2025년에 1센트(penny) 동전 생산이 끝나서, 현금으로 낼 때 5센트 단위로 반올림하는 가게도 있어요.',
      '지폐는 1·5·10·20·50·100달러가 있고 크기와 색이 거의 같아요. 숫자를 꼭 확인하고 내세요.',
      '50·100달러 지폐는 작은 가게에서 안 받기도 해요. 20달러 이하로 들고 다니면 편해요.',
    ],
    phrases: [
      P('Do you have change for a twenty?', '두 유 해브 체인지 포 어 트웬티?', '20달러 바꿔 주실 수 있나요?', '정중', '잔돈이 필요할 때'),
      P('Sorry, I only have a hundred-dollar bill.', '쏘리, 아이 온리 해브 어 헌드레드 달러 빌.', '죄송해요, 100달러짜리밖에 없어요.', '정중', '큰 지폐를 낼 때'),
    ],
    localQuery: '',
  },
  {
    id: 'us-lost-item',
    category: 'emergency',
    title: '물건·휴대폰을 잃어버렸을 때',
    summary: '마지막으로 있던 곳의 분실물 센터(Lost and Found)부터 확인해요.',
    keywords: ['분실', '잃어버림', '휴대폰', '지갑', '분실물', 'lost and found', '도난', '우버'],
    points: [
      '가게·식당·학교·공항·대중교통에는 대부분 분실물 센터(Lost and Found)가 있어요. 마지막으로 있던 곳에 먼저 연락해요.',
      '우버·리프트에 두고 내렸으면 앱의 "분실물 찾기(Find lost item)"로 기사에게 연락할 수 있어요.',
      '휴대폰은 다른 기기에서 "나의 찾기(Find My)"나 "내 기기 찾기(Find My Device)"로 위치를 확인하고 잠가요.',
      '지갑을 잃어버렸으면 카드사 앱에서 카드를 바로 정지하세요. 도난이면 경찰 신고서(police report)를 받아 두면 보험 처리에 도움이 돼요.',
    ],
    phrases: [
      P('I left my phone here about an hour ago. Has anyone turned it in?', '아이 레프트 마이 폰 히어 어바웃 언 아워 어고. 해즈 애니원 턴드 잇 인?', '한 시간쯤 전에 여기 휴대폰을 두고 갔어요. 누가 맡긴 거 있나요?', '정중', '가게·식당에 다시 갔을 때'),
      P('Where is the lost and found?', '웨어 이즈 더 로스트 앤 파운드?', '분실물 센터가 어디예요?', '일상', '공항·역·학교에서'),
    ],
    localQuery: '대중교통 분실물 센터 연락 방법',
  },
];

const BY_COUNTRY = { US };

// 나라별 가이드 목록 (카테고리 순서대로 정렬해서 돌려줘요. 새 가이드는 배열 끝에 추가해도 돼요)
const CAT_ORDER = ['transport', 'shopping', 'food', 'laundry', 'housing', 'money', 'emergency'];
export function guidesFor(countryCode) {
  const list = BY_COUNTRY[countryCode] || [];
  return list
    .map((g, i) => ({ g, i }))
    .sort((a, b) => (CAT_ORDER.indexOf(a.g.category) - CAT_ORDER.indexOf(b.g.category)) || a.i - b.i)
    .map(({ g }) => g);
}

// 가이드 하나 찾기 (어느 나라 가이드인지 country도 붙여서 돌려줘요)
export function getGuide(id) {
  for (const [country, list] of Object.entries(BY_COUNTRY)) {
    const g = list.find((x) => x.id === id);
    if (g) return { ...g, country };
  }
  return null;
}

// 검색: 띄어쓰기·대소문자를 무시하고 제목·요약·키워드·본문에서 찾아요.
// 여러 단어를 쓰면 모든 단어가 들어 있는 가이드만 보여 줘요.
export function searchGuides(list, query, category = '') {
  const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
  const words = String(query || '').toLowerCase().split(/\s+/).map(norm).filter(Boolean);
  return list.filter((g) => {
    if (category && g.category !== category) return false;
    if (!words.length) return true;
    const hay = norm([g.title, g.summary, ...(g.keywords || []), ...(g.points || [])].join(' '));
    return words.every((w) => hay.includes(w));
  });
}
