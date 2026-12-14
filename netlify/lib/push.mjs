// Gemeinsame Helfer fuer die Push-Erinnerungen.
import { getStore } from '@netlify/blobs';
import webpush from 'web-push';

// 'strong': Lesen sieht sofort, was gerade geschrieben wurde (Standard waere 'eventual', bis zu 60 s Verzoegerung).
export const subs = () => getStore({ name: 'letterpot-subscriptions', consistency: 'strong' });
const config = () => getStore({ name: 'letterpot-config', consistency: 'strong' });

// VAPID-Schluessel werden beim ersten Aufruf erzeugt und in Netlify Blobs abgelegt,
// damit keine Umgebungsvariablen eingerichtet werden muessen.
export async function vapid() {
  const store = config();
  let keys = await store.get('vapid', { type: 'json' });
  if (!keys) {
    keys = webpush.generateVAPIDKeys();
    await store.setJSON('vapid', keys);
  }
  return keys;
}

export async function setup(siteUrl) {
  const keys = await vapid();
  const env = (globalThis.Netlify && Netlify.env && Netlify.env.get('URL')) || process.env.URL;
  const url = [siteUrl, env].find(u => typeof u === 'string' && u.startsWith('https://') && !u.includes('localhost'));
  const subject = url ? url.replace(/\/$/, '') : 'mailto:letterpot@users.noreply.github.com';
  webpush.setVapidDetails(subject, keys.publicKey, keys.privateKey);
  return keys;
}

export const idFor = endpoint => {
  let h = 2166136261;
  for (const c of endpoint) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return 's' + (h >>> 0).toString(36) + endpoint.length.toString(36);
};

const MSG = {
  de: [
    'Bereit, ein paar Rätsel zu knacken, Baby?',
    'Hey {n}, denk an dein Learning heute!',
    "Dein Buchstabentopf ist frisch gefüllt. Los geht's, {n}!",
    'Fünf Minuten, ein paar Wörter, ein klarer Kopf. Bereit, {n}?',
    'Das Tagesrätsel wartet auf dich, {n}. Holst du heute Gold?',
    'Kleines Gehirnjogging gefällig, {n}?',
    'Neuer Tag, neue Wörter. Zeig, was du drauf hast!',
    '{n}, deine Trophäen vermissen dich schon.'
  ],
  en: [
    'Ready to crack some words, baby?',
    "Hey {n}, don't forget your learning today!",
    "Your letter pot is freshly filled. Let's go, {n}!",
    'Five minutes, a few words, a clear head. Ready, {n}?',
    "Today's puzzle is waiting, {n}. Going for gold?",
    'Fancy a little brain workout, {n}?',
    "New day, new words. Show what you've got!",
    '{n}, your trophies are missing you.'
  ]
};

export function message(rec, seed = Date.now()) {
  const list = MSG[rec.lang === 'de' ? 'de' : 'en'];
  const name = (rec.name || '').trim() || (rec.lang === 'de' ? 'du' : 'friend');
  const body = list[Math.floor(seed / 86400000 + (rec.salt || 0)) % list.length].replace('{n}', name);
  return JSON.stringify({ title: 'Letterpot', body, url: './' });
}

export async function send(rec, payload) {
  try {
    const r = await webpush.sendNotification(rec.sub, payload, { TTL: 86400, urgency: 'high', contentEncoding: 'aes128gcm' });
    return { status: 'ok', code: r && r.statusCode };
  } catch (e) {
    const code = e && e.statusCode, detail = String((e && (e.body || e.message)) || e).slice(0, 300);
    console.error('push failed', code, detail);
    return { status: code === 404 || code === 410 ? 'gone' : 'error', code, detail };
  }
}

// Lokales Datum und Minuten seit Mitternacht in der Zeitzone des Geraets.
export function localNow(tz, now = new Date()) {
  let parts;
  try {
    parts = new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'UTC', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  } catch {
    return localNow('UTC', now);
  }
  const g = t => parts.find(p => p.type === t).value;
  return { date: `${g('year')}-${g('month')}-${g('day')}`, min: +g('hour') * 60 + +g('minute') };
}

// Faellig, wenn die Uhrzeit erreicht ist (bis zu 2 Stunden Nachlauf) und heute noch nichts geschickt wurde.
export function due(rec, now = new Date()) {
  const [h, m] = String(rec.time || '19:00').split(':').map(Number);
  const target = h * 60 + m, t = localNow(rec.tz, now);
  return rec.lastSent !== t.date && t.min >= target && t.min < target + 120 ? t.date : null;
}
