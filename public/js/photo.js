// ─────────────────────────────────────────────
// 사진 줄이기 — 큰 사진을 "보이지 않는 그림판(canvas)"에 작게 다시 그려서 가벼운 JPEG로 만들어요.
// 왜? 배포할 Vercel은 한 번에 4.5MB까지만 받아요. 그리고 AI가 글자를 읽는 데는 1280px이면 충분해요.
// ★ 이 과정은 전부 내 기기 안에서 일어나요. 큰 원본 사진은 어디에도 보내지 않아요.
// ─────────────────────────────────────────────

export const MAX_SIDE = 1280;           // 긴 쪽 최대 길이 (픽셀)
export const QUALITY = 0.82;            // JPEG 화질 (0~1, 높을수록 선명하지만 무거워요)
export const MAX_BYTES = 2 * 1024 * 1024; // 줄인 뒤에도 이보다 크면 화질을 더 낮춰요
// (보낼 때는 글자(base64)로 바뀌어 약 1.33배가 돼요. 2MB → 약 2.7MB라서 Vercel 4.5MB 제한 안에 넉넉히 들어가요)
export const THUMB_SIDE = 160;          // 기록에 저장할 작은 사진 크기

// dataURL("data:image/jpeg;base64,....") 글자 길이로 실제 용량을 계산해요
export function dataUrlBytes(dataUrl) {
  const base64 = String(dataUrl).split(',')[1] || '';
  return Math.floor(base64.length * 0.75);
}

// 원래 크기(w×h)를 긴 쪽이 maxSide가 되도록 줄인 크기 — 이미 작으면 그대로 둬요
export function fitSize(w, h, maxSide = MAX_SIDE) {
  const scale = Math.min(1, maxSide / Math.max(w, h));
  return { width: Math.max(1, Math.round(w * scale)), height: Math.max(1, Math.round(h * scale)) };
}

export function formatBytes(bytes) {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))}KB` : `${(bytes / 1024 / 1024).toFixed(1)}MB`;
}

// 정해진 시간 안에 안 끝나면 포기해요. (화면이 뒤로 가 있으면 브라우저가 그림 읽기를 멈추기도 해서,
// 무한히 기다리다 앱이 멈춘 것처럼 보이지 않게 해요)
function withTimeout(promise, ms, message = '시간이 너무 오래 걸려요') {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(message)), ms); }),
  ]).finally(() => clearTimeout(timer));
}

// <img>로 그림 읽기 (decode() 대신 onload를 써요 — decode()는 일부 브라우저에서 끝나지 않을 때가 있어요)
function loadImgTag(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('그림을 읽지 못했어요'));
    img.src = src;
  });
}

// 사진 파일을 그림으로 읽어요. (휴대폰 사진의 회전 정보도 반영돼요)
async function loadImage(file) {
  if ('createImageBitmap' in window) {
    try { return await withTimeout(createImageBitmap(file, { imageOrientation: 'from-image' }), 15000); } catch { /* 아래 방법으로 다시 시도 */ }
  }
  const url = URL.createObjectURL(file);
  try {
    return await withTimeout(loadImgTag(url), 15000);
  } finally {
    URL.revokeObjectURL(url);
  }
}

function draw(source, width, height, quality) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff'; // 투명한 PNG는 JPEG로 바꾸면 검게 나와서 흰 바탕을 먼저 깔아요
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(source, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}

// ★ 핵심 함수: 사진 파일 → 줄인 JPEG
// 결과: { dataUrl, width, height, bytes, originalBytes, kept(원본 그대로 썼는지) }
export async function compressImage(file, { maxSide = MAX_SIDE, quality = QUALITY } = {}) {
  let source;
  try {
    source = await loadImage(file);
  } catch {
    const heic = /hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name);
    throw new Error(heic
      ? '이 브라우저는 아이폰 HEIC 사진을 열 수 없어요. 사진을 스크린샷으로 찍어서 올리거나, 휴대폰에서 바로 찍어 주세요.'
      : '이 사진을 열 수 없어요. 다른 사진으로 시도해 주세요.');
  }
  const { width, height } = fitSize(source.width, source.height, maxSide);
  let q = quality;
  let dataUrl = draw(source, width, height, q);
  // 그래도 너무 크면 화질을 조금씩 낮춰요 (아주 복잡한 사진일 때만 일어나요)
  while (dataUrlBytes(dataUrl) > MAX_BYTES && q > 0.4) {
    q -= 0.15;
    dataUrl = draw(source, width, height, q);
  }
  const resized = width !== source.width || height !== source.height;
  source.close?.(); // 다 쓴 그림은 정리해요 (메모리 절약)

  // 이미 작은 사진이라 줄여도 더 가벼워지지 않으면 → 원본을 그대로 써요
  if (!resized && SAFE_TYPES.includes(file.type) && file.size <= dataUrlBytes(dataUrl) && file.size <= MAX_BYTES) {
    dataUrl = await readAsDataUrl(file);
    return { dataUrl, width, height, bytes: file.size, originalBytes: file.size, kept: true };
  }
  return { dataUrl, width, height, bytes: dataUrlBytes(dataUrl), originalBytes: file.size, kept: false };
}

const SAFE_TYPES = ['image/jpeg', 'image/png', 'image/webp']; // 서버가 그대로 받을 수 있는 형식

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('사진을 읽지 못했어요. 다시 시도해 주세요.'));
    reader.readAsDataURL(file);
  });
}

// 기록용 작은 사진(썸네일) 만들기 — 큰 사진은 브라우저 저장 공간(약 5MB)을 금방 채워서, 작은 것만 저장해요
// ★ 3초 안에 못 만들면 포기해요(썸네일 없이 기록돼요). 썸네일 때문에 답변 화면이 늦어지면 안 되니까요.
export async function makeThumbnail(dataUrl, side = THUMB_SIDE) {
  let source;
  if ('createImageBitmap' in window) {
    try { source = await withTimeout(fetch(dataUrl).then((r) => r.blob()).then((b) => createImageBitmap(b)), 3000); } catch { /* 아래 방법으로 */ }
  }
  if (!source) source = await withTimeout(loadImgTag(dataUrl), 3000, '썸네일을 만들지 못했어요');
  const { width, height } = fitSize(source.width, source.height, side);
  const thumb = draw(source, width, height, 0.7); // 보통 5~10KB 정도예요
  source.close?.();
  return thumb;
}
