// Laeuft alle 15 Minuten und schickt faellige Tageserinnerungen.
import { subs, setup, message, send, due } from '../lib/push.mjs';

export default async () => {
  const store = subs();
  const { blobs } = await store.list();
  if (!blobs.length) return;
  await setup();
  let sent = 0;
  for (const { key } of blobs) {
    const rec = await store.get(key, { type: 'json' });
    if (!rec) continue;
    const date = due(rec);
    if (!date) continue;
    const r = await send(rec, message(rec));
    if (r === 'gone') await store.delete(key);
    else if (r === 'ok') { rec.lastSent = date; await store.setJSON(key, rec); sent++; }
  }
  console.log(`reminders: ${sent} sent of ${blobs.length}`);
};

export const config = { schedule: '*/15 * * * *' };
