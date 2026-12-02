// Vercel 배포용 — 실제 처리는 lib/handlers.js 에서 해요.
import { handleLocalSearch } from '../lib/handlers.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST만 가능해요.' });
  const r = await handleLocalSearch(req.body || {});
  res.status(r.status).json(r.json);
}
