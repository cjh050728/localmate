// ─────────────────────────────────────────────
// API 요청 처리 — 입력값 검사 → (키가 있으면) 실제 AI / (없으면) 테스트 모드
// 로컬 서버(server.js)와 Vercel(api 폴더)이 같은 코드를 함께 사용해요.
// ─────────────────────────────────────────────
import { aiAsk, aiCorrect, aiLocalSearch, isLive, getConfig, AiError } from './ai.js';
import { mockAsk, mockCorrect, mockLocalSearch } from '../public/js/mock.js';
import { COUNTRIES } from '../public/js/config.js';

const MAX_TEXT = 1000;
const MAX_IMAGE_BYTES = 6 * 1024 * 1024; // 6MB

function bad(message) { return { status: 400, json: { error: message } }; }

function cleanLocation(body) {
  const countryCode = COUNTRIES.some((c) => c.code === body.country) ? body.country : 'US';
  const region = String(body.region || '').slice(0, 40);
  return { countryCode, region };
}

function parseImage(dataUrl) {
  if (!dataUrl) return null;
  const m = /^data:(image\/(?:jpeg|png|webp|heic|heif));base64,([A-Za-z0-9+/=]+)$/.exec(String(dataUrl));
  if (!m) throw new AiError('지원하지 않는 이미지 형식이에요. JPG나 PNG로 올려 주세요.', 400);
  if (m[2].length * 0.75 > MAX_IMAGE_BYTES) throw new AiError('사진 용량이 너무 커요. (최대 6MB)', 400);
  return { mimeType: m[1], data: m[2] };
}

async function run(fn) {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof AiError) return { status: e.status, json: { error: e.message } };
    console.error(e);
    return { status: 500, json: { error: '서버에서 문제가 생겼어요. 잠시 후 다시 시도해 주세요.' } };
  }
}

export function handleStatus() {
  return { status: 200, json: { mode: isLive() ? 'live' : 'test', model: isLive() ? getConfig().model : null } };
}

export function handleAsk(body = {}) {
  return run(async () => {
    const text = String(body.text || '').trim().slice(0, MAX_TEXT);
    const image = parseImage(body.image);
    if (!text && !image) return bad('질문을 입력하거나 사진을 올려 주세요.');
    const loc = cleanLocation(body);
    const followUp = body.followUp && typeof body.followUp === 'object'
      ? { title: String(body.followUp.title || '').slice(0, 100), understanding: String(body.followUp.understanding || '').slice(0, 500) }
      : null;

    if (!isLive()) return { status: 200, json: { mode: 'test', answer: mockAsk({ text, image }) } };
    const answer = await aiAsk({ text, image, ...loc, followUp });
    return { status: 200, json: { mode: 'live', answer } };
  });
}

export function handleCorrect(body = {}) {
  return run(async () => {
    const sentence = String(body.sentence || '').trim().slice(0, 300);
    if (!sentence) return bad('연습할 문장을 입력해 주세요.');
    const loc = cleanLocation(body);
    const context = String(body.context || '').slice(0, 200);
    if (!isLive()) return { status: 200, json: { mode: 'test', result: mockCorrect({ sentence }) } };
    const result = await aiCorrect({ sentence, context, ...loc });
    return { status: 200, json: { mode: 'live', result } };
  });
}

export function handleLocalSearch(body = {}) {
  return run(async () => {
    const query = String(body.query || '').trim().slice(0, 200);
    if (!query) return bad('찾고 싶은 내용을 입력해 주세요.');
    const loc = cleanLocation(body);
    if (!isLive()) return { status: 200, json: { mode: 'test', result: mockLocalSearch() } };
    const result = await aiLocalSearch({ query, ...loc });
    return { status: 200, json: { mode: 'live', result: { ...result, checkedAt: new Date().toISOString() } } };
  });
}
