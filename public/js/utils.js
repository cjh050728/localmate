// ─────────────────────────────────────────────
// 작은 도구 모음 (화면 여러 곳에서 같이 써요)
// ─────────────────────────────────────────────

// ★ AI가 준 글자나 사용자가 입력한 글자는 화면에 넣기 전에 꼭 이 함수를 거쳐요.
//   <script> 같은 글자가 들어와도 "코드"가 아니라 "글자"로만 보이게 해 줘요. (XSS 방지)
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

// ★ 바깥에서 온 링크(AI 검색 출처 등)는 http/https 주소만 허용해요.
//   "javascript:..." 같은 위험한 링크는 빈 글자로 바꿔서 누를 수 없게 해요.
export function safeUrl(url) {
  try {
    const u = new URL(String(url || ''));
    return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : '';
  } catch {
    return '';
  }
}

// AI가 준 글을 안전하게 화면용 HTML로 바꿔요. (먼저 esc로 이스케이프한 뒤)
//   **굵게** → <strong>, "- " 나 "* " 로 시작하는 줄 → 목록, 빈 줄 → 문단 나누기
export function formatAiText(text) {
  const blocks = [];
  let bullets = [];
  let para = [];
  const flushPara = () => { if (para.length) blocks.push(`<p>${para.join('<br>')}</p>`); para = []; };
  const flushList = () => { if (bullets.length) blocks.push(`<ul class="bullets">${bullets.map((b) => `<li>${b}</li>`).join('')}</ul>`); bullets = []; };
  const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  for (const raw of String(text ?? '').split(/\r?\n/)) {
    const line = raw.trim();
    const m = /^[-*•]\s+(.*)$/.exec(line);
    if (m) { flushPara(); bullets.push(inline(m[1])); }
    else if (!line) { flushPara(); flushList(); }
    else { flushList(); para.push(inline(line.replace(/^#+\s*/, ''))); }
  }
  flushPara();
  flushList();
  return blocks.join('');
}

// '2026-11-25' 또는 ISO 시간 → '2026.11.25'
export function formatDate(value) {
  // 날짜만 있는 글자는 그대로 바꿔요 (시간대 때문에 하루 밀리는 걸 막아요)
  const plain = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || ''));
  if (plain) return `${plain[1]}.${plain[2]}.${plain[3]}`;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

// 기록·보관함 항목마다 붙이는 고유 번호
export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

// "3분 전", "어제" 처럼 시간을 쉽게 보여줘요
export function timeAgo(ts, now = Date.now()) {
  const diff = Math.max(0, now - ts);
  const min = Math.floor(diff / 60000);
  if (min < 1) return '방금 전';
  if (min < 60) return `${min}분 전`;
  const hour = Math.floor(min / 60);
  if (hour < 24) return `${hour}시간 전`;
  const day = Math.floor(hour / 24);
  if (day === 1) return '어제';
  if (day < 7) return `${day}일 전`;
  const d = new Date(ts);
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

// 긴 글을 짧게 자르기 (목록에서 미리보기용)
export function truncate(text, max = 60) {
  const s = String(text ?? '').replace(/\s+/g, ' ').trim();
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}
