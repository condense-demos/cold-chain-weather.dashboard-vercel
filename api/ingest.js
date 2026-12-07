// POST /api/ingest — called by the Condense dashboard output connector.
import { loadState, saveState, usingRedis } from '../server/store.js';
import { reduce } from '../server/reduce.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const expected = process.env.INGEST_TOKEN || (process.env.VERCEL ? null : 'dev-token');
  if (!expected) return res.status(500).json({ error: 'INGEST_TOKEN is not configured' });
  if (req.headers.authorization !== `Bearer ${expected}`) return res.status(401).json({ error: 'unauthorized' });
  const records = req.body?.records;
  if (!Array.isArray(records)) return res.status(400).json({ error: 'body must be {records: [...]}' });
  if (process.env.VERCEL && !usingRedis) return res.status(500).json({ error: 'Serverless needs a shared store: set UPSTASH_REDIS_REST_URL/TOKEN' });
  const next = reduce(await loadState(), records);
  await saveState(next);
  res.status(200).json({ accepted: records.length });
}
