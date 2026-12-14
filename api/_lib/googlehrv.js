/**
 * «HFV in den Vordergrund» (Noah 29.11.2026 «2b»): the HRV of one night from Fitbit (Google Health), for the morning message of api/push.js.
 * The value is only read and handed to the message: it is never written to storage, never logged. «Neue Bestwerte» (Noah 13.12.2026) reads the
 * resting pulse of the same morning the same way (readRhr). A missing login, a refusal or a night that is
 * not there yet gives null (the caller looks again later). The access is the Health-only one of api/_lib/google.js (same kept token key).
 */
import { TOKEN_URL, API, SCOPES, OWNER_GOOGLE } from './google.js';
import { listFilter, daysFrom } from './googledays.js';

const TYPE = 'daily-heart-rate-variability';
const TYPE_RHR = 'daily-resting-heart-rate';

/** An access with only the Health scopes, from the kept refresh token (the same one «Mit Google verbinden» keeps). */
async function healthAccess({ cfg, store, doFetch, now }) {
  const kept = JSON.parse((await store.get(OWNER_GOOGLE.health)) || 'null');
  if (kept?.access_token && (kept.expires_at ?? 0) - 60_000 > now()) return kept.access_token;
  const raw = await store.get(OWNER_GOOGLE.tokens);
  const refresh = raw ? JSON.parse(raw).refresh_token : null;
  if (!refresh) return null;
  const res = await doFetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: cfg.google.clientId, client_secret: cfg.google.clientSecret, grant_type: 'refresh_token', refresh_token: refresh, scope: SCOPES.join(' ') }).toString(),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.access_token) return null;
  await store.set(OWNER_GOOGLE.health, JSON.stringify({ access_token: body.access_token, expires_at: now() + (Number(body.expires_in) || 3600) * 1000 }));
  return body.access_token;
}

/** The HRV (ms) of the night that ends on `date` (YYYY-MM-DD), or null. */
export async function readHrv({ cfg, store, doFetch, now = () => Date.now(), date }) {
  try {
    if (!store || !cfg?.google?.clientId || !cfg?.google?.clientSecret) return null;
    const token = await healthAccess({ cfg, store, doFetch, now });
    if (!token) return null;
    const q = new URLSearchParams({ filter: listFilter(TYPE, date, date), pageSize: '10' });
    const res = await doFetch(`${API}/dataTypes/${TYPE}/dataPoints?${q}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      console.log(`push hfv: google ${res.status}`);
      return null;
    }
    const body = await res.json().catch(() => ({}));
    const row = daysFrom({ hrv: body.dataPoints ?? [] }, date, date).find((r) => r.date === date);
    return Number.isFinite(row?.hrvMs) ? row.hrvMs : null;
  } catch {
    return null;
  }
}

/** The resting pulse (bpm) of the day `date` (YYYY-MM-DD), or null. Read only, never kept. */
export async function readRhr({ cfg, store, doFetch, now = () => Date.now(), date }) {
  try {
    if (!store || !cfg?.google?.clientId || !cfg?.google?.clientSecret) return null;
    const token = await healthAccess({ cfg, store, doFetch, now });
    if (!token) return null;
    const q = new URLSearchParams({ filter: listFilter(TYPE_RHR, date, date), pageSize: '10' });
    const res = await doFetch(`${API}/dataTypes/${TYPE_RHR}/dataPoints?${q}`, { headers: { Authorization: `Bearer ${token}` } });
    if (!res.ok) {
      console.log(`push rhr: google ${res.status}`);
      return null;
    }
    const body = await res.json().catch(() => ({}));
    const row = daysFrom({ rhr: body.dataPoints ?? [] }, date, date).find((r) => r.date === date);
    return Number.isFinite(row?.restingHr) ? row.restingHr : null;
  } catch {
    return null;
  }
}
