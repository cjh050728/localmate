// 생활 가이드 상세 화면 (#/info/:id)
// 꼭 알아 둘 것 · 순서 · 주의 · 바로 쓰는 표현(듣기·크게 보기·저장) · 가이드 저장 · 지역 최신 정보 찾기
import { getCountry, getCategory } from '../config.js';
import { getGuide, REVIEWED_AT } from '../guides.js';
import { saved } from '../store.js';
import { esc, formatDate } from '../utils.js';
import { icon } from '../icons.js';
import { emptyState, toast } from '../ui.js';
import { phraseActions, bindPhraseActions } from '../phrase-actions.js';
import { renderLocalSearch, mountLocalSearch } from '../local-search.js';

export function title(ctx) {
  return getGuide(ctx.params.id)?.title || '생활 가이드';
}
export const back = '#/info';

const guideKey = (id) => `guide:${id}`;

function phrasesOf(g) {
  const c = getCountry(g.country);
  return (g.phrases || []).map((p) => ({
    ...p, lang: c.lang, country: c.code, category: g.category, source: { label: g.title, href: `#/info/${g.id}` },
  }));
}

function saveGuideBtn(id) {
  const isSaved = saved.has(guideKey(id));
  return `<button type="button" class="pa-btn pa-save" id="save-guide" aria-pressed="${isSaved}">
    ${icon('bookmark')}<span>${isSaved ? '가이드 저장됨' : '가이드 저장'}</span></button>`;
}

function phraseCard(p, ref) {
  return `<article class="phrase">
    <div class="phrase-meta">
      <span class="tone ${p.tone === '정중' ? 'tone-polite' : 'tone-casual'}">${esc(p.tone || '일상')}</span>
      <span class="phrase-when">${esc(p.when)}</span>
    </div>
    <p class="phrase-text" lang="${esc(p.lang)}">${esc(p.text)}</p>
    ${p.pron ? `<p class="phrase-pron">${esc(p.pron)}</p>` : ''}
    <p class="phrase-ko">${esc(p.ko)}</p>
    ${phraseActions(ref, p)}
  </article>`;
}

export function render(ctx) {
  const g = getGuide(ctx.params.id);
  if (!g) {
    return emptyState({
      iconName: 'compass',
      title: '이 가이드를 찾을 수 없어요',
      desc: '주소가 바뀌었거나 없어진 가이드예요.',
      action: '<a class="btn btn-outline" href="#/info">생활 정보로 돌아가기</a>',
    });
  }
  const c = getCountry(g.country);
  const cat = getCategory(g.category);
  const phrases = phrasesOf(g);
  // 설정한 나라와 가이드 나라가 같을 때만 "내 지역" 기준으로 검색해요
  const searchSettings = ctx.settings.country === g.country ? ctx.settings : { country: g.country, region: c.regions[0] };

  return `<div id="guide-page" class="page-flow">
  <header class="answer-head">
    <div class="answer-head-row">
      <a class="chip chip-static" href="#/info?cat=${esc(cat.id)}">${icon(cat.icon)}${esc(cat.name)}</a>
      ${saveGuideBtn(g.id)}
    </div>
    <h1 class="answer-title">${esc(g.title)}</h1>
    <p class="lead">${esc(g.summary)}</p>
  </header>

  <div class="notice notice-info" role="note">${icon('globe')}<div>
    <strong>${esc(c.flag)} ${esc(c.name)} 일반 기준이에요</strong><br>
    요금·규정은 주·도시마다 다를 수 있어요. 검토일 ${esc(formatDate(REVIEWED_AT))}
  </div></div>

  <div class="stack">
    <section class="card"><h2 class="card-title">${icon('bulb')}꼭 알아 둘 것</h2>
      <ul class="bullets">${g.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul></section>
    ${g.steps?.length ? `<section class="card"><h2 class="card-title">${icon('list')}이 순서로 해 보세요</h2>
      <ol class="steps">${g.steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol></section>` : ''}
    ${g.cautions?.length ? `<section class="card card-warn"><h2 class="card-title">${icon('alert')}주의할 점</h2>
      <ul class="bullets">${g.cautions.map((s) => `<li>${esc(s)}</li>`).join('')}</ul></section>` : ''}
  </div>

  ${phrases.length ? `<section class="section">
    <div class="section-head"><h2>바로 쓰는 ${esc(c.langName)} 표현</h2></div>
    <div class="stack">${phrases.map((p, i) => phraseCard(p, `p${i}`)).join('')}</div>
  </section>` : ''}

  <div class="section">
    ${renderLocalSearch(searchSettings, { query: g.localQuery ? `${searchSettings.region} ${g.localQuery}` : '' })}
  </div>

  <div class="action-row">
    <a class="btn btn-primary" href="#/ask">${icon('chat')}AI에게 물어보기</a>
    <a class="btn btn-outline" href="#/info">${icon('compass')}다른 가이드</a>
  </div>
  </div>`;
}

export function mount(root, ctx) {
  const page = root.querySelector('#guide-page');
  const g = getGuide(ctx.params.id);
  if (!page || !g) return;
  const phrases = phrasesOf(g);
  bindPhraseActions(page, (ref) => phrases[Number(ref.slice(1))]);

  const onSave = () => {
    const key = guideKey(g.id);
    if (saved.has(key)) {
      const res = saved.removeByKey(key);
      toast('가이드 저장을 취소했어요', {
        actionLabel: '실행취소',
        onAction: () => { saved.restore(res.removed, res.index); if (location.hash === `#/info/${g.id}`) ctx.rerender(); },
      });
    } else {
      const entry = saved.add({ key, type: 'guide', guideId: g.id, title: g.title, summary: g.summary, category: g.category, country: g.country });
      if (!entry) { toast('저장 공간이 부족해서 저장하지 못했어요.'); return; }
      toast('가이드를 보관함에 저장했어요', { actionLabel: '보관함 보기', onAction: () => { location.hash = '#/saved?tab=guide'; } });
    }
    page.querySelector('#save-guide').outerHTML = saveGuideBtn(g.id);
    page.querySelector('#save-guide').addEventListener('click', onSave);
  };
  page.querySelector('#save-guide').addEventListener('click', onSave);

  const searchSettings = ctx.settings.country === g.country
    ? ctx.settings : { country: g.country, region: getCountry(g.country).regions[0] };
  mountLocalSearch(page, searchSettings);
}
