// Laeuft alle 15 Minuten und schickt faellige Tageserinnerungen.
import { subs, setup, message, send, due } from '../lib/push.mjs';

export default async (req, context) => {
  const store = subs();
  const { blobs } = await store.list();
  if (!blobs.length) return;
  await setup(context && context.site && context.site.url);
  let sent = 0;
  for (const { key } of blobs) {
    const rec = await store.get(key, { type: 'json' });
    if (!rec) continue;
    const date = due(rec);
    if (!date) continue;
    const r = await send(rec, message(rec));
    if (r.status === 'gone') await store.delete(key);
    else if (r.status === 'ok') { rec.lastSent = date; await store.setJSON(key, rec); sent++; }
  }
  console.log(`reminders: ${sent} sent of ${blobs.length}`);
};

export const config = { schedule: '*/15 * * * *' };
