// ─────────────────────────────────────────────
// 저장소 — 설정과 질문 기록을 브라우저(localStorage)에 저장해요.
// ★ 이 기기·이 브라우저에만 저장돼요. 다른 폰이나 컴퓨터에서는 보이지 않아요.
//   (나중에 로그인 + DB로 바꾸면 이 파일만 고치면 돼요)
// ─────────────────────────────────────────────
import { DEFAULT_SETTINGS, COUNTRIES } from './config.js';
import { uid } from './utils.js';

const KEYS = { settings: 'localmate.settings', history: 'localmate.history', saved: 'localmate.saved' };
const MAX_HISTORY = 50;

// 사생활 보호 모드 등에서는 localStorage가 막혀 있을 수 있어서 항상 try로 감싸요.
function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

// ── 국가·지역 설정 ──
export const settings = {
  get() {
    const s = { ...DEFAULT_SETTINGS, ...read(KEYS.settings, {}) };
    const country = COUNTRIES.find((c) => c.code === s.country) || COUNTRIES[0];
    if (!country.regions.includes(s.region)) s.region = country.regions[0];
    return { country: country.code, region: s.region };
  },
  set(patch) {
    const next = { ...this.get(), ...patch };
    write(KEYS.settings, next);
    return this.get();
  },
};

// ── 질문 기록 ──
// 항목 모양: { id, createdAt, question, country, region, mode, answer, followUpOf }
export const history = {
  list() {
    const list = read(KEYS.history, []);
    return Array.isArray(list) ? list : [];
  },
  get(id) {
    return this.list().find((h) => h.id === id) || null;
  },
  add(item) {
    const entry = { id: uid(), createdAt: Date.now(), ...item };
    const list = [entry, ...this.list()].slice(0, MAX_HISTORY);
    // 저장 공간이 꽉 차면 오래된 기록부터 줄여서 다시 시도해요.
    let saved = write(KEYS.history, list);
    for (let n = list.length - 5; !saved && n > 0; n -= 5) saved = write(KEYS.history, list.slice(0, n));
    return { entry, saved };
  },
  remove(id) {
    const list = this.list();
    const index = list.findIndex((h) => h.id === id);
    if (index < 0) return null;
    const [removed] = list.splice(index, 1);
    write(KEYS.history, list);
    return { removed, index };
  },
  restore(item, index) {
    const list = this.list();
    list.splice(Math.min(index, list.length), 0, item);
    write(KEYS.history, list);
  },
  clear() {
    write(KEYS.history, []);
  },
};

// ── 보관함 ──
// 항목 모양: { id, key, type: 'answer'|'phrase'|'guide', savedAt, ...내용 }
//   key는 "같은 것을 두 번 저장하지 않게" 구분하는 이름표예요. (예: 'phrase:en-US:Thank you')
//   답변은 기록(최대 50개)에서 지워져도 다시 볼 수 있게 내용 전체를 복사해서 저장해요.
export const saved = {
  list() {
    const list = read(KEYS.saved, []);
    return Array.isArray(list) ? list : [];
  },
  has(key) {
    return this.list().some((s) => s.key === key);
  },
  getByKey(key) {
    return this.list().find((s) => s.key === key) || null;
  },
  // 저장 성공하면 항목을, 저장 공간이 꽉 찼으면 null을 돌려줘요.
  add(item) {
    const list = this.list();
    const existing = list.find((s) => s.key === item.key);
    if (existing) return existing;
    const entry = { id: uid(), savedAt: Date.now(), ...item };
    return write(KEYS.saved, [entry, ...list]) ? entry : null;
  },
  removeByKey(key) {
    const list = this.list();
    const index = list.findIndex((s) => s.key === key);
    if (index < 0) return null;
    const [removed] = list.splice(index, 1);
    write(KEYS.saved, list);
    return { removed, index };
  },
  restore(item, index) {
    const list = this.list().filter((s) => s.key !== item.key);
    list.splice(Math.min(index, list.length), 0, item);
    write(KEYS.saved, list);
  },
};

// 보관함 목록 고르기: 종류(tab) · 카테고리(cat) · 검색어(query)
//   검색은 띄어쓰기·대소문자를 무시하고, 여러 단어를 쓰면 모두 들어 있는 것만 보여 줘요.
//   카테고리가 없는 항목(영어 연습에서 저장한 표현 등)은 카테고리를 고르면 빠져요.
export function filterSaved(list, { tab = 'all', cat = '', query = '' } = {}) {
  const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
  const words = String(query).toLowerCase().split(/\s+/).map(norm).filter(Boolean);
  return list.filter((s) => {
    if (tab !== 'all' && s.type !== tab) return false;
    if (cat && s.category !== cat) return false;
    if (!words.length) return true;
    const hay = norm([s.title, s.text, s.ko, s.pron, s.when, s.question, s.summary, s.region, s.source?.label].join(' '));
    return words.every((w) => hay.includes(w));
  });
}

// 저장 이름표 만들기 (화면 여러 곳에서 같은 규칙을 쓰려고 여기 모아 뒀어요)
export const savedKey = {
  answer: (historyId) => `answer:${historyId}`,
  phrase: (lang, text) => `phrase:${lang}:${String(text || '').trim().toLowerCase()}`,
};
