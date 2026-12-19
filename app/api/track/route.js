import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { currentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// How many activity records to keep in total (oldest dropped first).
const MAX_TOTAL = 20000;
// Hard cap on events accepted in a single request.
const MAX_BATCH = 100;

const str = (v, n = 300) => (v == null ? '' : String(v).slice(0, n));

function clientIp(req) {
  const xff = req.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return req.headers.get('x-real-ip') || '';
}

// POST /api/track — ingest a batch of user activity events from the browser.
// Public (users aren't admins). Body: { userId?, sessionId, meta?, events: [] }
export async function POST(req) {
  const body = await req.json().catch(() => null);
  if (!body || !Array.isArray(body.events)) {
    return NextResponse.json({ error: 'events required' }, { status: 400 });
  }

  const ip = clientIp(req);
  const ua = str(req.headers.get('user-agent'), 400);

  // Link events to the signed-in user from their session cookie. This is the
  // reliable identity — the browser can't be trusted to send the right id — so
  // once a user logs in, everything they do shows under their account.
  let userId = null;
  try {
    const who = await currentUser(req);
    if (who?.profile?.id) userId = who.profile.id;
  } catch {
    userId = null;
  }
  if (!userId && body.userId) userId = str(body.userId, 64);
  const sessionId = str(body.sessionId, 64) || 'anon';
  const meta = body.meta || {};

  const now = Date.now();
  const records = body.events.slice(0, MAX_BATCH).map((e, i) => ({
    id: `${now}-${i}-${Math.random().toString(36).slice(2, 8)}`,
    userId,
    sessionId,
    kind: str(e.kind, 24) || 'event',      // page | tap | type | focus | blur_empty | session
    path: str(e.path, 300),                // page the event happened on
    field: str(e.field, 120),              // label/name of the input, for type/focus
    value: str(e.value, 500),              // what they typed (or tapped label)
    detail: str(e.detail, 300),            // freeform extra
    ts: Number(e.ts) || now,
    ip,
    ua,
    tz: str(meta.tz, 64),
    lang: str(meta.lang, 64),
    country: str(meta.country, 80),
    city: str(meta.city, 120),
    region: str(meta.region, 120),
  }));

  const db = await readDb();
  db.activity = Array.isArray(db.activity) ? db.activity : [];
  db.activity.push(...records);
  if (db.activity.length > MAX_TOTAL) {
    db.activity.splice(0, db.activity.length - MAX_TOTAL);
  }
  await writeDb(db);

  return NextResponse.json({ ok: true, stored: records.length });
}
