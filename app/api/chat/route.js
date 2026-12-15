import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { addMessage, cleanText, findThread } from '@/lib/chat';
import { deliverAdminPush } from '@/lib/push';

export const dynamic = 'force-dynamic';

/** The signed-in user's chat. `?read=1` marks the admin's replies as seen. */
export async function GET(req) {
  const session = await currentUser(req);
  if (!session?.profile) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const db = await readDb();
  const t = findThread(db, session.profile.id);
  const markRead = new URL(req.url).searchParams.get('read') === '1';

  if (t && markRead && t.userUnread) {
    t.userUnread = 0;
    await writeDb(db);
  }

  return NextResponse.json({
    ok: true,
    messages: t?.messages || [],
    unread: t?.userUnread || 0,
  });
}

/** User sends a message to the admin. */
export async function POST(req) {
  const session = await currentUser(req);
  if (!session?.profile) return NextResponse.json({ error: 'Not signed in.' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const text = cleanText(body.text);
  if (!text) return NextResponse.json({ error: 'Message is empty.' }, { status: 400 });

  const db = await readDb();
  const { thread, msg } = addMessage(db, session.profile, 'user', text);
  thread.userUnread = 0; // the user is looking at the chat
  await writeDb(db);

  // Never fail the send because a push service is down.
  try {
    await deliverAdminPush(db, { title: `New chat from ${thread.name}`, body: text.slice(0, 140) });
  } catch {}

  return NextResponse.json({ ok: true, message: msg, messages: thread.messages });
}
