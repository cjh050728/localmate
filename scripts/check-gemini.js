// ─────────────────────────────────────────────
// Gemini 연결 확인 도구 — 실행: `node scripts/check-gemini.js`
// 1) .env에 API 키가 있는지  2) 내 키로 쓸 수 있는 Flash 모델 목록  3) 실제로 짧게 한 번 불러 보기
// ★ API 키는 화면에 절대 출력하지 않아요.
// ★ 아주 짧은 요청(답 몇 글자)을 몇 번 보내요. 무료 사용량을 아주 조금 써요.
// ─────────────────────────────────────────────
try { process.loadEnvFile(); } catch { /* .env 없음 */ }

const BASE = 'https://generativelanguage.googleapis.com/v1beta';
const key = (process.env.GEMINI_API_KEY || '').trim();
const configured = (process.env.GEMINI_MODEL || 'gemini-3.5-flash').trim();

if (!key) {
  console.log('❌ .env 파일에 GEMINI_API_KEY가 없어요. (파일 이름이 .env 인지, 키를 = 뒤에 붙였는지 확인해 주세요)');
  process.exit(1);
}
console.log(`🔑 키를 찾았어요 (${key.length}글자)`);
console.log(`⚙️  지금 설정된 모델: ${configured}\n`);

const headers = { 'x-goog-api-key': key, 'Content-Type': 'application/json' };

// 짧게 한 번 불러 보기
async function tryModel(model) {
  const res = await fetch(`${BASE}/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Reply with just: OK' }] }], generationConfig: { maxOutputTokens: 20 } }),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, message: data?.error?.message?.split('\n')[0]?.slice(0, 120) || '' };
}

// 1) 내 키로 보이는 모델 목록
const listRes = await fetch(`${BASE}/models?pageSize=1000`, { headers });
const list = await listRes.json().catch(() => ({}));
if (!listRes.ok) {
  console.log(`❌ 모델 목록을 못 받았어요 (${listRes.status}) ${list?.error?.message || ''}`);
  console.log('   → 키를 잘못 붙였거나, 키가 아직 활성화되지 않았을 수 있어요.');
  process.exit(1);
}
const flash = (list.models || [])
  .filter((m) => (m.supportedGenerationMethods || []).includes('generateContent'))
  .map((m) => m.name.replace(/^models\//, ''))
  .filter((n) => /flash/i.test(n) && !/(image|tts|audio|live|embedding|preview|exp)/i.test(n));
console.log('📋 내 키로 보이는 Flash 모델(정식 버전):');
console.log('   ' + (flash.length ? flash.join(', ') : '(없음)') + '\n');

// 2) 설정된 모델 + 목록의 Flash 모델을 실제로 불러 보기
const toTry = [...new Set([configured, ...flash])].slice(0, 6);
for (const model of toTry) {
  const r = await tryModel(model);
  console.log(`${r.ok ? '✅' : '❌'} ${model}${r.ok ? ' — 사용 가능' : ` — 안 됨 (${r.status}) ${r.message}`}`);
}
