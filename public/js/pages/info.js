// 생활정보 화면 — 국가·지역 설정, 검색, 카테고리 칩, 가이드 카드, 지역 최신 정보 검색
import { COUNTRIES, CATEGORIES, getCountry, getCategory } from '../config.js';
import { settings as store } from '../store.js';
import { guidesFor, searchGuides, REVIEWED_AT } from '../guides.js';
import { esc, formatDate } from '../utils.js';
import { icon } from '../icons.js';
import { emptyState, toast } from '../ui.js';
import { renderLocalSearch, mountLocalSearch } from '../local-search.js';

export const title = '생활 정보';

function activeCategory(ctx) {
  return CATEGORIES.some((c) => c.id === ctx.query.cat) ? ctx.query.cat : '';
}

function guideCard(g) {
  const cat = getCategory(g.category);
  return `<li><a class="guide-card" href="#/info/${esc(g.id)}">
    <span class="cat-icon cat-${esc(cat.id)}">${icon(cat.icon)}</span>
    <span class="list-main">
      <span class="guide-cat">${esc(cat.name)}</span>
      <span class="list-title">${esc(g.title)}</span>
      <span class="list-sub">${esc(g.summary)}</span>
    </span>
    ${icon('chevron', 'list-arrow')}
  </a></li>`;
}

function renderGuideList(list, query, cat) {
  if (list.length) return `<ul class="guide-list">${list.map(guideCard).join('')}</ul>`;
  return emptyState({
    iconName: 'search',
    title: query ? `"${query}"에 맞는 가이드가 없어요` : `${cat ? getCategory(cat).name + ' ' : ''}가이드가 아직 없어요`,
    desc: '아래 "지역 최신 정보 찾기"로 검색하거나, AI에게 직접 물어보세요.',
    action: `<a class="btn btn-outline" href="#/ask">${icon('chat')}AI에게 물어보기</a>`,
  });
}

export function render(ctx) {
  const country = getCountry(ctx.settings.country);
  const cat = activeCategory(ctx);
  const query = String(ctx.query.q || '');
  const guides = guidesFor(country.code);
  const list = searchGuides(guides, query, cat);

  return `
  <section class="card settings-card" aria-label="국가와 지역 설정">
    <h2 class="card-title">${icon('globe')}내 위치</h2>
    <div class="select-row">
      <label class="field">
        <span class="field-label">국가</span>
        <select id="set-country">
          ${COUNTRIES.map((c) => `<option value="${esc(c.code)}" ${c.code === country.code ? 'selected' : ''}>${esc(c.flag)} ${esc(c.name)}</option>`).join('')}
        </select>
      </label>
      <label class="field">
        <span class="field-label">지역</span>
        <select id="set-region">
          ${country.regions.map((r) => `<option ${r === ctx.settings.region ? 'selected' : ''}>${esc(r)}</option>`).join('')}
        </select>
      </label>
    </div>
    <p class="hint">AI 질문과 생활 정보가 이 위치를 기준으로 답해요. 설정은 이 기기에만 저장돼요.</p>
  </section>

  ${guides.length ? `
  <label class="search-box">
    ${icon('search')}
    <input type="search" id="info-search" value="${esc(query)}" placeholder="가이드 검색  예) 팁, 교통카드, 세탁" aria-label="생활 가이드 검색">
  </label>

  <div class="chips chips-scroll" role="list">
    <a role="listitem" class="chip ${cat ? '' : 'chip-active'}" href="#/info">전체</a>
    ${CATEGORIES.map((c) => `<a role="listitem" class="chip ${c.id === cat ? 'chip-active' : ''}" href="#/info?cat=${esc(c.id)}">${icon(c.icon)}${esc(c.name)}</a>`).join('')}
  </div>

  <p class="guide-basis">${esc(country.flag)} ${esc(country.name)} 일반 기준 · 지역마다 다를 수 있음 · 검토일 ${esc(formatDate(REVIEWED_AT))}</p>
  <div id="guide-results">${renderGuideList(list, query, cat)}</div>
  ` : `
  <div class="notice notice-warn" role="note">${icon('alert')}<div>
    <strong>${esc(country.name)} 생활 가이드는 아직 준비 중이에요.</strong><br>
    지금은 AI 질문과 아래 지역 최신 정보 찾기만 쓸 수 있어요.
  </div></div>
  <a class="btn btn-primary btn-lg" href="#/ask">${icon('chat')}AI에게 물어보기</a>`}

  ${renderLocalSearch(ctx.settings)}`;
}

export function mount(root, ctx) {
  const countrySel = root.querySelector('#set-country');
  const regionSel = root.querySelector('#set-region');

  countrySel.addEventListener('change', () => {
    const c = getCountry(countrySel.value);
    store.set({ country: c.code, region: c.regions[0] });
    toast(`${c.name} · ${c.regions[0]}(으)로 바꿨어요`);
    ctx.rerender(); // 지역 목록이 나라마다 달라서 화면을 다시 그려요
  });
  regionSel.addEventListener('change', () => {
    store.set({ region: regionSel.value });
    toast(`지역을 ${regionSel.value}(으)로 바꿨어요`);
    ctx.rerender();
  });

  // 가이드 검색: 글자를 칠 때마다 목록만 바로 바꿔요 (화면 전체를 다시 그리지 않아서 입력이 끊기지 않아요)
  const search = root.querySelector('#info-search');
  const results = root.querySelector('#guide-results');
  if (search && results) {
    const guides = guidesFor(ctx.settings.country);
    const cat = activeCategory(ctx);
    search.addEventListener('input', () => {
      results.innerHTML = renderGuideList(searchGuides(guides, search.value, cat), search.value.trim(), cat);
    });
  }

  mountLocalSearch(root, ctx.settings);
}
