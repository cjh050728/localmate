// ─────────────────────────────────────────────
// AI 연결 부분 (Google Gemini API)
// ★ API 키는 서버 환경변수 GEMINI_API_KEY 에서만 읽어요. 화면(브라우저)으로는 절대 보내지 않아요.
// ─────────────────────────────────────────────
import { getCountry, CATEGORIES } from '../public/js/config.js';

const API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

// 기본 모델 (2026-11 확인: gemini-2.5-flash는 새 사용자에게 막혀서 3.5로 바꿨어요)
// 주 모델이 바쁘거나(503) 없어지면(404) 예비 모델로 한 번 더 시도해요.
export const DEFAULT_MODEL = 'gemini-3.5-flash';
export const DEFAULT_FALLBACK_MODEL = 'gemini-3.5-flash-lite';

export function getConfig() {
  return {
    apiKey: (process.env.GEMINI_API_KEY || '').trim(),
    model: (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim(),
    fallbackModel: (process.env.GEMINI_FALLBACK_MODEL || DEFAULT_FALLBACK_MODEL).trim(),
  };
}
export function isLive() {
  return Boolean(getConfig().apiKey);
}

// ── 답변 형식(JSON 스키마): AI가 항상 이 모양으로 답하도록 강제해요 ──
const PHRASE = {
  type: 'OBJECT',
  properties: {
    text: { type: 'STRING', description: '현지 언어 문장' },
    pron: { type: 'STRING', description: '한글로 쓴 실제 발음' },
    ko: { type: 'STRING', description: '한국어 뜻' },
    tone: { type: 'STRING', enum: ['정중', '일상'] },
    when: { type: 'STRING', description: '언제 쓰는 표현인지 짧게' },
    replies: {
      type: 'ARRAY',
      items: { type: 'OBJECT', properties: { text: { type: 'STRING' }, ko: { type: 'STRING' } }, required: ['text', 'ko'] },
    },
  },
  required: ['text', 'pron', 'ko', 'tone', 'when', 'replies'],
};

const ANSWER_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    category: { type: 'STRING', enum: CATEGORIES.map((c) => c.id) },
    imageAnalysis: { type: 'STRING' },
    understanding: { type: 'STRING' },
    solution: { type: 'STRING' },
    steps: { type: 'ARRAY', items: { type: 'STRING' } },
    cautions: { type: 'ARRAY', items: { type: 'STRING' } },
    askForHelp: { type: 'STRING' },
    phrases: { type: 'ARRAY', items: PHRASE },
    needsLocalCheck: { type: 'BOOLEAN' },
    localCheckNote: { type: 'STRING' },
    confidence: { type: 'STRING', enum: ['high', 'medium', 'low'] },
  },
  required: ['title', 'category', 'imageAnalysis', 'understanding', 'solution', 'steps', 'cautions', 'askForHelp', 'phrases', 'needsLocalCheck', 'localCheckNote', 'confidence'],
};

const CORRECT_SCHEMA = {
  type: 'OBJECT',
  properties: {
    inputType: { type: 'STRING', enum: ['target', 'korean'] },
    corrected: { type: 'STRING' },
    pron: { type: 'STRING' },
    ko: { type: 'STRING' },
    explanation: { type: 'STRING' },
    changes: { type: 'ARRAY', items: { type: 'STRING' } },
    alternatives: {
      type: 'ARRAY',
      items: { type: 'OBJECT', properties: { text: { type: 'STRING' }, ko: { type: 'STRING' }, tone: { type: 'STRING', enum: ['정중', '일상'] } }, required: ['text', 'ko', 'tone'] },
    },
  },
  required: ['inputType', 'corrected', 'pron', 'ko', 'explanation', 'changes', 'alternatives'],
};

// ── AI에게 주는 역할 설명(시스템 프롬프트) ──
function askSystemPrompt(country, region) {
  return `너는 해외 생활 도우미 서비스 "로컬메이트"의 AI야. 해외에서 처음 생활하는 한국인(특히 학생)을 돕는다.
사용자 위치: ${country.name} ${region}. 현지 언어: ${country.langName}. 긴급번호: ${country.emergency}.

반드시 지킬 것:
1. 모든 설명은 친근하고 쉬운 한국어로. 어려운 용어는 현지어 단어를 괄호로 함께 적어라. 예) 건조기(dryer)
2. 단순 번역이 아니라 "상황 이해 → 해결 방법 → 단계별 행동 → 주의사항 → 도움 요청 방법"을 준다.
3. 확실하지 않은 현지 정보(가격, 요금, 노선, 운영시간, 법·규정, 특정 가게 정보)는 절대 지어내지 마라.
   일반적인 경향만 말하고 "지역/가게마다 다를 수 있어요"라고 밝힌 뒤 needsLocalCheck=true, localCheckNote에 무엇을 확인해야 하는지 적어라.
4. 사진이 있으면: 보이는 글자만 번역하지 말고 그것이 무엇이고, 어떻게 쓰는지, 사용자가 지금 무엇을 하면 되는지 설명해라.
   사진에서 읽은 핵심 글자는 imageAnalysis에 원문과 뜻을 함께 적어라. 흐리거나 안 보이는 부분은 추측하지 말고 "잘 안 보여요"라고 말해라. 사진이 없으면 imageAnalysis는 빈 문자열.
5. phrases: 지금 상황에서 바로 쓸 수 있는 자연스러운 ${country.langName} 표현 3~5개. 정중/일상 표현을 섞고,
   pron은 실제 원어민 발음에 가깝게 한글로(예: Could you → 쿠쥬), replies에는 상대방이 할 법한 대답 1~2개를 뜻과 함께.
6. 다치거나 위험하거나 범죄 피해 상황이면 첫 단계에서 긴급번호(${country.emergency}) 연락을 안내해라.
7. steps는 3~7개, 각 단계는 한두 문장. cautions는 1~4개.
8. confidence: 사진이 불분명하거나 정보가 부족하면 low/medium.`;
}

function correctSystemPrompt(country) {
  return `너는 해외 생활 도우미 "로컬메이트"의 ${country.langName} 표현 코치야. 사용자는 한국인 학습자다.
- 입력이 ${country.langName} 문장이면 inputType="target": 문법과 자연스러움을 고쳐 corrected에 넣고, changes에 무엇을 왜 고쳤는지 한국어로 짧게(고칠 게 없으면 빈 배열 + 칭찬).
- 입력이 한국어면 inputType="korean": 그 말을 현지에서 자연스럽게 쓰는 ${country.langName} 문장으로 corrected에 넣어라.
- pron: corrected의 한글 발음. ko: corrected의 한국어 뜻. explanation: 쉬운 한국어 설명 1~3문장.
- alternatives: 같은 뜻의 다른 표현 2개(정중/일상 섞어서).`;
}

// ── Gemini 호출 공통 함수 ──
export async function callGemini(opts) {
  const { model, fallbackModel } = getConfig();
  try {
    return await callModel(model, opts);
  } catch (e) {
    // 주 모델이 바쁘거나(503) 없어졌으면(404) 예비 모델로 한 번만 다시 시도해요
    if (fallbackModel && fallbackModel !== model && (e.upstream === 503 || e.upstream === 404)) {
      console.warn(`[Gemini] ${model} → ${fallbackModel} 로 다시 시도 (${e.upstream})`);
      return callModel(fallbackModel, opts);
    }
    throw e;
  }
}

async function callModel(model, { system, parts, schema, tools, temperature = 0.4 }) {
  const { apiKey } = getConfig();
  if (!apiKey) throw new AiError('API 키가 설정되지 않았어요.', 503);

  const body = {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: 'user', parts }],
    generationConfig: { temperature },
  };
  if (schema) {
    body.generationConfig.responseMimeType = 'application/json';
    body.generationConfig.responseSchema = schema;
  }
  if (tools) body.tools = tools;

  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 45000);
  let res;
  try {
    res = await fetch(`${API_BASE}/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify(body),
      signal: ctrl.signal,
    });
  } catch (e) {
    throw new AiError(e.name === 'AbortError' ? 'AI 응답이 너무 오래 걸려요. 다시 시도해 주세요.' : 'AI 서버에 연결하지 못했어요.', 502);
  } finally {
    clearTimeout(timer);
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error('[Gemini error]', model, res.status, data?.error?.message);
    const fail = (msg, status) => Object.assign(new AiError(msg, status), { upstream: res.status });
    if (res.status === 429) throw fail('AI 사용량이 잠시 몰렸어요. 1분 후 다시 시도해 주세요.', 429);
    if (res.status === 503) throw fail('AI가 지금 바빠요. 잠시 후 다시 시도해 주세요.', 503);
    if (res.status === 400 || res.status === 403 || res.status === 404) throw fail('AI 설정(API 키 또는 모델 이름)을 확인해 주세요.', 502);
    throw fail('AI가 답변을 만들지 못했어요. 다시 시도해 주세요.', 502);
  }
  const cand = data.candidates?.[0];
  const text = (cand?.content?.parts || []).map((p) => p.text || '').join('').trim();
  if (!text) throw new AiError('AI가 이 요청에는 답변하지 않았어요. 질문을 조금 바꿔서 다시 시도해 주세요.', 502);
  return { text, grounding: cand.groundingMetadata };
}

export class AiError extends Error {
  constructor(message, status = 500) { super(message); this.status = status; }
}

function parseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (m) { try { return JSON.parse(m[0]); } catch { /* 아래로 */ } }
    throw new AiError('AI 답변 형식이 올바르지 않아요. 다시 시도해 주세요.', 502);
  }
}

// ── ① + ② + ③ 상황 해결 & 사진 분석 ──
export async function aiAsk({ text, image, countryCode, region, followUp }) {
  const country = getCountry(countryCode);
  const parts = [];
  let prompt = text ? `사용자 질문: ${text}` : '사용자가 사진만 보냈어. 사진 속 상황을 이해하고 필요한 도움을 줘.';
  if (followUp?.title) prompt = `이전 대화 주제: ${followUp.title}\n이전 상황 요약: ${followUp.understanding || ''}\n\n이어지는 ${prompt}`;
  parts.push({ text: prompt });
  if (image) parts.push({ inlineData: { mimeType: image.mimeType, data: image.data } });

  const { text: out } = await callGemini({ system: askSystemPrompt(country, region), parts, schema: ANSWER_SCHEMA });
  return parseJson(out);
}

// ── ③ 영어 문장 교정 / 한국어 → 현지어 ──
export async function aiCorrect({ sentence, countryCode, context }) {
  const country = getCountry(countryCode);
  const parts = [{ text: `${context ? `상황: ${context}\n` : ''}입력: ${sentence}` }];
  const { text: out } = await callGemini({ system: correctSystemPrompt(country), parts, schema: CORRECT_SCHEMA, temperature: 0.3 });
  return parseJson(out);
}

// ── ④ 지역 최신 정보 (구글 검색 근거 + 출처) ──
export async function aiLocalSearch({ query, countryCode, region }) {
  const country = getCountry(countryCode);
  const system = `너는 해외 생활 도우미 "로컬메이트"의 정보 검색 담당이야. 반드시 구글 검색 결과를 근거로 한국어로 답해라.
위치: ${country.name} ${region}.
- 검색으로 확인된 내용만 말하고, 확인되지 않으면 "확인된 정보를 찾지 못했어요"라고 말해라.
- 요금·시간·규정처럼 바뀔 수 있는 정보는 "공식 사이트에서 다시 확인하세요"라고 덧붙여라.
- 5~8문장 이내, 핵심부터. 마크다운 표나 제목은 쓰지 말고 짧은 문단과 "• " 목록만 써라.`;
  let result;
  try {
    result = await callGemini({
      system,
      parts: [{ text: query }],
      tools: [{ google_search: {} }],
      temperature: 0.2,
    });
  } catch (e) {
    // 무료 요금제에서는 구글 검색 기능 사용량이 0이거나 금방 차요 (2026-11 확인) → 지어내지 않고 솔직하게 안내
    if (e.upstream === 429) {
      return { available: false, answer: '', sources: [], verified: false, reason: 'quota',
        message: '지금은 지역 최신 정보 검색 사용량이 다 찼어요(무료 요금제 한도). 생활 가이드를 보거나 AI에게 질문해 주세요. 요금·시간은 공식 사이트에서 확인해 주세요.' };
    }
    throw e;
  }
  const { text, grounding } = result;
  const seen = new Set();
  const sources = (grounding?.groundingChunks || [])
    .map((c) => c.web)
    .filter((w) => w?.uri && !seen.has(w.uri) && seen.add(w.uri))
    .slice(0, 6)
    .map((w) => ({ title: w.title || '출처', url: w.uri }));
  return { available: true, answer: text, sources, verified: sources.length > 0 };
}
