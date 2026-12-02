// 화면 도구 테스트 — 실행: 터미널에서 `node --test test/`
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHash, matchRoute } from '../public/js/router.js';
import { esc, timeAgo, truncate } from '../public/js/utils.js';
import { todaysPhrases } from '../public/js/phrases.js';

const ROUTES = [
  { path: '/', name: 'home' },
  { path: '/ask', name: 'ask' },
  { path: '/answer/:id', name: 'answer' },
  { path: '/info', name: 'info' },
  { path: '/info/:id', name: 'infoDetail' },
];

test('주소 해석: 빈 주소는 홈', () => {
  assert.equal(parseHash('').path, '/');
  assert.equal(parseHash('#/').path, '/');
  assert.equal(matchRoute(ROUTES, '').route.name, 'home');
});

test('주소 해석: :id 와 ?쿼리 읽기', () => {
  const m = matchRoute(ROUTES, '#/answer/abc123');
  assert.equal(m.route.name, 'answer');
  assert.equal(m.params.id, 'abc123');
  const q = matchRoute(ROUTES, '#/info?cat=food');
  assert.equal(q.route.name, 'info');
  assert.equal(q.query.cat, 'food');
  assert.equal(matchRoute(ROUTES, '#/ask?followUp=x1').query.followUp, 'x1');
});

test('주소 해석: 없는 주소는 null', () => {
  assert.equal(matchRoute(ROUTES, '#/nope'), null);
  assert.equal(matchRoute(ROUTES, '#/answer'), null);
  assert.equal(matchRoute(ROUTES, '#/answer/a/b'), null);
});

test('HTML 이스케이프 (XSS 방지)', () => {
  assert.equal(esc('<img src=x onerror="alert(1)">'), '&lt;img src=x onerror=&quot;alert(1)&quot;&gt;');
  assert.equal(esc("it's & <b>"), 'it&#39;s &amp; &lt;b&gt;');
  assert.equal(esc(null), '');
  assert.equal(esc(undefined), '');
});

test('시간 표시와 글자 자르기', () => {
  const now = Date.now();
  assert.equal(timeAgo(now, now), '방금 전');
  assert.equal(timeAgo(now - 5 * 60000, now), '5분 전');
  assert.equal(timeAgo(now - 3 * 3600000, now), '3시간 전');
  assert.equal(timeAgo(now - 26 * 3600000, now), '어제');
  assert.equal(truncate('가나다라마바사', 5), '가나다라…');
  assert.equal(truncate('짧음', 5), '짧음');
});

test('오늘의 추천 표현: 언어별로 2개', () => {
  assert.equal(todaysPhrases('en-US').length, 2);
  assert.match(todaysPhrases('ja-JP')[0].text, /[ぁ-んァ-ン一-龯]/);
});

// ── 사진 줄이기 계산 ──
import { fitSize, dataUrlBytes, formatBytes } from '../public/js/photo.js';

test('사진 크기: 긴 쪽을 1280px로 줄이고, 작은 사진은 그대로', () => {
  assert.deepEqual(fitSize(4032, 3024), { width: 1280, height: 960 });   // 가로 사진
  assert.deepEqual(fitSize(3024, 4032), { width: 960, height: 1280 });   // 세로 사진
  assert.deepEqual(fitSize(800, 600), { width: 800, height: 600 });      // 이미 작으면 그대로
});

// ── 🔊 듣기: 언어에 맞는 목소리 고르기 ──
import { pickVoice } from '../public/js/speech.js';

test('목소리 고르기: 같은 지역 → 같은 언어 → 없음', () => {
  const voices = [{ lang: 'ko-KR' }, { lang: 'en-GB' }, { lang: 'en-US' }, { lang: 'ja_JP' }];
  assert.equal(pickVoice(voices, 'en-US').lang, 'en-US');
  assert.equal(pickVoice(voices, 'en-AU').lang, 'en-GB');   // 호주 목소리가 없으면 다른 영어 목소리
  assert.equal(pickVoice(voices, 'ja-JP').lang, 'ja_JP');   // 안드로이드식 밑줄 표기도 인식
  assert.equal(pickVoice(voices, 'fr-FR'), null);
});

// ── 보관함 저장 (브라우저의 localStorage를 흉내 내서 테스트해요) ──
test('보관함: 저장 · 중복 방지 · 저장 취소 · 실행취소', async () => {
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  const { saved, savedKey } = await import('../public/js/store.js');
  const key = savedKey.phrase('en-US', '  Thank You ');
  assert.equal(key, 'phrase:en-US:thank you');            // 띄어쓰기·대소문자가 달라도 같은 표현

  saved.add({ key, type: 'phrase', text: 'Thank you' });
  saved.add({ key, type: 'phrase', text: 'Thank you' });  // 두 번 눌러도 하나만
  saved.add({ key: savedKey.answer('a1'), type: 'answer', refId: 'a1' });
  assert.equal(saved.list().length, 2);
  assert.equal(saved.has(key), true);

  const res = saved.removeByKey(key);
  assert.equal(saved.has(key), false);
  saved.restore(res.removed, res.index);                  // 실행취소하면 원래 자리로
  assert.equal(saved.list()[res.index].key, key);
});

// ── 생활 정보 가이드 ──
import { guidesFor, getGuide, searchGuides } from '../public/js/guides.js';
import { CATEGORIES } from '../public/js/config.js';
import { safeUrl, formatAiText, formatDate } from '../public/js/utils.js';

test('가이드 데이터: 모든 카테고리에 가이드가 있고, 빠진 칸이 없어요', () => {
  const us = guidesFor('US');
  for (const c of CATEGORIES) assert.ok(us.some((g) => g.category === c.id), `${c.name} 가이드 없음`);
  const ids = new Set();
  for (const g of us) {
    assert.ok(!ids.has(g.id), `id 중복: ${g.id}`);
    ids.add(g.id);
    assert.ok(g.title && g.summary && g.points.length, `${g.id} 내용 빠짐`);
    for (const p of g.phrases) assert.ok(p.text && p.ko && p.when, `${g.id} 표현 빠짐`);
  }
  assert.equal(getGuide('us-tipping').country, 'US');
  assert.equal(getGuide('없는-가이드'), null);
  assert.deepEqual(guidesFor('JP'), []); // 일본은 아직 가이드 없음
});

test('가이드 검색: 띄어쓰기·대소문자 무시, 카테고리 필터', () => {
  const us = guidesFor('US');
  assert.ok(searchGuides(us, '팁').some((g) => g.id === 'us-tipping'));
  assert.ok(searchGuides(us, 'UBER').some((g) => g.id === 'us-rideshare'));
  assert.ok(searchGuides(us, '코인세탁').some((g) => g.id === 'us-laundromat'));
  assert.equal(searchGuides(us, '', 'food').every((g) => g.category === 'food'), true);
  assert.equal(searchGuides(us, '팁', 'transport').some((g) => g.id === 'us-tipping'), false);
  assert.equal(searchGuides(us, 'zzzz없음').length, 0);
});

test('출처 링크 안전 검사와 AI 글 정리', () => {
  assert.equal(safeUrl('https://sfmta.com/fares'), 'https://sfmta.com/fares');
  assert.equal(safeUrl('javascript:alert(1)'), '');   // 위험한 링크는 막아요
  assert.equal(safeUrl('그냥 글자'), '');
  const html = formatAiText('요금은 **$3**예요.\n- 첫째 <b>\n- 둘째');
  assert.match(html, /<strong>\$3<\/strong>/);
  assert.match(html, /<li>첫째 &lt;b&gt;<\/li>/);   // AI 글 속 태그는 글자로만
  assert.equal(formatDate('2026-11-25'), '2026.11.25');
});

// ── 보관함·기록 검색 ──
test('보관함 고르기: 종류 · 카테고리 · 검색어', async () => {
  const { filterSaved } = await import('../public/js/store.js');
  const list = [
    { type: 'answer', title: '미국 코인 세탁방 이용하기', category: 'laundry' },
    { type: 'phrase', text: 'Where can I get quarters?', ko: '쿼터는 어디서 바꿀 수 있나요?', category: 'laundry' },
    { type: 'phrase', text: "I'd like to return this.", ko: '반품하고 싶어요', category: '' },
    { type: 'guide', title: '팁은 얼마나 줘야 할까?', summary: '18~20%', category: 'food' },
  ];
  assert.equal(filterSaved(list).length, 4);
  assert.equal(filterSaved(list, { tab: 'phrase' }).length, 2);
  assert.equal(filterSaved(list, { cat: 'laundry' }).length, 2);
  assert.equal(filterSaved(list, { tab: 'phrase', cat: 'laundry' }).length, 1);
  assert.equal(filterSaved(list, { query: '코인세탁' })[0].type, 'answer');   // 띄어쓰기 무시
  assert.equal(filterSaved(list, { query: 'RETURN' }).length, 1);            // 대소문자 무시
  assert.equal(filterSaved(list, { query: '쿼터 어디서' }).length, 1);        // 여러 단어 = 모두 포함
  assert.equal(filterSaved(list, { query: '없는말' }).length, 0);
});

test('질문 기록 검색', async () => {
  const { filterHistory } = await import('../public/js/pages/history.js');
  const list = [
    { question: '코인 세탁기 어떻게 써요?', answer: { title: '코인 세탁방 이용하기' }, region: '샌프란시스코' },
    { question: '버스를 잘못 탔어요', answer: { title: '버스를 잘못 탔을 때' }, region: '뉴욕' },
  ];
  assert.equal(filterHistory(list, '').length, 2);
  assert.equal(filterHistory(list, '버스')[0].region, '뉴욕');
  assert.equal(filterHistory(list, '샌프란').length, 1);
});

test('용량 계산과 표시', () => {
  assert.equal(dataUrlBytes('data:image/jpeg;base64,AAAA'), 3); // base64 4글자 = 3바이트
  assert.equal(formatBytes(500), '1KB');
  assert.equal(formatBytes(300 * 1024), '300KB');
  assert.equal(formatBytes(5.2 * 1024 * 1024), '5.2MB');
});
