// ─────────────────────────────────────────────
// 서버와 이야기하는 부분
// - live : 서버에 API 키가 있어요 → 진짜 AI 답변
// - test : 서버는 켜져 있지만 API 키가 없어요 → 서버가 예시 답변을 줘요
// - demo : 서버 없이 화면 파일만 열었어요 → 브라우저가 mock.js 예시 답변을 직접 써요
// ★ API 키는 여기 없어요. 화면 코드는 서버의 /api/... 주소만 불러요.
// ─────────────────────────────────────────────
import { mockAsk, mockCorrect, mockLocalSearch } from './mock.js';
import { state } from './state.js';

export async function loadStatus() {
  try {
    const res = await fetch('/api/status', { cache: 'no-store' });
    if (!res.ok) throw new Error('status ' + res.status);
    const data = await res.json();
    if (data.mode !== 'live' && data.mode !== 'test') throw new Error('bad status');
    return { mode: data.mode, model: data.model || null };
  } catch {
    return { mode: 'demo', model: null };
  }
}

async function post(path, body) {
  let res;
  try {
    res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error('인터넷 연결을 확인해 주세요. 서버에 연결하지 못했어요.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || '문제가 생겼어요. 잠시 후 다시 시도해 주세요.');
  return data;
}

// 데모 모드에서도 진짜처럼 "기다리는 느낌"을 조금 줘요 (로딩 화면 확인용)
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export async function ask(body) {
  if (state.mode === 'demo') { await wait(600); return { mode: 'demo', answer: mockAsk(body) }; }
  return post('/api/ask', body);
}

export async function correct(body) {
  if (state.mode === 'demo') { await wait(400); return { mode: 'demo', result: mockCorrect(body) }; }
  return post('/api/correct', body);
}

export async function localSearch(body) {
  if (state.mode === 'demo') return { mode: 'demo', result: mockLocalSearch(body) };
  return post('/api/local-search', body);
}
