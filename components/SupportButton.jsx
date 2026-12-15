'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, X, Send } from 'lucide-react';

export const SUPPORT_SIZE = 56;
const KEY = 'support-pos';
const MARGIN = 12;
const TAP_SLOP = 6; // px of movement before a press counts as a drag
const POLL_OPEN_MS = 4000;
const POLL_CLOSED_MS = 20000;

const clamp = (p) => ({
  x: Math.min(Math.max(MARGIN, p.x), window.innerWidth - SUPPORT_SIZE - MARGIN),
  y: Math.min(Math.max(MARGIN, p.y), window.innerHeight - SUPPORT_SIZE - MARGIN),
});

const defaultPos = () => ({
  x: window.innerWidth - SUPPORT_SIZE - 16,
  y: window.innerHeight - SUPPORT_SIZE - 24,
});

/** Tell InstallButton (and anything else) where the bubble is. */
const publish = (p) => {
  window.__supportPos = p;
  window.dispatchEvent(new CustomEvent('support-pos', { detail: p }));
};

const fmtTime = (iso) => {
  try { return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }); } catch { return ''; }
};

/**
 * Draggable live-chat bubble. A tap opens the chat with the admin; a drag moves
 * the bubble, and the spot is remembered on this device. Shows a badge when the
 * admin has replied and the chat is closed.
 */
export default function SupportButton() {
  const pathname = usePathname() || '';
  const hidden = pathname.startsWith('/console-');

  const [pos, setPos] = useState(null);
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(null); // null = unknown
  const [messages, setMessages] = useState([]);
  const [unread, setUnread] = useState(0);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const drag = useRef(null);
  const listRef = useRef(null);
  const openRef = useRef(false);
  openRef.current = open;

  useEffect(() => {
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch {}
    const p = clamp(saved && Number.isFinite(saved.x) ? saved : defaultPos());
    setPos(p);
    publish(p);

    const onResize = () => setPos((cur) => { const n = clamp(cur || defaultPos()); publish(n); return n; });
    window.addEventListener('resize', onResize);

    // A tapped "support replied" push lands on ?chat=1 — open the chat.
    try { if (new URLSearchParams(window.location.search).get('chat') === '1') setOpen(true); } catch {}

    return () => window.removeEventListener('resize', onResize);
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/chat${openRef.current ? '?read=1' : ''}`, { cache: 'no-store' });
      if (res.status === 401) { setSignedIn(false); setMessages([]); setUnread(0); return; }
      const data = await res.json();
      if (!data.ok) return;
      setSignedIn(true);
      setMessages(data.messages || []);
      setUnread(openRef.current ? 0 : data.unread || 0);
    } catch {}
  }, []);

  // Poll: fast while the chat is open, slow (badge only) while closed,
  // and not at all while the tab is in the background.
  useEffect(() => {
    if (hidden) return;
    load();
    let id = null;
    const start = () => {
      clearInterval(id);
      if (!document.hidden) id = setInterval(load, open ? POLL_OPEN_MS : POLL_CLOSED_MS);
    };
    const onVis = () => { if (!document.hidden) load(); start(); };
    start();
    document.addEventListener('visibilitychange', onVis);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', onVis); };
  }, [open, hidden, load]);

  // Keep the newest message in view.
  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [open, messages.length]);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('support-chat', { detail: open }));
  }, [open]);

  const send = async (e) => {
    e?.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setError('');
    // Show it straight away; the server's copy replaces it.
    const temp = { id: `tmp-${Date.now()}`, from: 'user', text: body, at: new Date().toISOString(), pending: true };
    setMessages((m) => [...m, temp]);
    setText('');
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: body }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || 'Message not sent.');
      setMessages(data.messages || []);
    } catch (err) {
      setMessages((m) => m.filter((x) => x.id !== temp.id));
      setText(body);
      setError(err.message || 'Message not sent.');
    } finally {
      setSending(false);
    }
  };

  if (hidden || !pos) return null;

  const onDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drag.current = { sx: e.clientX, sy: e.clientY, ox: pos.x, oy: pos.y, moved: false };
  };

  const onMove = (e) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < TAP_SLOP) return;
    d.moved = true;
    const n = clamp({ x: d.ox + dx, y: d.oy + dy });
    setPos(n);
    publish(n);
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.moved) {
      try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch {}
    } else {
      setOpen(true);
      setUnread(0);
    }
  };

  if (open) {
    return (
      <div className="chat-panel panel" role="dialog" aria-label="Live chat with support">
        <div className="chat-head">
          <div>
            <p className="text-sm font-semibold hi">Live chat</p>
            <p className="text-xs mut">We usually reply within minutes</p>
          </div>
          <button type="button" className="chat-close" aria-label="Close chat" onClick={() => setOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {signedIn === false ? (
          <div className="chat-empty">
            <p className="text-sm hi">Please log in to chat with support.</p>
            <a href="/login" className="btn btn-pri mt-4">Log in</a>
          </div>
        ) : (
          <>
            <div className="chat-list" ref={listRef}>
              {messages.length === 0 && (
                <p className="chat-hint mut">Send us a message and the admin will reply here.</p>
              )}
              {messages.map((m) => (
                <div key={m.id} className={`chat-msg ${m.from === 'user' ? 'is-me' : 'is-them'}`}>
                  <div className="chat-bubble">{m.text}</div>
                  <span className="chat-time mut">{m.pending ? 'Sending…' : fmtTime(m.at)}</span>
                </div>
              ))}
            </div>
            {error && <p className="chat-error">{error}</p>}
            <form className="chat-form" onSubmit={send}>
              <textarea
                className="inp chat-input"
                rows={1}
                maxLength={1000}
                placeholder="Type a message…"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) send(e); }}
              />
              <button type="submit" className="btn btn-pri chat-send" disabled={!text.trim() || sending} aria-label="Send">
                <Send size={16} />
              </button>
            </form>
          </>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      aria-label={unread ? `Chat with support, ${unread} new` : 'Chat with support (drag to move)'}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={() => { drag.current = null; }}
      style={{
        position: 'fixed',
        left: pos.x,
        top: pos.y,
        width: SUPPORT_SIZE,
        height: SUPPORT_SIZE,
        zIndex: 95,
        borderRadius: '50%',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#2f6dff',
        color: '#fff',
        boxShadow: '0 6px 20px rgba(47,109,255,.4)',
        cursor: 'grab',
        touchAction: 'none',
        userSelect: 'none',
        WebkitUserSelect: 'none',
      }}
    >
      <MessageCircle size={26} style={{ display: 'block' }} />
      {unread > 0 && <span className="chat-badge">{unread > 9 ? '9+' : unread}</span>}
    </button>
  );
}
