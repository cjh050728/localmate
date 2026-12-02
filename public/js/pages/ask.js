// 질문 화면 — 글로 질문 입력 → AI 답변 받기 → 답변 화면(#/answer/:id)으로 이동
import { getCountry } from '../config.js';
import { history } from '../store.js';
import { ask } from '../api.js';
import { esc } from '../utils.js';
import { icon } from '../icons.js';
import { locationLabel, toast } from '../ui.js';
import { compressImage, makeThumbnail, formatBytes } from '../photo.js';

export const title = 'AI에게 질문하기';

// 추천 질문 — 여기에 한 줄씩 추가하면 화면에 나와요. 앞의 EXAMPLES_SHOWN개만 먼저 보이고, 나머지는 "더 보기"로 펼쳐요.
const EXAMPLES = [
  '미국 세탁방에서 세탁하는 방법을 모르겠어.',
  '식당에서 주문을 잘못했어.',
  '버스를 잘못 탔는데 어떻게 해야 해?',
  '마트에서 원하는 물건을 찾지 못하겠어.',
  '결제할 때 추가 금액이 청구됐어.',
  '우버 기사가 다른 장소에 도착했어.',
  '상대방의 말을 잘 알아듣지 못했어.',
  '팁을 얼마나 줘야 할지 모르겠어.',
  '숙소 와이파이가 연결되지 않아.',
  '여권을 잃어버렸어.',
  '카드 결제가 거절됐어.',
  '갑자기 몸이 아파.',
  '약국에서 필요한 약을 찾고 싶어.',
  '길을 잃어버렸어.',
  '휴대폰을 도난당했어.',
  '식당에서 알레르기 성분을 확인하고 싶어.',
  '물건을 환불하고 싶어.',
  '대중교통 이용 방법을 모르겠어.',
  '숙소 비밀번호가 작동하지 않아.',
  '경찰이나 구급차를 불러야 할 것 같아.',
];
const EXAMPLES_SHOWN = 6;

const LOADING_STEPS = ['상황을 이해하는 중이에요…', '해결 방법을 정리하는 중이에요…', '바로 쓸 수 있는 표현을 고르는 중이에요…'];
const PHOTO_FIRST_STEP = '사진을 살펴보는 중이에요…';

export function render(ctx) {
  const country = getCountry(ctx.settings.country);
  const prev = ctx.query.followUp ? history.get(ctx.query.followUp) : null;

  return `
  ${prev ? `<div class="notice notice-info">${icon('refresh')}<div><strong>이어서 질문하기</strong><br>"${esc(prev.answer?.title || prev.question)}" 상황에 이어서 물어봐요.</div></div>` : ''}

  <form id="ask-form" class="stack" novalidate>
    <label class="field">
      <span class="field-label">어떤 상황인가요?</span>
      <textarea id="ask-text" name="text" rows="5" maxlength="1000"
        placeholder="예) 세탁기에 동전 넣는 곳이 없어요. 어떻게 결제하나요?"></textarea>
      <span class="field-foot"><span>한국어로 편하게 적어 주세요 · 사진만 보내도 돼요</span><span id="ask-count">0 / 1000</span></span>
    </label>

    <!-- 진짜 "파일 고르기 칸"은 숨겨 두고, 아래 예쁜 버튼이 대신 눌러 줘요 -->
    <input type="file" id="photo-camera" accept="image/*" capture="environment" hidden>
    <input type="file" id="photo-gallery" accept="image/*" hidden>

    <div class="photo-row ${ctx.query.photo ? 'photo-row-focus' : ''}">
      <button type="button" class="btn btn-outline" data-pick="photo-camera">${icon('camera')}카메라</button>
      <button type="button" class="btn btn-outline" data-pick="photo-gallery">${icon('image')}갤러리</button>
    </div>

    <!-- 사진을 고르면 여기에 미리보기가 나와요 -->
    <div id="photo-preview" class="photo-preview" hidden></div>
    <p class="hint">${icon('bulb')} 사진만 보내도 돼요. "이 버튼 뭐예요?"처럼 궁금한 걸 같이 적으면 더 정확해요.</p>

    <p class="hint">${icon('pin')} <strong>${esc(locationLabel(ctx.settings))}</strong> 기준으로 답해요 · <a href="#/info">변경</a>
      ${country.guides ? '' : `<br>${esc(country.name)}은(는) AI 답변만 지원해요.`}</p>

    <div id="ask-error" class="notice notice-error" role="alert" hidden></div>

    <button type="submit" id="ask-submit" class="btn btn-primary btn-lg">${icon('send')}답변 받기</button>
  </form>

  <section class="section" id="examples">
    <div class="section-head"><h2>이런 걸 물어볼 수 있어요</h2></div>
    <div class="chips">
      ${EXAMPLES.map((e, i) => `<button type="button" class="chip" data-example="${esc(e)}" ${i >= EXAMPLES_SHOWN ? 'data-extra hidden' : ''}>${esc(e)}</button>`).join('')}
    </div>
    ${EXAMPLES.length > EXAMPLES_SHOWN ? `<button type="button" class="link-btn more-btn" id="examples-more" aria-expanded="false">${icon('plus')}질문 예시 ${EXAMPLES.length - EXAMPLES_SHOWN}개 더 보기</button>` : ''}
  </section>

  <div id="ask-loading" class="loading-overlay" hidden aria-live="polite">
    <div class="loading-card">
      <div class="spinner" aria-hidden="true"></div>
      <p id="ask-loading-text">${esc(LOADING_STEPS[0])}</p>
      <p class="muted small">보통 5~15초 정도 걸려요</p>
    </div>
  </div>`;
}

export function mount(root, ctx) {
  const form = root.querySelector('#ask-form');
  const textarea = root.querySelector('#ask-text');
  const count = root.querySelector('#ask-count');
  const errorBox = root.querySelector('#ask-error');
  const submit = root.querySelector('#ask-submit');
  const loading = root.querySelector('#ask-loading');
  const loadingText = root.querySelector('#ask-loading-text');
  const prev = ctx.query.followUp ? history.get(ctx.query.followUp) : null;

  const updateCount = () => { count.textContent = `${textarea.value.length} / 1000`; };
  textarea.addEventListener('input', updateCount);

  // 홈에서 "사진으로 질문하기"로 들어오면 사진 버튼을 강조해요
  // (브라우저 보안 때문에 사진 창을 자동으로 열 수는 없어서, 버튼을 눌러 달라고 안내해요)
  if (ctx.query.photo) toast('카메라나 갤러리 버튼을 눌러 사진을 골라 주세요');
  else textarea.focus();

  // ── 사진 고르기 ──
  let photo = null;   // 줄인 사진 { dataUrl, width, height, bytes, originalBytes } (아직 AI에게 보내지는 않아요)
  let pickCount = 0;  // 사진을 연달아 고르면 마지막 것만 쓰려고 세어 둬요
  const preview = root.querySelector('#photo-preview');

  // 예쁜 버튼을 누르면 → 숨겨 둔 "파일 고르기 칸"을 대신 눌러 줘요
  root.querySelectorAll('[data-pick]').forEach((btn) => {
    btn.addEventListener('click', () => root.querySelector('#' + btn.dataset.pick).click());
  });

  root.querySelectorAll('input[type="file"]').forEach((input) => {
    input.addEventListener('change', () => {
      const file = input.files && input.files[0];
      input.value = ''; // 같은 사진을 다시 골라도 알아챌 수 있게 비워 둬요
      if (!file) return; // 고르다가 취소했어요
      if (!file.type.startsWith('image/') && !/\.(heic|heif)$/i.test(file.name)) {
        toast('사진 파일만 올릴 수 있어요');
        return;
      }
      setPhoto(file);
    });
  });

  async function setPhoto(file) {
    const myTurn = ++pickCount;
    clearPhoto();
    errorBox.hidden = true;
    preview.innerHTML = `<span class="photo-noimg"><span class="spinner spinner-dark" aria-hidden="true"></span></span>
      <div class="photo-info"><strong>사진을 줄이는 중이에요…</strong><span class="muted small">${esc(file.name)} · ${formatBytes(file.size)}</span></div>`;
    preview.hidden = false;
    submit.disabled = true; // 줄이는 동안은 보내지 않아요

    try {
      const result = await compressImage(file); // ★ 여기서 사진을 작게 줄여요 (photo.js)
      if (myTurn !== pickCount) return; // 그 사이에 다른 사진을 골랐으면 이건 버려요
      photo = result;
      // 미리보기도 "줄인 사진"으로 보여 줘요 → AI가 보게 될 사진과 똑같아요
      preview.innerHTML = `
        <img src="${result.dataUrl}" alt="고른 사진 미리보기">
        <div class="photo-info">
          <strong>사진을 골랐어요</strong>
          <span class="muted small">${result.kept
            ? `이미 가벼워서 그대로 써요 · ${formatBytes(result.bytes)}`
            : `${formatBytes(result.originalBytes)} → <b class="shrunk">${formatBytes(result.bytes)}</b>로 줄였어요`}</span>
          <span class="muted small">${result.width}×${result.height}px · ${esc(file.name)}</span>
        </div>
        <button type="button" class="icon-btn" id="photo-remove" aria-label="사진 빼기">${icon('x')}</button>`;
      preview.querySelector('#photo-remove').addEventListener('click', () => { clearPhoto(); toast('사진을 뺐어요'); });
    } catch (err) {
      if (myTurn !== pickCount) return;
      clearPhoto();
      showError(err.message);
    } finally {
      if (myTurn === pickCount) submit.disabled = false;
    }
  }

  function clearPhoto() {
    photo = null;
    preview.hidden = true;
    preview.innerHTML = '';
  }

  // "더 보기"를 누르면 숨겨 둔 예시가 펼쳐져요
  root.querySelector('#examples-more')?.addEventListener('click', (e) => {
    root.querySelectorAll('[data-extra]').forEach((chip) => { chip.hidden = false; });
    e.currentTarget.remove();
  });

  // 예시 칩을 누르면 입력창에 채워져요
  root.querySelectorAll('[data-example]').forEach((btn) => {
    btn.addEventListener('click', () => {
      textarea.value = btn.dataset.example;
      updateCount();
      textarea.focus();
    });
  });

  let busy = false;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return; // 두 번 누르기 방지
    const text = textarea.value.trim();
    if (!text && !photo) {
      showError('질문을 입력하거나 사진을 골라 주세요.');
      textarea.focus();
      return;
    }
    const sentPhoto = photo; // 보내는 도중에 사진을 빼도 영향 없게 지금 사진을 붙잡아 둬요

    busy = true;
    errorBox.hidden = true;
    submit.disabled = true;
    loading.hidden = false;
    const steps = sentPhoto ? [PHOTO_FIRST_STEP, ...LOADING_STEPS] : LOADING_STEPS;
    let step = 0;
    loadingText.textContent = steps[0];
    const timer = setInterval(() => {
      step = Math.min(step + 1, steps.length - 1);
      loadingText.textContent = steps[step];
    }, 3000);

    try {
      const body = { text, country: ctx.settings.country, region: ctx.settings.region };
      if (prev?.answer) body.followUp = { title: prev.answer.title, understanding: prev.answer.understanding };
      if (sentPhoto) body.image = sentPhoto.dataUrl; // ★ 줄인 사진을 같이 보내요
      const res = await ask(body);
      // 기록에는 큰 사진 말고 작은 썸네일만 저장해요 (만들다 실패해도 답변은 그대로 보여 줘요)
      const thumb = sentPhoto ? await makeThumbnail(sentPhoto.dataUrl).catch(() => null) : null;
      const { entry, saved } = history.add({
        question: text,
        hasPhoto: Boolean(sentPhoto),
        thumb,
        country: ctx.settings.country,
        region: ctx.settings.region,
        mode: res.mode,
        answer: res.answer,
        followUpOf: prev?.id || null,
      });
      if (!saved) toast('기록을 저장하지 못했어요. (브라우저 저장 공간을 확인해 주세요)');
      location.hash = `#/answer/${entry.id}`;
    } catch (err) {
      showError(err.message);
    } finally {
      clearInterval(timer);
      busy = false;
      submit.disabled = false;
      loading.hidden = true;
    }
  });

  function showError(message) {
    errorBox.innerHTML = `${icon('alert')}<div>${esc(message)}</div>`;
    errorBox.hidden = false;
  }
}
