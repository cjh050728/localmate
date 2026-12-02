// ─────────────────────────────────────────────
// 앱의 시작점 — 주소(#/...)가 바뀔 때마다 알맞은 화면을 그려요.
// 새 화면을 추가하려면: pages 폴더에 파일을 만들고 아래 ROUTES에 한 줄 추가!
// ─────────────────────────────────────────────
import { APP } from './config.js';
import { state } from './state.js';
import { settings } from './store.js';
import { loadStatus } from './api.js';
import { matchRoute } from './router.js';
import { esc } from './utils.js';
import { icon, logo } from './icons.js';
import { modeBadge, modeInfo } from './ui.js';
import { stopSpeaking } from './speech.js';

import * as home from './pages/home.js';
import * as ask from './pages/ask.js';
import * as answer from './pages/answer.js';
import * as info from './pages/info.js';
import * as infoDetail from './pages/info-detail.js';
import * as practice from './pages/practice.js';
import * as saved from './pages/saved.js';
import * as historyPage from './pages/history.js';
import * as notFound from './pages/not-found.js';

// 주소 ↔ 화면 연결표 (tab: 아래 탭 중 어떤 것을 켜 둘지)
const ROUTES = [
  { path: '/', page: home, tab: 'home' },
  { path: '/ask', page: ask, tab: 'ask' },
  { path: '/answer/:id', page: answer, tab: 'ask' },
  { path: '/info', page: info, tab: 'info' },
  { path: '/info/:id', page: infoDetail, tab: 'info' },
  { path: '/practice', page: practice, tab: 'practice' },
  { path: '/saved', page: saved, tab: 'saved' },
  { path: '/history', page: historyPage, tab: 'home' },
];

const TABS = [
  { id: 'home', label: '홈', en: 'Home', icon: 'home', href: '#/' },
  { id: 'ask', label: '질문', en: 'Ask', icon: 'chat', href: '#/ask' },
  { id: 'info', label: '생활정보', en: 'Guide', icon: 'compass', href: '#/info' },
  { id: 'practice', label: '영어연습', en: 'Practice', icon: 'pencil', href: '#/practice' },
  { id: 'saved', label: '보관함', en: 'Saved', icon: 'bookmark', href: '#/saved' },
];

const $ = (sel) => document.querySelector(sel);

function renderTabbar(activeTab) {
  $('#tabbar').innerHTML = TABS.map((t) => `
    <a class="tabbar-item tab-${t.id} ${t.id === activeTab ? 'active' : ''}" href="${t.href}" ${t.id === activeTab ? 'aria-current="page"' : ''}>
      ${icon(t.icon)}<span>${esc(t.label)}</span><small lang="en">${esc(t.en)}</small>
    </a>`).join('');
}

function renderTopbar(pageTitle, backHref, isHome) {
  $('#topbar').innerHTML = isHome
    ? `<span class="topbar-brand">${logo(26)}<span>${esc(APP.name)}</span></span>`
    : `<a class="icon-btn" href="${esc(backHref || '#/')}" aria-label="뒤로 가기">${icon('back')}</a>
       <h1 class="topbar-title">${esc(pageTitle)}</h1>`;
  // 모드 표시(실제 AI / 테스트 모드)는 모든 화면 오른쪽 위에 항상 보여요
  $('#topbar').insertAdjacentHTML('beforeend', modeBadge(state.mode));
  $('#topbar').classList.toggle('topbar-home', isHome);
}

function render() {
  const match = matchRoute(ROUTES, location.hash) || { route: { page: notFound, tab: '' }, params: {}, query: {} };
  const { page, tab } = match.route;
  const ctx = { params: match.params, query: match.query, state, settings: settings.get(), rerender: render };

  const pageTitle = typeof page.title === 'function' ? page.title(ctx) : page.title || '';
  const isHome = page === home;

  renderTopbar(pageTitle, page.back, isHome);
  renderTabbar(tab);

  const view = $('#view');
  view.innerHTML = page.render(ctx);
  page.mount?.(view, ctx);

  document.title = pageTitle ? `${pageTitle} · ${APP.name}` : `${APP.name} — ${APP.slogan}`;
}

// 주소가 바뀌면(탭을 누르거나 링크를 누르면) 화면을 새로 그리고 맨 위로 올려요
window.addEventListener('hashchange', () => {
  stopSpeaking(); // 다른 화면으로 가면 읽던 소리는 멈춰요
  render();
  window.scrollTo(0, 0);
  $('#view').focus({ preventScroll: true });
});

// 처음 열 때: 일단 화면을 그리고 → 서버에 모드를 물어본 뒤 → 모드 표시를 업데이트해요
render();
loadStatus().then(({ mode, model }) => {
  state.mode = mode;
  state.model = model;
  document.querySelectorAll('[data-mode-badge]').forEach((el) => { el.outerHTML = modeBadge(mode); });
  if (mode !== 'live') console.info(`[로컬메이트] ${modeInfo(mode).label}: ${modeInfo(mode).desc}`);
});
