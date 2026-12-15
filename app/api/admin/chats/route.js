import { NextResponse } from 'next/server';
import { readDb, isAuthed } from '@/lib/db';
import { threadSummaries } from '@/lib/chat';

export const dynamic = 'force-dynamic';

/** All chat threads for the admin console, newest first, with unread counts. */
export async function GET(req) {
  if (!(await isAuthed(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = await readDb();
  const threads = threadSummaries(db);
  const unread = threads.reduce((n, t) => n + t.adminUnread, 0);
  return NextResponse.json({ ok: true, threads, unread });
}
