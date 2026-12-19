import { NextResponse } from 'next/server';
import { readDb, isAuthed } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Best-effort IP -> location, cached in memory so we don't hit the lookup
// service on every console refresh.
const geoCache = new Map();
async function geoFromIp(ip) {
  if (!ip || ip === '127.0.0.1' || ip === '::1') return null;
  if (geoCache.has(ip)) return geoCache.get(ip);
  let geo = null;
  try {
    const r = await fetch(`https://ipapi.co/${ip}/json/`, { cache: 'no-store' });
    if (r.ok) {
      const d = await r.json();
      if (!d.error) {
        geo = {
          city: d.city || '',
          region: d.region || '',
          country: d.country_name || d.country || '',
          org: d.org || '',
        };
      }
    }
  } catch {
    geo = null;
  }
  geoCache.set(ip, geo);
  return geo;
}

// GET /api/admin/users/:id/activity — recent activity for one user, newest first.
export async function GET(req, { params }) {
  if (!(await isAuthed(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = await readDb();
  const user = (db.users || []).find((u) => u.id === params.id) || null;

  const all = Array.isArray(db.activity) ? db.activity : [];
  // Match by userId, and also by anonymous sessions tied to this user's email
  // typed during signup/login (value captured in an email field).
  const email = (user?.email || '').toLowerCase();
  const mine = all.filter((e) => {
    if (e.userId && e.userId === params.id) return true;
    if (email && typeof e.value === 'string' && e.value.toLowerCase() === email) return true;
    return false;
  });

  // Pull in every event from sessions that are linked to this user, so anonymous
  // pre-login events in the same session show up too.
  const sessions = new Set(mine.map((e) => e.sessionId).filter((s) => s && s !== 'anon'));
  const events = all
    .filter((e) => (e.userId && e.userId === params.id) || sessions.has(e.sessionId))
    .sort((a, b) => b.ts - a.ts)
    .slice(0, 500);

  const latest = events[0];
  let location = null;
  if (latest) {
    location = {
      ip: latest.ip || '',
      tz: latest.tz || '',
      lang: latest.lang || '',
      city: latest.city || '',
      region: latest.region || '',
      country: latest.country || '',
    };
    if (!location.country && latest.ip) {
      const geo = await geoFromIp(latest.ip);
      if (geo) {
        location.city = location.city || geo.city;
        location.region = location.region || geo.region;
        location.country = geo.country;
        location.org = geo.org;
      }
    }
  }

  return NextResponse.json({ events, location, count: events.length });
}
