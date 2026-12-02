// ─────────────────────────────────────────────
// 로컬메이트 서버 — 설치할 것 없이 `node server.js` 로 실행돼요. (Node.js 20 이상)
// 1) public 폴더의 화면 파일을 보여주고
// 2) /api/... 주소로 오는 AI 요청을 처리해요.
// ─────────────────────────────────────────────
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleStatus, handleAsk, handleCorrect, handleLocalSearch } from './lib/handlers.js';

// .env 파일이 있으면 읽어요 (API 키를 코드에 직접 쓰지 않기 위해)
// (자동 테스트는 LOCALMATE_NO_ENV_FILE=1 로 켜서 .env를 읽지 않아요 → 진짜 AI를 부르지 않아 사용량이 줄지 않아요)
if (!process.env.LOCALMATE_NO_ENV_FILE) {
  try { process.loadEnvFile(); } catch { /* .env 없으면 테스트 모드 */ }
}

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public');
const PORT = Number(process.env.PORT) || 3000;
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json',
};

// 같은 사람이 너무 많이 요청하면 잠깐 막아요 (API 비용 보호)
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  list.push(now);
  hits.set(ip, list);
  return list.length > 40; // 10분에 40번
}

function readBody(req, limit = 9 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > limit) { reject(new Error('too_large')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString('utf8')) : {}); } catch { resolve({}); } });
    req.on('error', reject);
  });
}

function sendJson(res, status, obj) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(obj));
}

const ROUTES = { '/api/ask': handleAsk, '/api/correct': handleCorrect, '/api/local-search': handleLocalSearch };

// 요청 하나에서 예상 못 한 오류가 나도 서버 전체가 꺼지지 않게 감싸요
const server = http.createServer((req, res) => {
  handle(req, res).catch((err) => {
    console.error(err);
    if (!res.headersSent) sendJson(res, 500, { error: '서버에서 문제가 생겼어요.' });
    else res.end();
  });
});

async function handle(req, res) {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/api/status') { const r = handleStatus(); return sendJson(res, r.status, r.json); }
  if (ROUTES[url.pathname]) {
    if (req.method !== 'POST') return sendJson(res, 405, { error: 'POST만 가능해요.' });
    if (rateLimited(req.socket.remoteAddress)) return sendJson(res, 429, { error: '요청이 너무 많아요. 잠시 후 다시 시도해 주세요.' });
    let body;
    try { body = await readBody(req); } catch { return sendJson(res, 413, { error: '보낸 데이터가 너무 커요.' }); }
    const r = await ROUTES[url.pathname](body);
    return sendJson(res, r.status, r.json);
  }
  if (url.pathname.startsWith('/api/')) return sendJson(res, 404, { error: '없는 주소예요.' });

  // 화면 파일 보여주기 (public 폴더 밖은 접근 불가)
  let decoded;
  try { decoded = decodeURIComponent(url.pathname); } catch { res.writeHead(400); return res.end('Bad request'); } // 깨진 % 글자
  let file = path.normalize(path.join(ROOT, decoded));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
  try {
    const stat = await fs.stat(file).catch(() => null);
    if (!stat || stat.isDirectory()) file = path.join(ROOT, 'index.html');
    const data = await fs.readFile(file);
    // no-cache: 브라우저가 매번 "바뀐 게 있나?" 확인해요 → 코드를 고친 뒤 Ctrl+F5 없이도 새 화면이 보여요
    res.writeHead(200, { 'Content-Type': MIME[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
    res.end(data);
  } catch {
    res.writeHead(404); res.end('Not found');
  }
}

server.listen(PORT, () => {
  const live = Boolean(process.env.GEMINI_API_KEY);
  console.log(`\n  로컬메이트 실행 중 → http://localhost:${PORT}`);
  console.log(live ? '  🟢 실제 AI 모드 (Gemini 연결됨)\n' : '  🟡 테스트 모드 (API 키 없음 — 예시 답변만 나와요)\n');
});
