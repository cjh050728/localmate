// ─────────────────────────────────────────────
// 표현 카드 아래 버튼 3개: 🔊 듣기 · 크게 보기 · 저장
// 답변 화면, 영어 연습 화면, 보관함에서 같이 써요.
//
// 사용법
//   1) 화면 HTML에:   phraseActions('p0', 표현)        → 버튼 HTML
//   2) mount에서:     bindPhraseActions(감쌀 요소, (ref) => 표현)
//   표현 모양: { text, pron, ko, tone, when, replies, lang, country, source: { label, href } }
// ─────────────────────────────────────────────
import { saved, savedKey } from './store.js';
import { speak, stopSpeaking, canSpeak } from './speech.js';
import { esc } from './utils.js';
import { icon } from './icons.js';
import { toast } from './ui.js';

const keyOf = (p) => savedKey.phrase(p.lang, p.text);

function saveBtnInner(isSaved) {
  return `${icon('bookmark')}<span>${isSaved ? '저장됨' : '저장'}</span>`;
}

export function phraseActions(ref, p, { big = true } = {}) {
  const isSaved = saved.has(keyOf(p));
  return `<div class="phrase-actions">
    <button type="button" class="pa-btn" data-act="speak" data-ref="${esc(ref)}" ${canSpeak() ? '' : 'disabled title="이 브라우저는 소리 듣기를 지원하지 않아요"'}>${icon('volume')}<span>듣기</span></button>
    ${big ? `<button type="button" class="pa-btn" data-act="big" data-ref="${esc(ref)}">${icon('expand')}<span>크게 보기</span></button>` : ''}
    <button type="button" class="pa-btn pa-save" data-act="save" data-ref="${esc(ref)}" data-key="${esc(keyOf(p))}" aria-pressed="${isSaved}">${saveBtnInner(isSaved)}</button>
  </div>`;
}

// 같은 표현의 저장 버튼이 화면에 여러 개 있어도 모두 같은 상태로 맞춰요.
function syncSaveButtons(scope, key) {
  const isSaved = saved.has(key);
  scope.querySelectorAll('[data-act="save"]').forEach((b) => {
    if (b.dataset.key !== key) return;
    b.setAttribute('aria-pressed', String(isSaved));
    b.innerHTML = saveBtnInner(isSaved);
  });
}

function playSound(p, btn) {
  const result = speak(p.text, p.lang, { onEnd: () => btn?.classList.remove('is-speaking') });
  if (typeof result === 'string' && result !== 'no-voice') { toast(result); return; }
  btn?.classList.add('is-speaking');
  if (result === 'no-voice') toast('이 기기에 이 언어 목소리가 없어서 발음이 어색할 수 있어요.');
}

// onChange: 저장 상태가 바뀔 때마다 불러요 (보관함 화면이 목록을 새로 그릴 때 써요)
export function toggleSave(p, scope, onChange) {
  const key = keyOf(p);
  if (saved.has(key)) {
    const res = saved.removeByKey(key);
    syncSaveButtons(scope, key);
    onChange?.();
    toast('저장을 취소했어요', {
      actionLabel: '실행취소',
      onAction: () => { saved.restore(res.removed, res.index); syncSaveButtons(scope, key); onChange?.(); },
    });
    return;
  }
  const entry = saved.add({
    key, type: 'phrase',
    text: p.text, pron: p.pron || '', ko: p.ko || '', tone: p.tone || '', when: p.when || '',
    replies: Array.isArray(p.replies) ? p.replies : [],
    lang: p.lang, country: p.country, category: p.category || '', source: p.source || null,
  });
  if (!entry) { toast('저장 공간이 부족해서 저장하지 못했어요.'); return; }
  syncSaveButtons(scope, key);
  onChange?.();
  toast('보관함에 저장했어요', { actionLabel: '보관함 보기', onAction: () => { location.hash = '#/saved?tab=phrase'; } });
}

export function bindPhraseActions(scope, lookup, { onSaveChange } = {}) {
  scope.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn || !scope.contains(btn)) return;
    const p = lookup(btn.dataset.ref);
    if (!p) return;
    if (btn.dataset.act === 'speak') playSound(p, btn);
    else if (btn.dataset.act === 'big') openBigView(p);
    else if (btn.dataset.act === 'save') toggleSave(p, scope, onSaveChange);
  });
}

// ── 크게 보기: 직원에게 폰 화면을 그대로 보여 줄 수 있게 표현을 화면 가득 크게 띄워요 ──
export function openBigView(p) {
  const opener = document.activeElement;
  const el = document.createElement('div');
  el.className = 'bigview';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', '표현 크게 보기');
  el.innerHTML = `
    <div class="bigview-top">
      <span class="bigview-hint">${icon('eye')}이 화면을 상대방에게 보여 주세요</span>
      <button type="button" class="icon-btn bigview-close" aria-label="닫기">${icon('x')}</button>
    </div>
    <div class="bigview-body">
      <p class="bigview-text" lang="${esc(p.lang)}">${esc(p.text)}</p>
      ${p.ko ? `<p class="bigview-ko">${esc(p.ko)}</p>` : ''}
    </div>
    <div class="bigview-bottom">
      <button type="button" class="btn btn-primary btn-lg" data-big-speak ${canSpeak() ? '' : 'disabled'}>${icon('volume')}소리로 들려주기</button>
    </div>`;

  const close = () => {
    stopSpeaking();
    document.removeEventListener('keydown', onKey);
    window.removeEventListener('hashchange', close);
    el.remove();
    document.body.classList.remove('no-scroll');
    opener?.focus?.({ preventScroll: true });
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };

  el.querySelector('.bigview-close').addEventListener('click', close);
  el.querySelector('[data-big-speak]').addEventListener('click', (e) => playSound(p, e.currentTarget));
  document.addEventListener('keydown', onKey);
  window.addEventListener('hashchange', close);

  document.body.appendChild(el);
  document.body.classList.add('no-scroll');
  el.querySelector('.bigview-close').focus();
}
