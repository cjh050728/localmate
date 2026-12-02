// Vercel 배포용 — 현재 모드(실제 AI / 테스트) 알려주기
import { handleStatus } from '../lib/handlers.js';

export default function handler(req, res) {
  const r = handleStatus();
  res.status(r.status).json(r.json);
}
