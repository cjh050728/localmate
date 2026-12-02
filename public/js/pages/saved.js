// 보관함 화면 — 탭(전체/답변/영어 표현/생활 정보) · 검색 · 카테고리 칩 · 삭제(실행취소)
// 저장한 내용은 이 기기(브라우저)에만 저장돼요.
import { saved, filterSaved } from '../store.js';
import { CATEGORIES, getCountry, getCategory } from '../config.js';
import { esc, timeAgo } from '../utils.js';
import { icon } from '../icons.js';
import { emptyState, toast } from '../ui.js';
import { phraseActions, bindPhraseActions } from '../phrase-actions.js';

export const title = '보관함';

const TABS = [
  { id: 'all', label: '전체' },
  { id: 'answer', label: '답변' },
  { id: 'phrase', label: '영어 표현' },
  { id: 'guide', label: '생활 정보' },
];

function currentTab(ctx) {
  return TABS.some((t) => t.id === ctx.query.tab) ? ctx.query.tab : 'all';
}

// ── 화면 조각들 ──
function renderTabs(tab) {
  const all = saved.list();
  const count = (id) => (id === 'all' ? all.length : all.filter((s) => s.type === id).length);
  return TABS.map((t) => `<a role="tab" aria-selected="${t.id === tab}" class="tab ${t.id === tab ? 'tab-active' : ''}"
    href="#/saved${t.id === 'all' ? '' : '?tab=' + t.id}">${esc(t.label)} <span class="tab-count">${count(t.id)}</span></a>`).join('');
}

// 지금 탭에 있는 항목의 카테고리만 칩으로 보여 줘요 (없는 카테고리 칩은 숨겨요)
function renderChips(tab, cat) {
  const used = new Set(filterSaved(saved.list(), { tab }).map((s) => s.category).filter(Boolean));
  const cats = CATEGORIES.filter((c) => used.has(c.id));
  if (!cats.length) return '';
  return `<button type="button" class="chip ${cat ? '' : 'chip-active'}" data-cat="">전체</button>
    ${cats.map((c) => `<button type="button" class="chip ${c.id === cat ? 'chip-active' : ''}" data-cat="${esc(c.id)}">${icon(c.icon)}${esc(c.name)}</button>`).join('')}`;
}

function deleteBtn(s, label) {
  return `<button type="button" class="icon-btn" data-del="${esc(s.key)}" aria-label="${esc(label)} 보관함에서 삭제">${icon('trash')}</button>`;
}

function answerRow(s) {
  const c = getCountry(s.country);
  return `<li class="list-item"><a class="list-row" href="#/answer/${esc(s.refId)}">
    ${s.thumb ? `<img class="list-thumb" src="${esc(s.thumb)}" alt="">` : `<span class="list-icon">${icon('chat')}</span>`}
    <span class="list-main">
      <span class="list-title">${esc(s.title)}</span>
      <span class="list-sub">${esc(c.flag)} ${esc(s.region || c.name)} · ${esc(timeAgo(s.savedAt))} 저장</span>
    </span>
  </a>${deleteBtn(s, s.title)}</li>`;
}

function guideRow(s) {
  const cat = getCategory(s.category);
  return `<li class="list-item"><a class="list-row" href="#/info/${esc(s.guideId)}">
    <span class="list-icon">${icon(cat.icon)}</span>
    <span class="list-main">
      <span class="list-title">${esc(s.title)}</span>
      <span class="list-sub">${esc(cat.name)} · ${esc(timeAgo(s.savedAt))} 저장</span>
    </span>
  </a>${deleteBtn(s, s.title)}</li>`;
}

// 표현 카드 — 출처 링크는 앱 안 주소(#/...)일 때만 보여 줘요 (저장 데이터가 조작돼도 javascript: 링크가 생기지 않게)
function phraseCard(s) {
  return `<article class="phrase">
    <div class="phrase-meta">
      ${s.tone ? `<span class="tone">${esc(s.tone)}</span>` : ''}
      <span class="phrase-when">${esc(s.when)}</span>
    </div>
    <p class="phrase-text" lang="${esc(s.lang)}">${esc(s.text)}</p>
    ${s.pron ? `<p class="phrase-pron">${esc(s.pron)}</p>` : ''}
    ${s.ko ? `<p class="phrase-ko">${esc(s.ko)}</p>` : ''}
    ${/^#\/[\w\-/?=&%.]*$/.test(String(s.source?.href || '')) ? `<a class="phrase-source" href="${esc(s.source.href)}">${icon('chevron')}${esc(s.source.label)}</a>` : ''}
    ${phraseActions(s.key, s)}
  </article>`;
}

function renderList(tab, cat, query) {
  const all = saved.list();
  if (!all.length) {
    return emptyState({
      iconName: 'bookmark',
      title: '아직 저장한 항목이 없어요',
      desc: 'AI 답변·영어 연습·생활 가이드 화면에서 노란 저장 버튼을 누르면 여기에 모여요.',
      action: `<a class="btn btn-outline" href="#/history">${icon('clock')}질문 기록 보기</a>`,
    });
  }
  const items = filterSaved(all, { tab, cat, query });
  if (!items.length) {
    const q = query.trim();
    return emptyState({
      iconName: q ? 'search' : 'bookmark',
      title: q ? `"${q}"에 맞는 저장 항목이 없어요` : '이 탭에는 저장한 항목이 없어요',
      desc: q ? '다른 단어로 검색하거나, 탭·카테고리를 "전체"로 바꿔 보세요.' : '다른 탭에서 저장한 내용을 확인해 보세요.',
    });
  }
  const answers = items.filter((s) => s.type === 'answer');
  const guides = items.filter((s) => s.type === 'guide');
  const phrases = items.filter((s) => s.type === 'phrase');
  return `
    ${answers.length ? `<section class="section">
      <div class="section-head"><h2>저장한 답변 ${answers.length}</h2></div>
      <ul class="list-card">${answers.map(answerRow).join('')}</ul>
    </section>` : ''}
    ${guides.length ? `<section class="section">
      <div class="section-head"><h2>저장한 생활 정보 ${guides.length}</h2></div>
      <ul class="list-card">${guides.map(guideRow).join('')}</ul>
    </section>` : ''}
    ${phrases.length ? `<section class="section">
      <div class="section-head"><h2>저장한 표현 ${phrases.length}</h2></div>
      <p class="hint phrase-tip">노란 <strong>저장됨</strong>을 한 번 더 누르면 보관함에서 빠져요.</p>
      <div class="stack">${phrases.map(phraseCard).join('')}</div>
    </section>` : ''}`;
}

export function render(ctx) {
  const tab = currentTab(ctx);
  return `
  <div class="tabs" role="tablist" id="saved-tabs">${renderTabs(tab)}</div>

  <label class="search-box">
    ${icon('search')}
    <input type="search" id="saved-search" placeholder="저장한 내용 검색  예) 팁, refund, 세탁" aria-label="저장한 내용 검색">
  </label>

  <div class="chips chips-scroll" id="saved-chips" role="group" aria-label="카테고리로 고르기">${renderChips(tab, '')}</div>

  <p class="hint">${icon('bookmark')}저장한 내용은 이 기기에만 저장돼요.</p>

  <div id="saved-list" aria-live="polite">${renderList(tab, '', '')}</div>`;
}

export function mount(root, ctx) {
  const tab = currentTab(ctx);
  let cat = '';
  const search = root.querySelector('#saved-search');
  const tabsEl = root.querySelector('#saved-tabs');
  const chipsEl = root.querySelector('#saved-chips');
  const list = root.querySelector('#saved-list');

  // 목록·탭 개수·칩만 다시 그려요 (검색창은 그대로라 입력이 끊기지 않아요)
  const refresh = () => {
    tabsEl.innerHTML = renderTabs(tab);
    chipsEl.innerHTML = renderChips(tab, cat);
    if (cat && !chipsEl.querySelector(`[data-cat="${cat}"]`)) { cat = ''; chipsEl.innerHTML = renderChips(tab, cat); }
    chipsEl.hidden = !chipsEl.innerHTML.trim();
    list.innerHTML = renderList(tab, cat, search.value);
  };
  chipsEl.hidden = !chipsEl.innerHTML.trim();

  search.addEventListener('input', refresh);

  chipsEl.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-cat]');
    if (!chip) return;
    cat = chip.dataset.cat;
    refresh();
  });

  // 답변·가이드 삭제 (실행취소 가능)
  list.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del]');
    if (!btn) return;
    const res = saved.removeByKey(btn.dataset.del);
    if (!res) return;
    refresh();
    toast('보관함에서 삭제했어요', {
      actionLabel: '실행취소',
      onAction: () => { saved.restore(res.removed, res.index); refresh(); },
    });
  });

  // 표현 카드: 듣기·크게 보기·저장 취소. 저장을 취소하면 목록에서 바로 빠져요.
  bindPhraseActions(list, (key) => saved.getByKey(key), { onSaveChange: refresh });
}
