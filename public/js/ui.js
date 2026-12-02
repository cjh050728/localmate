// ─────────────────────────────────────────────
// 여러 화면에서 같이 쓰는 작은 화면 조각들
// ─────────────────────────────────────────────
import { esc } from './utils.js';
import { icon } from './icons.js';
import { getCountry, getCategory } from './config.js';

const MODE_INFO = {
  loading: { label: '확인 중', cls: 'badge-muted', desc: '' },
  live: { label: '실제 AI', cls: 'badge-live', desc: '실제 AI가 답변해요.' },
  test: { label: '테스트 모드', cls: 'badge-test', desc: 'API 키가 없어서 미리 준비된 예시 답변만 나와요. 실제 AI 분석이 아니에요.' },
  demo: { label: '데모 모드', cls: 'badge-test', desc: '서버 없이 화면만 열려 있어요. 미리 준비된 예시 답변만 나와요.' },
};

export function modeInfo(mode) {
  return MODE_INFO[mode] || MODE_INFO.loading;
}

// 화면 오른쪽 위에 항상 보이는 모드 표시
export function modeBadge(mode) {
  const m = modeInfo(mode);
  return `<span class="badge ${m.cls}" data-mode-badge title="${esc(m.desc)}"><span class="dot"></span>${esc(m.label)}</span>`;
}

// 테스트/데모 모드일 때 답변 위에 띄우는 안내
export function mockNotice(mode) {
  if (mode === 'live') return '';
  const m = modeInfo(mode);
  return `<div class="notice notice-warn" role="note">${icon('alert')}<div><strong>${esc(m.label)} 예시 답변이에요.</strong><br>${esc(m.desc)}</div></div>`;
}

export function locationLabel(settings) {
  const c = getCountry(settings.country);
  return `${c.flag} ${c.name} · ${settings.region}`;
}

export function categoryChip(id) {
  const cat = getCategory(id);
  return `<span class="chip chip-static">${icon(cat.icon)}${esc(cat.name)}</span>`;
}

export function emptyState({ iconName = 'sparkle', title, desc = '', action = '' }) {
  return `<div class="empty">
    <div class="empty-icon">${icon(iconName)}</div>
    <p class="empty-title">${esc(title)}</p>
    ${desc ? `<p class="empty-desc">${esc(desc)}</p>` : ''}
    ${action}
  </div>`;
}

// 아직 만들지 않은 기능을 "완성된 것처럼" 보이지 않게 솔직하게 알려주는 표시
export function comingSoon(text) {
  return `<span class="soon">${esc(text)}</span>`;
}

// ── 토스트: 화면 아래에 잠깐 뜨는 알림 (실행취소 버튼도 넣을 수 있어요) ──
let toastTimer = null;
export function toast(message, { actionLabel, onAction, duration = 3500 } = {}) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  clearTimeout(toastTimer);
  root.innerHTML = `<div class="toast" role="status">
    <span>${esc(message)}</span>
    ${actionLabel ? `<button type="button" class="toast-action">${esc(actionLabel)}</button>` : ''}
  </div>`;
  const close = () => { root.innerHTML = ''; };
  root.querySelector('.toast-action')?.addEventListener('click', () => { close(); onAction?.(); });
  toastTimer = setTimeout(close, duration);
}
