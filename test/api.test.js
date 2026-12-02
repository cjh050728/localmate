// 서버 API 테스트 — 실행: `npm test`
// ★ API 키 없이(테스트 모드) 돌아가요. 실제 Gemini를 부르지 않아서 비용이 들지 않아요.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

delete process.env.GEMINI_API_KEY; // 혹시 키가 있어도 테스트 모드로
const { handleStatus, handleAsk, handleCorrect, handleLocalSearch } = await import('../lib/handlers.js');

// ── 1) 요청 처리 함수 (서버 없이 바로) ──
test('상태: 키가 없으면 test 모드', () => {
  assert.deepEqual(handleStatus().json, { mode: 'test', model: null });
});

test('질문: 예시 답변의 모양이 화면이 기대하는 모양과 같아요', async () => {
  const r = await handleAsk({ text: '코인 세탁기 어떻게 써요?', country: 'US', region: '샌프란시스코' });
  assert.equal(r.status, 200);
  assert.equal(r.json.mode, 'test');
  const a = r.json.answer;
  for (const k of ['title', 'category', 'understanding', 'solution']) assert.ok(a[k], `${k} 없음`);
  assert.ok(Array.isArray(a.steps) && Array.isArray(a.cautions) && a.phrases.length > 0);
  for (const p of a.phrases) assert.ok(p.text && p.ko && Array.isArray(p.replies));
});

test('질문: 잘못된 입력은 친절한 오류(400)', async () => {
  assert.equal((await handleAsk({})).status, 400);
  assert.equal((await handleAsk({ text: '   ' })).status, 400);
  const badImg = await handleAsk({ text: 'x', image: 'data:text/html;base64,PHNjcmlwdD4=' });
  assert.equal(badImg.status, 400);
  assert.match(badImg.json.error, /이미지/);
});

test('질문: 사진만 보내도 돼요 / 모르는 나라는 미국으로', async () => {
  const onlyPhoto = await handleAsk({ image: 'data:image/jpeg;base64,/9j/4AAQ', country: 'XX' });
  assert.equal(onlyPhoto.status, 200);
});

test('영어 연습: 정상 / 빈 문장', async () => {
  const ok = await handleCorrect({ sentence: 'can i get a refund this?', country: 'US' });
  assert.equal(ok.status, 200);
  assert.ok(ok.json.result.corrected);
  assert.equal((await handleCorrect({ sentence: '' })).status, 400);
});

test('지역 검색: 테스트 모드에서는 결과를 지어내지 않아요', async () => {
  const r = await handleLocalSearch({ query: '샌프란시스코 버스 요금', country: 'US', region: '샌프란시스코' });
  assert.equal(r.status, 200);
  assert.equal(r.json.result.available, false);
  assert.equal(r.json.result.sources.length, 0);
  assert.equal((await handleLocalSearch({ query: '' })).status, 400);
});

// ── 2) 진짜 서버를 잠깐 켜서 주소로 요청해 보기 ──
const PORT = 3999;
const BASE = `http://localhost:${PORT}`;
let server;

before(async () => {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const env = { ...process.env, PORT: String(PORT), LOCALMATE_NO_ENV_FILE: '1' }; // .env의 진짜 키를 읽지 않게
  delete env.GEMINI_API_KEY;
  server = spawn(process.execPath, ['server.js'], { cwd: root, env, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('서버가 켜지지 않았어요')), 5000);
    server.stdout.on('data', (d) => { if (String(d).includes('실행 중')) { clearTimeout(t); resolve(); } });
    server.on('exit', (code) => reject(new Error('서버가 꺼졌어요: ' + code)));
  });
});
after(() => server?.kill());

const post = (p, body, raw) => fetch(BASE + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: raw ?? JSON.stringify(body) });

test('서버: 화면 파일과 모르는 주소', async () => {
  const home = await fetch(BASE + '/');
  assert.equal(home.status, 200);
  assert.match(await home.text(), /로컬메이트/);
  assert.match((await fetch(BASE + '/js/app.js')).headers.get('content-type'), /javascript/);
  assert.equal((await fetch(BASE + '/api/nope')).status, 404);
  assert.equal((await fetch(BASE + '/api/ask')).status, 405); // GET은 안 돼요
});

test('서버: API 요청과 깨진 데이터', async () => {
  const r = await post('/api/ask', { text: '버스를 잘못 탔어요', country: 'US', region: '뉴욕' });
  assert.equal(r.status, 200);
  assert.equal((await r.json()).mode, 'test');
  assert.equal((await post('/api/ask', null, '{깨진 json')).status, 400);
});

test('서버: 이상한 주소를 보내도 꺼지지 않아요', async () => {
  const bad = await fetch(BASE + '/%E0%A4%A'); // 잘못된 % 글자
  assert.ok([400, 404].includes(bad.status));
  const sneaky = await fetch(BASE + '/..%2f..%2fserver.js'); // public 폴더 밖 파일 훔쳐보기 시도
  assert.doesNotMatch(await sneaky.text(), /createServer/);
  assert.equal((await fetch(BASE + '/api/status')).status, 200); // 서버가 아직 살아 있어요
});
