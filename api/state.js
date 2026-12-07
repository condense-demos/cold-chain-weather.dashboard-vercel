// GET /api/state — polled by the dashboard UI.
import { loadState } from '../server/store.js';
import { emptyState } from '../server/reduce.js';

export default async function handler(req, res) {
  res.setHeader('cache-control', 'no-store');
  res.status(200).json((await loadState()) ?? emptyState());
}
