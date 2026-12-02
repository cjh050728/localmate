// 홈 화면 — 로고·슬로건, 주요 기능 카드 4개, 생활 카테고리, 최근 질문, 추천 표현
import { APP, CATEGORIES, getCountry } from '../config.js';
import { history } from '../store.js';
import { todaysPhrases } from '../phrases.js';
import { guidesFor } from '../guides.js';
import { esc, timeAgo, truncate } from '../utils.js';
import { icon } from '../icons.js';
import { locationLabel } from '../ui.js';

export const title = '';

// 홈의 주요 기능 카드 4개 (아이콘 + 제목 + 한 줄 설명)
function features(country) {
  const guideCount = guidesFor(country.code).length;
  return [
    { main: true, href: '#/ask', icon: 'chat', title: 'AI에게 질문하기', en: 'Ask AI', desc: '상황을 적으면 해결법과 표현을 알려줘요' },
    { href: '#/ask?photo=1', icon: 'camera', title: '사진으로 질문하기', en: 'Snap & Ask', desc: '메뉴판·안내문·기계를 찍어 보세요' },
    { href: '#/practice', icon: 'pencil', title: `${country.langName} 연습`, en: 'Practice', desc: '내 문장을 자연스럽게 고쳐줘요' },
    { href: '#/info', icon: 'compass', title: '생활 정보', en: 'Daily Life Guide',
      desc: guideCount ? `${country.name} 생활 가이드 ${guideCount}개` : '지역 최신 정보를 찾아줘요' },
  ];
}

export function render(ctx) {
  const country = getCountry(ctx.settings.country);
  const recent = history.list().slice(0, 3);
  const phrases = todaysPhrases(country.lang, 2);

  return `
  <section class="hero">
    ${country.welcome ? `<p class="hey">${esc(country.welcome)}</p>` : ''}
    <h1 class="hero-title">${esc(APP.slogan)}</h1>
    <p class="hero-slogan">옆에 있는 현지 친구, ${esc(APP.name)}가 같이 해결해 줄게요.</p>
    <a class="loc-chip" href="#/info">${icon('pin')}${esc(locationLabel(ctx.settings))}<span class="loc-change">변경</span></a>
  </section>

  <section class="section" aria-labelledby="feat-title">
    <div class="section-head"><h2 id="feat-title">무엇을 도와드릴까요?<em class="en">What I can do</em></h2></div>
    <div class="feature-grid">
      ${features(country).map((f) => `
        <a class="feature ${f.main ? 'feature-main' : ''}" href="${f.href}">
          <span class="feature-icon">${icon(f.icon)}</span>
          <span class="feature-title">${esc(f.title)}</span>
          <span class="feature-en" lang="en">${esc(f.en)}</span>
          <span class="feature-desc">${esc(f.desc)}</span>
        </a>`).join('')}
    </div>
  </section>

  <section class="section">
    <div class="section-head"><h2>생활 카테고리<em class="en">Daily Life</em></h2><a href="#/info">전체 보기</a></div>
    <div class="cat-grid">
      ${CATEGORIES.map((c) => `
        <a class="cat" href="#/info?cat=${esc(c.id)}">
          <span class="cat-icon cat-${esc(c.id)}">${icon(c.icon)}</span>
          <span class="cat-name">${esc(c.name)}</span>
        </a>`).join('')}
    </div>
  </section>

  <section class="section">
    <div class="section-head"><h2>최근 질문<em class="en">Recent</em></h2>${recent.length ? '<a href="#/history">전체 기록</a>' : ''}</div>
    ${recent.length ? `<ul class="list-card">
      ${recent.map((h) => `
        <li><a class="list-row" href="#/answer/${esc(h.id)}">
          ${h.thumb ? `<img class="list-thumb" src="${esc(h.thumb)}" alt="">` : `<span class="list-icon">${icon(h.hasPhoto ? 'image' : 'clock')}</span>`}
          <span class="list-main">
            <span class="list-title">${esc(truncate(h.answer?.title || h.question, 40))}</span>
            <span class="list-sub">${esc(truncate(h.question || '사진 질문', 34))} · ${esc(timeAgo(h.createdAt))}</span>
          </span>
          ${icon('chevron', 'list-arrow')}
        </a></li>`).join('')}
    </ul>` : `<div class="card card-soft muted">아직 질문한 기록이 없어요. 궁금한 상황을 먼저 물어보세요!</div>`}
  </section>

  <section class="section">
    <div class="section-head"><h2>오늘의 추천 표현<em class="en">Phrase of the Day</em></h2><span class="section-note">${esc(country.langName)}</span></div>
    <div class="stack">
      ${phrases.map((p) => `
        <article class="card phrase-mini">
          <p class="phrase-when">${esc(p.when)}</p>
          <p class="phrase-text" lang="${esc(country.lang)}">${esc(p.text)}</p>
          <p class="phrase-pron">${esc(p.pron)}</p>
          <p class="phrase-ko">${esc(p.ko)}</p>
        </article>`).join('')}
    </div>
  </section>`;
}
