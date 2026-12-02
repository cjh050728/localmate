// 답변 화면 — 상황 이해 · 해결 방법 · 단계 · 주의 · 도움 요청 · 실전 표현
// 표현 카드마다 🔊 듣기 · 크게 보기 · 저장, 답변 전체 저장 버튼이 있어요.
import { getCountry } from '../config.js';
import { history, saved, savedKey } from '../store.js';
import { esc, timeAgo } from '../utils.js';
import { icon } from '../icons.js';
import { mockNotice, categoryChip, emptyState, toast } from '../ui.js';
import { phraseActions, bindPhraseActions } from '../phrase-actions.js';

// 기록에서 찾고, 없으면(기록이 지워졌으면) 보관함에 저장해 둔 답변에서 찾아요.
function findItem(id) {
  const h = history.get(id);
  if (h) return { item: h, fromSaved: false };
  const s = saved.getByKey(savedKey.answer(id));
  return s ? { item: { ...s, id: s.refId }, fromSaved: true } : null;
}

export function title(ctx) {
  return findItem(ctx.params.id) ? 'AI 답변' : '답변을 찾을 수 없어요';
}
export const back = '#/ask';

const list = (items) => (Array.isArray(items) ? items.filter(Boolean) : []);

function section(iconName, heading, body, cls = '') {
  return `<section class="card answer-card ${cls}">
    <h2 class="card-title">${icon(iconName)}${esc(heading)}</h2>
    ${body}
  </section>`;
}

// 표현 하나를 저장·듣기에 쓸 수 있는 모양으로 바꿔요
function toPhrase(p, item, country) {
  return {
    ...p,
    lang: country.lang,
    country: country.code,
    category: item.answer?.category || '',
    source: { label: item.answer?.title || 'AI 답변', href: `#/answer/${item.id}` },
  };
}

function phraseCard(p, ref) {
  const replies = list(p.replies);
  return `<article class="phrase">
    <div class="phrase-meta">
      <span class="tone ${p.tone === '정중' ? 'tone-polite' : 'tone-casual'}">${esc(p.tone || '일상')}</span>
      <span class="phrase-when">${esc(p.when)}</span>
    </div>
    <p class="phrase-text" lang="${esc(p.lang)}">${esc(p.text)}</p>
    ${p.pron ? `<p class="phrase-pron">${esc(p.pron)}</p>` : ''}
    <p class="phrase-ko">${esc(p.ko)}</p>
    ${phraseActions(ref, p)}
    ${replies.length ? `<details class="replies">
      <summary>상대방의 예상 답변 ${replies.length}개</summary>
      <ul>${replies.map((r) => `<li><span lang="${esc(p.lang)}">${esc(r.text)}</span><small>${esc(r.ko)}</small></li>`).join('')}</ul>
    </details>` : ''}
  </article>`;
}

function saveAnswerBtn(id) {
  const isSaved = saved.has(savedKey.answer(id));
  return `<button type="button" class="pa-btn pa-save" id="save-answer" aria-pressed="${isSaved}">
    ${icon('bookmark')}<span>${isSaved ? '답변 저장됨' : '답변 저장'}</span></button>`;
}

export function render(ctx) {
  const found = findItem(ctx.params.id);
  if (!found) {
    return emptyState({
      iconName: 'help',
      title: '이 답변을 찾을 수 없어요',
      desc: '기록이 삭제되었거나 다른 기기에서 받은 답변일 수 있어요. (기록은 이 기기에만 저장돼요)',
      action: '<a class="btn btn-primary" href="#/ask">새로 질문하기</a>',
    });
  }
  const { item, fromSaved } = found;
  const a = item.answer || {};
  const country = getCountry(item.country);
  const steps = list(a.steps);
  const cautions = list(a.cautions);
  const phrases = list(a.phrases).map((p) => toPhrase(p, item, country));

  return `<div id="answer-page" class="page-flow">
  ${mockNotice(item.mode)}
  ${fromSaved ? `<p class="hint">${icon('bookmark')}질문 기록에서는 지워졌지만, 보관함에 저장해 둔 답변이에요.</p>` : ''}

  <div class="question-bubble">
    <span class="muted small">${esc(country.flag)} ${esc(country.name)} · ${esc(item.region)} · ${esc(timeAgo(item.createdAt))}</span>
    ${item.thumb ? `<img class="bubble-photo" src="${esc(item.thumb)}" alt="질문할 때 보낸 사진">` : ''}
    ${item.question ? `<p>${esc(item.question)}</p>` : `<p>${item.hasPhoto ? '사진으로 질문했어요' : ''}</p>`}
  </div>

  <header class="answer-head">
    <div class="answer-head-row">${categoryChip(a.category)}${saveAnswerBtn(item.id)}</div>
    <h1 class="answer-title">${esc(a.title || '답변')}</h1>
    ${a.confidence === 'low' ? '<p class="hint">AI가 확신이 낮은 답변이에요. 중요한 내용은 직접 한 번 더 확인해 주세요.</p>' : ''}
  </header>

  ${a.needsLocalCheck ? `<div class="notice notice-warn" role="note">${icon('alert')}<div>
    <strong>지역마다 다를 수 있어요</strong><br>${esc(a.localCheckNote || '요금·규정·운영시간 등은 현지에서 다시 확인해 주세요.')}
  </div></div>` : ''}

  <div class="stack">
    ${a.imageAnalysis ? section('eye', '사진 분석', `<p>${esc(a.imageAnalysis)}</p>`) : ''}
    ${a.understanding ? section('bulb', '지금 상황은요', `<p>${esc(a.understanding)}</p>`) : ''}
    ${a.solution ? section('check', '이렇게 해결해요', `<p>${esc(a.solution)}</p>`, 'card-tint') : ''}
    ${steps.length ? section('list', '단계별로 따라 하기', `<ol class="steps">${steps.map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`) : ''}
    ${cautions.length ? section('alert', '주의할 점', `<ul class="bullets">${cautions.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>`, 'card-warn') : ''}
    ${a.askForHelp ? section('help', '도움을 요청하려면', `<p>${esc(a.askForHelp)}</p>`) : ''}
  </div>

  ${phrases.length ? `<section class="section">
    <div class="section-head"><h2>바로 쓰는 ${esc(country.langName)} 표현</h2></div>
    <p class="hint phrase-tip">${icon('volume')}듣기로 발음을 확인하고, 말하기 어려우면 <strong>크게 보기</strong>로 화면을 보여 주세요.</p>
    <div class="stack">${phrases.map((p, i) => phraseCard(p, `p${i}`)).join('')}</div>
  </section>` : ''}

  <div class="action-row">
    <a class="btn btn-primary" href="#/ask?followUp=${esc(item.id)}">${icon('refresh')}이어서 질문하기</a>
    <a class="btn btn-outline" href="#/ask">${icon('plus')}새 질문</a>
  </div>
  </div>`;
}

export function mount(root, ctx) {
  const page = root.querySelector('#answer-page');
  const found = findItem(ctx.params.id);
  if (!page || !found) return;
  const { item } = found;
  const country = getCountry(item.country);
  const phrases = list(item.answer?.phrases).map((p) => toPhrase(p, item, country));

  // 표현 카드의 듣기·크게 보기·저장
  bindPhraseActions(page, (ref) => phrases[Number(ref.slice(1))]);

  // 답변 전체 저장 / 저장 취소
  const key = savedKey.answer(item.id);
  const bindSave = () => page.querySelector('#save-answer').addEventListener('click', onSave);
  function onSave() {
    if (saved.has(key)) {
      const res = saved.removeByKey(key);
      page.querySelector('#save-answer').outerHTML = saveAnswerBtn(item.id);
      bindSave();
      toast('답변 저장을 취소했어요', {
        actionLabel: '실행취소',
        onAction: () => {
          saved.restore(res.removed, res.index);
          if (location.hash === `#/answer/${item.id}`) ctx.rerender();
        },
      });
      return;
    }
    const entry = saved.add({
      key, type: 'answer', refId: item.id,
      title: item.answer?.title || '답변', category: item.answer?.category || '',
      question: item.question || '', thumb: item.thumb || '', hasPhoto: !!item.hasPhoto,
      country: item.country, region: item.region, mode: item.mode,
      createdAt: item.createdAt, answer: item.answer,
    });
    if (!entry) { toast('저장 공간이 부족해서 저장하지 못했어요.'); return; }
    page.querySelector('#save-answer').outerHTML = saveAnswerBtn(item.id);
    bindSave();
    toast('답변을 보관함에 저장했어요', { actionLabel: '보관함 보기', onAction: () => { location.hash = '#/saved?tab=answer'; } });
  }
  bindSave();
}
