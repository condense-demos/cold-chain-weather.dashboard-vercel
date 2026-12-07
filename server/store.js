// State store: Upstash Redis (REST) in production, in-memory in local dev.
const URL_ = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
const KEY = 'cw:state:v1';

async function redis(cmd) {
  const res = await fetch(URL_, {
    method: 'POST',
    headers: { authorization: `Bearer ${TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify(cmd),
  });
  if (!res.ok) throw new Error(`redis ${res.status}`);
  return (await res.json()).result;
}

export const usingRedis = !!(URL_ && TOKEN);
globalThis.__cwState ??= null;

export async function loadState() {
  if (!usingRedis) return globalThis.__cwState;
  const raw = await redis(['GET', KEY]);
  return raw ? JSON.parse(raw) : null;
}

export async function saveState(state) {
  if (!usingRedis) { globalThis.__cwState = state; return; }
  await redis(['SET', KEY, JSON.stringify(state), 'EX', String(Math.max(60, Math.round(Number(process.env.DATA_RETENTION_MIN || 60) * 60)))]);
}
