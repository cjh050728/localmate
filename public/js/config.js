// ─────────────────────────────────────────────
// 서비스 기본 설정 — 이름·슬로건·국가·카테고리를 여기서 한 번에 바꿀 수 있어요.
// (서버와 화면이 둘 다 이 파일을 사용해요)
// ─────────────────────────────────────────────

export const APP = {
  name: '로컬메이트',
  nameEn: 'LocalMate',
  slogan: '해외 생활, 처음이어도 괜찮아.',
};

// 지원 국가. 새 나라를 추가하려면 여기에 한 줄만 추가하면 돼요.
// guides: true 인 나라만 '생활 정보 가이드'가 준비되어 있어요. (나머지는 AI 답변만 지원)
export const COUNTRIES = [
  { code: 'US', name: '미국', flag: '🇺🇸', lang: 'en-US', langName: '영어', emergency: '911', welcome: 'Hey there! 👋 Welcome to the U.S.',
    regions: ['샌프란시스코', '뉴욕', '로스앤젤레스', '보스턴', '시애틀', '시카고', '기타 지역'], guides: true },
  { code: 'CA', name: '캐나다', flag: '🇨🇦', lang: 'en-CA', langName: '영어', emergency: '911', welcome: 'Hey there! 👋 Welcome to Canada',
    regions: ['밴쿠버', '토론토', '몬트리올', '기타 지역'], guides: false },
  { code: 'GB', name: '영국', flag: '🇬🇧', lang: 'en-GB', langName: '영어', emergency: '999', welcome: 'Hiya! 👋 Welcome to the U.K.',
    regions: ['런던', '맨체스터', '에든버러', '기타 지역'], guides: false },
  { code: 'AU', name: '호주', flag: '🇦🇺', lang: 'en-AU', langName: '영어', emergency: '000', welcome: "G'day! 👋 Welcome to Australia",
    regions: ['시드니', '멜버른', '브리즈번', '기타 지역'], guides: false },
  { code: 'JP', name: '일본', flag: '🇯🇵', lang: 'ja-JP', langName: '일본어', emergency: '110(경찰) / 119(구급·화재)', welcome: 'こんにちは! 👋 Welcome to Japan',
    regions: ['도쿄', '오사카', '후쿠오카', '기타 지역'], guides: false },
];

export const CATEGORIES = [
  { id: 'transport', name: '교통·이동', icon: 'bus' },
  { id: 'shopping', name: '쇼핑·마트', icon: 'cart' },
  { id: 'food', name: '식당·주문', icon: 'food' },
  { id: 'laundry', name: '세탁·생활', icon: 'shirt' },
  { id: 'housing', name: '숙소·시설', icon: 'building' },
  { id: 'money', name: '결제·금융', icon: 'card' },
  { id: 'emergency', name: '긴급·도움', icon: 'siren' },
];

export const DEFAULT_SETTINGS = { country: 'US', region: '샌프란시스코' };

export function getCountry(code) {
  return COUNTRIES.find((c) => c.code === code) || COUNTRIES[0];
}
export function getCategory(id) {
  return CATEGORIES.find((c) => c.id === id) || { id: 'etc', name: '기타', icon: 'sparkle' };
}
