// 영어 연습 화면 — 내 문장 교정받기 / 한국어로 하고 싶은 말 → 자연스러운 현지어 표현
// 결과 문장마다 🔊 듣기 · 크게 보기 · 저장 버튼이 있어요.
import { getCountry } from '../config.js';
import { correct } from '../api.js';
import { esc } from '../utils.js';
import { icon } from '../icons.js';
import { mockNotice } from '../ui.js';
import { phraseActions, bindPhraseActions } from '../phrase-actions.js';

export function title(ctx) {
  return `${getCountry(ctx.settings.country).langName} 연습`;
}

export function render(ctx) {
  const country = getCountry(ctx.settings.country);
  return `
  <p class="lead">${esc(country.langName)} 문장을 쓰면 자연스럽게 고쳐 주고,<br>한국어로 쓰면 현지에서 쓰는 표현으로 바꿔 줘요.</p>

  <form id="practice-form" class="stack" novalidate>
    <label class="field">
      <span class="field-label">연습할 문장</span>
      <textarea id="practice-text" rows="3" maxlength="300"
        placeholder="예) can i get a refund this?  또는  이거 환불 돼요?"></textarea>
    </label>
    <label class="field">
      <span class="field-label">어떤 상황인가요? <span class="muted">(선택)</span></span>
      <input id="practice-context" type="text" maxlength="200" placeholder="예) 마트 계산대에서 직원에게">
    </label>
    <div id="practice-error" class="notice notice-error" role="alert" hidden></div>
    <button type="submit" id="practice-submit" class="btn btn-primary btn-lg">${icon('sparkle')}자연스럽게 바꾸기</button>
  </form>

  <div id="practice-result" aria-live="polite"></div>`;
}

// 결과를 듣기·저장에 쓸 수 있는 표현 목록으로 바꿔요. (0번 = 고친 문장, 1번부터 = 다르게 말하기)
function toPhrases(r, country, sentence) {
  const source = { label: `영어 연습: ${sentence}`, href: '#/practice' };
  const base = { lang: country.lang, country: country.code, source };
  const main = r.corrected ? [{ ...base, text: r.corrected, pron: r.pron, ko: r.ko, when: '영어 연습에서 고친 문장' }] : [];
  const alts = (Array.isArray(r.alternatives) ? r.alternatives : [])
    .filter((a) => a && a.text)
    .map((a) => ({ ...base, text: a.text, ko: a.ko, tone: a.tone, when: '영어 연습: 다르게 말하기' }));
  return { main: main[0] || null, alts, all: [...main, ...alts] };
}

function renderResult(mode, r, ph) {
  const changes = Array.isArray(r.changes) ? r.changes : [];
  const lang = ph.all[0]?.lang || '';
  const offset = ph.main ? 1 : 0;
  return `
  <section class="section stack">
    ${mockNotice(mode)}
    ${ph.main ? `<article class="card card-tint">
      <p class="card-kicker">${r.inputType === 'korean' ? '이렇게 말해 보세요' : '고친 문장'}</p>
      <p class="phrase-text" lang="${esc(lang)}">${esc(ph.main.text)}</p>
      ${ph.main.pron ? `<p class="phrase-pron">${esc(ph.main.pron)}</p>` : ''}
      ${ph.main.ko ? `<p class="phrase-ko">${esc(ph.main.ko)}</p>` : ''}
      ${phraseActions('p0', ph.main)}
    </article>` : ''}
    ${r.explanation ? `<article class="card"><h2 class="card-title">${icon('bulb')}설명</h2><p>${esc(r.explanation)}</p>
      ${changes.length ? `<ul class="bullets">${changes.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>` : ''}</article>` : ''}
    ${ph.alts.length ? `<article class="card"><h2 class="card-title">${icon('chat')}다르게 말하기</h2>
      <ul class="alt-list">${ph.alts.map((a, i) => `<li>
        ${a.tone ? `<span class="tone ${a.tone === '정중' ? 'tone-polite' : 'tone-casual'}">${esc(a.tone)}</span>` : ''}
        <span lang="${esc(lang)}">${esc(a.text)}</span><small>${esc(a.ko)}</small>
        ${phraseActions(`p${i + offset}`, a, { big: false })}</li>`).join('')}</ul></article>` : ''}
  </section>`;
}

export function mount(root, ctx) {
  const form = root.querySelector('#practice-form');
  const text = root.querySelector('#practice-text');
  const context = root.querySelector('#practice-context');
  const submit = root.querySelector('#practice-submit');
  const errorBox = root.querySelector('#practice-error');
  const out = root.querySelector('#practice-result');
  const country = getCountry(ctx.settings.country);
  let current = []; // 지금 화면에 보이는 결과 표현들

  bindPhraseActions(out, (ref) => current[Number(ref.slice(1))]);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const sentence = text.value.trim();
    errorBox.hidden = true;
    if (!sentence) {
      errorBox.innerHTML = `${icon('alert')}<div>연습할 문장을 입력해 주세요.</div>`;
      errorBox.hidden = false;
      return;
    }
    submit.disabled = true;
    submit.innerHTML = '<span class="spinner spinner-sm" aria-hidden="true"></span>바꾸는 중…';
    try {
      const res = await correct({ sentence, context: context.value.trim(), country: ctx.settings.country });
      const r = res.result || {};
      const ph = toPhrases(r, country, sentence);
      current = ph.all;
      out.innerHTML = renderResult(res.mode, r, ph);
    } catch (err) {
      errorBox.innerHTML = `${icon('alert')}<div>${esc(err.message)}</div>`;
      errorBox.hidden = false;
    } finally {
      submit.disabled = false;
      submit.innerHTML = `${icon('sparkle')}자연스럽게 바꾸기`;
    }
  });
}
