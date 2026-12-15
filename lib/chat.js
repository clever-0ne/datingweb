/**
 * Live chat between a signed-in user and the admin.
 * One thread per user in `db.chats`. The caller owns the writeDb().
 */

export const MAX_TEXT = 1000;
const MAX_MESSAGES = 300;

export function cleanText(text) {
  return String(text ?? '').replace(/\r\n/g, '\n').trim().slice(0, MAX_TEXT);
}

export function findThread(db, userId) {
  return (db.chats || []).find((t) => t.userId === userId) || null;
}

function ensureThread(db, profile) {
  db.chats = db.chats || [];
  let t = findThread(db, profile.id);
  if (!t) {
    t = { userId: profile.id, name: '', email: '', messages: [], userUnread: 0, adminUnread: 0, updatedAt: null };
    db.chats.push(t);
  }
  t.name = profile.name || t.name || 'User';
  t.email = profile.email || t.email || '';
  return t;
}

export function addMessage(db, profile, from, text) {
  const t = ensureThread(db, profile);
  const msg = {
    id: `M-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    from, // 'user' | 'admin'
    text,
    at: new Date().toISOString(),
  };
  t.messages.push(msg);
  if (t.messages.length > MAX_MESSAGES) t.messages = t.messages.slice(-MAX_MESSAGES);
  if (from === 'user') t.adminUnread = (t.adminUnread || 0) + 1;
  else t.userUnread = (t.userUnread || 0) + 1;
  t.updatedAt = msg.at;
  return { thread: t, msg };
}

/** Thread list for the admin console, newest first. */
export function threadSummaries(db) {
  return (db.chats || [])
    .filter((t) => t.messages?.length)
    .map((t) => {
      const last = t.messages[t.messages.length - 1];
      return {
        userId: t.userId,
        name: t.name,
        email: t.email,
        adminUnread: t.adminUnread || 0,
        updatedAt: t.updatedAt,
        last: last ? { from: last.from, text: last.text.slice(0, 120), at: last.at } : null,
      };
    })
    .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
}
