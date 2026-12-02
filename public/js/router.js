// ─────────────────────────────────────────────
// 페이지 이동(라우팅)
// 주소 뒤의 "#/ask", "#/answer/abc123" 같은 부분을 읽어서 어떤 화면을 보여줄지 정해요.
// 이렇게 하면 서버 설정 없이도 여러 페이지가 있는 앱처럼 움직여요. (해시 라우팅)
// ─────────────────────────────────────────────

// "#/answer/abc?x=1" → { path: '/answer/abc', parts: ['answer','abc'], query: { x: '1' } }
export function parseHash(hash = '') {
  const raw = String(hash).replace(/^#/, '') || '/';
  const [pathname, search = ''] = raw.split('?');
  const parts = pathname.split('/').filter(Boolean).map((p) => {
    try { return decodeURIComponent(p); } catch { return p; }
  });
  return { path: '/' + parts.join('/'), parts, query: Object.fromEntries(new URLSearchParams(search)) };
}

// routes: [{ path: '/answer/:id', ... }] 중에서 주소와 맞는 것을 찾아요.
// ":id" 처럼 앞에 콜론이 붙은 부분은 아무 값이나 받아서 params.id 로 넘겨줘요.
export function matchRoute(routes, hash) {
  const { parts, query } = parseHash(hash);
  for (const route of routes) {
    const pattern = route.path.split('/').filter(Boolean);
    if (pattern.length !== parts.length) continue;
    const params = {};
    const ok = pattern.every((seg, i) => {
      if (seg.startsWith(':')) { params[seg.slice(1)] = parts[i]; return true; }
      return seg === parts[i];
    });
    if (ok) return { route, params, query };
  }
  return null;
}
