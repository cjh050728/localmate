// 질문 기록 화면 (#/history) — 검색, 하나씩 삭제(실행취소), 전체 삭제
import { getCountry } from '../config.js';
import { history } from '../store.js';
import { esc, timeAgo, truncate } from '../utils.js';
import { icon } from '../icons.js';
import { emptyState, toast } from '../ui.js';

export const title = '질문 기록';
export const back = '#/';

// 질문 내용·답변 제목·지역에서 찾아요 (띄어쓰기·대소문자 무시)
export function filterHistory(list, query = '') {
  const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');
  const words = String(query).toLowerCase().split(/\s+/).map(norm).filter(Boolean);
  if (!words.length) return list;
  return list.filter((h) => {
    const hay = norm([h.question, h.answer?.title, h.region].join(' '));
    return words.every((w) => hay.includes(w));
  });
}

function row(h) {
  const c = getCountry(h.country);
  return `<li class="list-item">
    <a class="list-row" href="#/answer/${esc(h.id)}">
      ${h.thumb ? `<img class="list-thumb" src="${esc(h.thumb)}" alt="">` : ''}
      <span class="list-main">
        <span class="list-title">${esc(truncate(h.answer?.title || h.question, 42))}</span>
        <span class="list-sub">${esc(truncate(h.question || '사진 질문', 38))}</span>
        <span class="list-sub">${esc(c.flag)} ${esc(h.region)} · ${esc(timeAgo(h.createdAt))}${h.mode !== 'live' ? ' · 예시 답변' : ''}</span>
      </span>
    </a>
    <button type="button" class="icon-btn" data-delete="${esc(h.id)}" aria-label="이 기록 삭제">${icon('trash')}</button>
  </li>`;
}

function renderList(query) {
  const all = history.list();
  const list = filterHistory(all, query);
  if (!list.length) {
    return emptyState({ iconName: 'search', title: `"${query.trim()}"에 맞는 기록이 없어요`, desc: '다른 단어로 검색해 보세요.' });
  }
  return `<p class="muted small">${query.trim() ? `${all.length}개 중 ${list.length}개` : `최근 ${all.length}개`} · 이 기기에만 저장돼요</p>
    <ul class="list-card">${list.map(row).join('')}</ul>`;
}

export function render() {
  if (!history.list().length) {
    return emptyState({
      iconName: 'clock',
      title: '아직 질문 기록이 없어요',
      desc: '질문하면 여기에 자동으로 기록돼요. 기록은 이 기기에만 저장돼요.',
      action: `<a class="btn btn-primary" href="#/ask">${icon('chat')}질문하러 가기</a>`,
    });
  }
  return `
  <label class="search-box">
    ${icon('search')}
    <input type="search" id="history-search" placeholder="기록 검색  예) 세탁, 버스" aria-label="질문 기록 검색">
  </label>
  <div class="section-head"><span class="hint">질문을 누르면 그때 받은 답변이 다시 열려요.</span>
    <button type="button" class="link-btn danger" id="clear-all">전체 삭제</button></div>
  <div id="history-list" class="stack">${renderList('')}</div>`;
}

export function mount(root, ctx) {
  const search = root.querySelector('#history-search');
  const listEl = root.querySelector('#history-list');
  if (!search || !listEl) return; // 기록이 없을 때

  const refresh = () => {
    if (!history.list().length) { ctx.rerender(); return; }
    listEl.innerHTML = renderList(search.value);
  };
  search.addEventListener('input', refresh);

  listEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-delete]');
    if (!btn) return;
    const result = history.remove(btn.dataset.delete);
    if (!result) return;
    refresh();
    toast('기록을 삭제했어요', {
      actionLabel: '실행취소',
      onAction: () => {
        history.restore(result.removed, result.index);
        if (location.hash === '#/history') { if (root.querySelector('#history-list')) refresh(); else ctx.rerender(); }
      },
    });
  });

  root.querySelector('#clear-all')?.addEventListener('click', () => {
    if (!confirm('질문 기록을 모두 지울까요? 되돌릴 수 없어요.\n(보관함에 저장한 답변은 그대로 남아요)')) return;
    history.clear();
    ctx.rerender();
    toast('기록을 모두 지웠어요');
  });
}
