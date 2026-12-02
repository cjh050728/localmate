// ─────────────────────────────────────────────
// 지역 최신 정보 검색 상자 — 생활정보 목록과 가이드 상세 화면에서 같이 써요.
// 서버의 /api/local-search 가 Gemini + 구글 검색으로 찾고, 출처 링크를 함께 줘요.
// ★ 출처가 없으면 "확인되지 않은 정보"로 표시해요.
// ★ 테스트·데모 모드에서는 결과를 지어내지 않고 솔직하게 안내만 해요.
// ─────────────────────────────────────────────
import { getCountry } from './config.js';
import { localSearch } from './api.js';
import { state } from './state.js';
import { esc, safeUrl, formatAiText, formatDate } from './utils.js';
import { icon } from './icons.js';
import { modeInfo } from './ui.js';

export function renderLocalSearch(settings, { query = '', placeholder = '' } = {}) {
  const c = getCountry(settings.country);
  return `<section class="card local-search" aria-labelledby="ls-title">
    <h2 class="card-title" id="ls-title">${icon('search')}지역 최신 정보 찾기</h2>
    <p class="muted small">${esc(c.flag)} ${esc(c.name)} · ${esc(settings.region)} 기준으로 요금·운영시간처럼 바뀌는 정보를 찾아 출처와 함께 보여 줘요.</p>
    <form class="ls-form" novalidate>
      <input type="search" class="ls-input" maxlength="200" value="${esc(query)}"
        placeholder="${esc(placeholder || `예) ${settings.region} 버스 요금`)}" aria-label="찾고 싶은 지역 정보">
      <button type="submit" class="btn btn-primary ls-submit">${icon('search')}찾기</button>
    </form>
    <div class="ls-result" aria-live="polite"></div>
  </section>`;
}

function renderResult(mode, r) {
  if (!r.available) {
    return `<div class="notice notice-warn" role="note">${icon('alert')}<div>
      <strong>${mode === 'live' ? '지금은 검색할 수 없어요.' : `${esc(modeInfo(mode).label)}에서는 검색하지 않아요.`}</strong><br>
      ${esc(r.message || '지역 최신 정보 검색은 실제 AI 모드에서만 작동해요.')}</div></div>`;
  }
  const sources = (Array.isArray(r.sources) ? r.sources : [])
    .map((s) => ({ title: s.title || '출처', url: safeUrl(s.url) }))
    .filter((s) => s.url);
  const verified = sources.length > 0;
  return `<div class="ls-answer">
    ${verified
      ? `<p class="verify verify-ok">${icon('check')}검색 출처 ${sources.length}곳을 근거로 한 답변이에요</p>`
      : `<p class="verify verify-no">${icon('alert')}확인되지 않은 정보예요. 출처를 찾지 못했으니 꼭 직접 확인해 주세요.</p>`}
    <div class="ls-text">${formatAiText(r.answer)}</div>
    ${verified ? `<div class="ls-sources"><p class="ls-sources-title">출처</p><ol>
      ${sources.map((s) => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join('')}
    </ol></div>` : ''}
    <p class="hint">${r.checkedAt ? `${esc(formatDate(r.checkedAt))} 검색 · ` : ''}AI가 검색 결과를 요약한 거라 틀릴 수 있어요. 중요한 내용은 출처에서 확인하세요.</p>
  </div>`;
}

export function mountLocalSearch(root, settings) {
  const box = root.querySelector('.local-search');
  if (!box) return;
  const form = box.querySelector('.ls-form');
  const input = box.querySelector('.ls-input');
  const btn = box.querySelector('.ls-submit');
  const out = box.querySelector('.ls-result');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const query = input.value.trim();
    if (!query) {
      out.innerHTML = `<div class="notice notice-error" role="alert">${icon('alert')}<div>찾고 싶은 내용을 입력해 주세요.</div></div>`;
      input.focus();
      return;
    }
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner spinner-sm" aria-hidden="true"></span>찾는 중…';
    out.innerHTML = state.mode === 'live' ? '<p class="hint">구글 검색 결과를 확인하고 있어요. 10초 정도 걸릴 수 있어요.</p>' : '';
    try {
      const res = await localSearch({ query, country: settings.country, region: settings.region });
      out.innerHTML = renderResult(res.mode, res.result || {});
    } catch (err) {
      out.innerHTML = `<div class="notice notice-error" role="alert">${icon('alert')}<div>${esc(err.message)}</div></div>`;
    } finally {
      btn.disabled = false;
      btn.innerHTML = `${icon('search')}찾기`;
    }
  });
}
