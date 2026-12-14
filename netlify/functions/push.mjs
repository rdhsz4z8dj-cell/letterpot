// API fuer die App: Schluessel holen, Erinnerung an- und abmelden, Test senden.
import { subs, vapid, setup, idFor, message, send } from '../lib/push.mjs';

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const clean = (s, n) => String(s || '').slice(0, n);

export default async (req, context) => {
  const action = new URL(req.url).pathname.split('/').pop();
  if (req.method === 'GET' && action === 'key') return json({ key: (await vapid()).publicKey });
  if (req.method !== 'POST') return json({ error: 'method' }, 405);
  let body;
  try { body = await req.json(); } catch { return json({ error: 'json' }, 400); }
  const sub = body.sub;
  const endpoint = sub && sub.endpoint || body.endpoint;
  if (typeof endpoint !== 'string' || !endpoint.startsWith('https://')) return json({ error: 'endpoint' }, 400);
  const id = idFor(endpoint), store = subs();

  if (action === 'subscribe') {
    if (!sub.keys || !sub.keys.p256dh || !sub.keys.auth) return json({ error: 'keys' }, 400);
    const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(body.time) ? body.time : '19:00';
    const old = await store.get(id, { type: 'json' });
    await store.setJSON(id, {
      sub: { endpoint, keys: { p256dh: clean(sub.keys.p256dh, 200), auth: clean(sub.keys.auth, 100) } },
      time, tz: clean(body.tz, 60) || 'UTC', lang: body.lang === 'de' ? 'de' : 'en', name: clean(body.name, 20),
      lastSent: old ? old.lastSent : null, salt: old ? old.salt : Math.floor(Math.random() * 8)
    });
    return json({ ok: true });
  }
  if (action === 'unsubscribe') {
    await store.delete(id);
    return json({ ok: true });
  }
  if (action === 'test') {
    const rec = await store.get(id, { type: 'json' });
    if (!rec) return json({ error: 'unknown' }, 404);
    await setup(context && context.site && context.site.url);
    const r = await send(rec, message(rec, Date.now() + 86400000 * Math.floor(Math.random() * 8)));
    if (r.status === 'gone') await store.delete(id);
    return json(r, r.status === 'ok' ? 200 : 502);
  }
  return json({ error: 'action' }, 404);
};

export const config = { path: ['/api/push/key', '/api/push/subscribe', '/api/push/unsubscribe', '/api/push/test'] };
