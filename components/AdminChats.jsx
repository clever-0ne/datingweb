'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Send } from 'lucide-react';

const LIST_MS = 5000;
const THREAD_MS = 4000;

const fmt = (iso) => {
  try {
    const d = new Date(iso);
    const today = new Date().toDateString() === d.toDateString();
    return today
      ? d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  } catch { return ''; }
};

/** Run `fn` now and every `ms` while the tab is visible. */
function usePoll(fn, ms, enabled = true) {
  useEffect(() => {
    if (!enabled) return;
    fn();
    let id = null;
    const start = () => { clearInterval(id); if (!document.hidden) id = setInterval(fn, ms); };
    const onVis = () => { if (!document.hidden) fn(); start(); };
    start();
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVis); };
  }, [fn, ms, enabled]);
}

/**
 * Unread chat count for the console's tab badge. Also shows it in the browser
 * tab title, so a new message is noticed from another tab.
 */
export function useChatUnread() {
  const [unread, setUnread] = useState(0);
  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/chats', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setUnread(data.unread || 0);
    } catch {}
  }, []);
  usePoll(load, LIST_MS);

  useEffect(() => {
    const base = document.title.replace(/^\(\d+\+?\)\s*/, '');
    document.title = unread ? `(${unread}) ${base}` : base;
  }, [unread]);

  return unread;
}

export default function AdminChats() {
  const [threads, setThreads] = useState([]);
  const [active, setActive] = useState(null); // userId
  const [thread, setThread] = useState(null);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const listRef = useRef(null);

  const loadList = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/chats', { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setThreads(data.threads || []);
    } catch {}
  }, []);

  const loadThread = useCallback(async () => {
    if (!active) return;
    try {
      const res = await fetch(`/api/admin/chats/${encodeURIComponent(active)}`, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      setThread(data.thread || null);
    } catch {}
  }, [active]);

  usePoll(loadList, LIST_MS);
  usePoll(loadThread, THREAD_MS, Boolean(active));

  useEffect(() => { setThread(null); setText(''); setError(''); }, [active]);

  useEffect(() => {
    if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [thread?.messages?.length]);

  const send = async (e) => {
    e?.preventDefault();
    const body = text.trim();
    if (!body || sending || !active) return;
    setSending(true);
    setError('');
    try {
      const res = await fetch(`/api/admin/chats/${encodeURIComponent(active)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'Reply not sent.');
      setThread(data.thread);
      setText('');
      loadList();
    } catch (err) {
      setError(err.message || 'Reply not sent.');
    } finally {
      setSending(false);
    }
  };

  const current = threads.find((t) => t.userId === active);

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-white/10 dark:bg-slate-900">
      <div className="grid md:grid-cols-[300px_1fr]" style={{ height: 'min(640px, calc(100dvh - 220px))', minHeight: 420 }}>
        {/* Conversation list */}
        <div className={`${active ? 'hidden md:flex' : 'flex'} min-h-0 flex-col border-r border-slate-200 dark:border-white/10`}>
          <div className="border-b border-slate-200 px-4 py-3 text-sm font-semibold text-slate-900 dark:border-white/10 dark:text-white">
            Conversations
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto">
            {threads.length === 0 && (
              <p className="p-6 text-center text-sm text-slate-500 dark:text-gray-400">No messages yet.</p>
            )}
            {threads.map((t) => (
              <button
                key={t.userId}
                type="button"
                onClick={() => setActive(t.userId)}
                className={`flex w-full items-start gap-3 border-b border-slate-100 px-4 py-3 text-left transition dark:border-white/5 ${
                  active === t.userId ? 'bg-slate-100 dark:bg-white/10' : 'hover:bg-slate-50 dark:hover:bg-white/5'
                }`}
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-900 text-sm font-semibold text-white dark:bg-white dark:text-slate-900">
                  {(t.name || '?').charAt(0).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className={`truncate text-sm ${t.adminUnread ? 'font-bold' : 'font-medium'} text-slate-900 dark:text-white`}>{t.name}</span>
                    <span className="shrink-0 text-[11px] text-slate-400">{fmt(t.updatedAt)}</span>
                  </span>
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-slate-500 dark:text-gray-400">
                      {t.last?.from === 'admin' ? 'You: ' : ''}{t.last?.text}
                    </span>
                    {t.adminUnread > 0 && (
                      <span className="shrink-0 rounded-full bg-[#e82127] px-1.5 py-0.5 text-[10px] font-bold text-white">{t.adminUnread}</span>
                    )}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Conversation */}
        <div className={`${active ? 'flex' : 'hidden md:flex'} min-h-0 flex-col`}>
          {!active ? (
            <div className="grid flex-1 place-items-center p-6 text-sm text-slate-500 dark:text-gray-400">
              Select a conversation to reply.
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-3 dark:border-white/10">
                <button type="button" onClick={() => setActive(null)} className="md:hidden" aria-label="Back to conversations">
                  <ArrowLeft size={18} className="text-slate-600 dark:text-gray-300" />
                </button>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{current?.name || thread?.name}</p>
                  <p className="truncate text-xs text-slate-500 dark:text-gray-400">{current?.email || thread?.email}</p>
                </div>
              </div>

              <div ref={listRef} className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto bg-slate-50 px-4 py-4 dark:bg-slate-950/40">
                {!thread && <p className="m-auto text-sm text-slate-400">Loading…</p>}
                {thread?.messages?.map((m) => (
                  <div key={m.id} className={`flex max-w-[80%] flex-col ${m.from === 'admin' ? 'items-end self-end' : 'items-start self-start'}`}>
                    <div
                      className={`whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm ${
                        m.from === 'admin'
                          ? 'rounded-br-sm bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                          : 'rounded-bl-sm border border-slate-200 bg-white text-slate-900 dark:border-white/10 dark:bg-slate-800 dark:text-white'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="mt-0.5 text-[10px] text-slate-400">{fmt(m.at)}</span>
                  </div>
                ))}
              </div>

              {error && <p className="px-4 pt-2 text-xs text-[#e82127]">{error}</p>}
              <form onSubmit={send} className="flex items-end gap-2 border-t border-slate-200 p-3 dark:border-white/10">
                <textarea
                  rows={1}
                  maxLength={1000}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) send(e); }}
                  placeholder="Write a reply…"
                  className="max-h-28 min-h-[40px] flex-1 resize-none rounded-xl border border-gray-300 bg-white px-3 py-2 text-base text-black focus:border-brand focus:outline-none sm:text-sm dark:border-gray-600 dark:bg-gray-800 dark:text-white"
                />
                <button
                  type="submit"
                  disabled={!text.trim() || sending}
                  aria-label="Send reply"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-slate-900 text-white transition active:scale-95 disabled:opacity-50 dark:bg-white dark:text-slate-900"
                >
                  <Send size={16} />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
