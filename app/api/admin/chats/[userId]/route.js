import { NextResponse } from 'next/server';
import { readDb, writeDb, isAuthed } from '@/lib/db';
import { addMessage, cleanText, findThread } from '@/lib/chat';
import { pushNotification } from '@/lib/notifications';
import { deliverPush } from '@/lib/push';

export const dynamic = 'force-dynamic';

/** One conversation. Opening it marks the user's messages as read. */
export async function GET(req, { params }) {
  if (!(await isAuthed(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = await readDb();
  const t = findThread(db, params.userId);
  if (!t) return NextResponse.json({ error: 'Chat not found.' }, { status: 404 });

  if (t.adminUnread) {
    t.adminUnread = 0;
    await writeDb(db);
  }
  return NextResponse.json({ ok: true, thread: t });
}

/** Admin replies. The user gets a bell notification and a push. */
export async function POST(req, { params }) {
  if (!(await isAuthed(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const text = cleanText(body.text);
  if (!text) return NextResponse.json({ error: 'Message is empty.' }, { status: 400 });

  const db = await readDb();
  const existing = findThread(db, params.userId);
  if (!existing) return NextResponse.json({ error: 'Chat not found.' }, { status: 404 });

  const profile = { id: existing.userId, name: existing.name, email: existing.email };
  const { thread } = addMessage(db, profile, 'admin', text);
  thread.adminUnread = 0;
  pushNotification(db, thread.userId, { title: 'New message from support', body: text.slice(0, 140), kind: 'info' });
  await writeDb(db);

  try {
    await deliverPush(db, thread.userId, { title: 'Support replied', body: text.slice(0, 140), url: '/dashboard?chat=1' });
  } catch {}

  return NextResponse.json({ ok: true, thread });
}
