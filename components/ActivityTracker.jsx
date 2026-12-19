'use client';

import { useEffect } from 'react';

/**
 * Records what a visitor does and sends it to /api/track so an admin can see it
 * in Manage User. Captures: page views, taps, and typing in normal fields.
 *
 * NEVER captures passwords. Password fields — and anything that looks like a
 * password or card field — are skipped entirely; their values are never read.
 *
 * The admin console itself is never tracked.
 */

const SKIP_PATHS = ['/console', '/admin'];

// True for any field we must not read: passwords and payment card fields.
function isSensitive(el) {
  if (!el) return true;
  const type = (el.type || '').toLowerCase();
  if (type === 'password') return true;
  const hint = `${el.name || ''} ${el.id || ''} ${el.autocomplete || ''} ${el.getAttribute?.('autocomplete') || ''}`.toLowerCase();
  return /pass|pwd|card|cc-|cvv|cvc|security.?code|routing|account.?number/.test(hint);
}

function labelFor(el) {
  if (!el) return '';
  return (
    el.getAttribute?.('aria-label') ||
    el.getAttribute?.('placeholder') ||
    (el.name || '') ||
    (el.id || '') ||
    (el.type ? `${el.tagName.toLowerCase()}[${el.type}]` : el.tagName?.toLowerCase()) ||
    'field'
  );
}

function tapLabel(el) {
  if (!el) return '';
  const clickable = el.closest?.('button, a, [role="button"], [role="link"], input[type="submit"], label') || el;
  const text = (clickable.getAttribute?.('aria-label') || clickable.innerText || clickable.textContent || '').trim();
  if (text) return text.replace(/\s+/g, ' ').slice(0, 60);
  return labelFor(clickable).slice(0, 60);
}

export default function ActivityTracker() {
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const path = window.location.pathname;
    if (SKIP_PATHS.some((p) => path.startsWith(p))) return undefined;

    // Per-browser session id so pre-login events link to the user later.
    let sid = '';
    try {
      sid = localStorage.getItem('act_sid') || '';
      if (!sid) {
        sid = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
        localStorage.setItem('act_sid', sid);
      }
    } catch {
      sid = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }

    const meta = {};
    try { meta.tz = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch { meta.tz = ''; }
    meta.lang = navigator.language || '';

    let queue = [];
    const push = (ev) => {
      queue.push({ ...ev, ts: Date.now(), path: window.location.pathname });
    };

    const flush = (useBeacon) => {
      if (!queue.length) return;
      const batch = queue;
      queue = [];
      const body = JSON.stringify({ sessionId: sid, meta, events: batch });
      try {
        if (useBeacon && navigator.sendBeacon) {
          navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }));
        } else {
          fetch('/api/track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body,
            keepalive: true,
          }).catch(() => {});
        }
      } catch {
        /* swallow — tracking must never break the page */
      }
    };

    // First load.
    push({ kind: 'session', detail: 'started' });
    push({ kind: 'page', path: window.location.pathname });

    // Page views on client-side navigation (patch history + popstate).
    const onNav = () => push({ kind: 'page', path: window.location.pathname });
    const origPush = history.pushState;
    const origReplace = history.replaceState;
    history.pushState = function (...a) { const r = origPush.apply(this, a); onNav(); return r; };
    history.replaceState = function (...a) { const r = origReplace.apply(this, a); onNav(); return r; };
    window.addEventListener('popstate', onNav);

    // Taps.
    const onClick = (e) => {
      const el = e.target;
      if (isSensitive(el)) return; // don't even log taps on password/card fields
      push({ kind: 'tap', value: tapLabel(el) });
    };
    document.addEventListener('click', onClick, true);

    // Typing — final value on change, skipping sensitive fields entirely.
    const onChange = (e) => {
      const el = e.target;
      if (!el || !/^(INPUT|TEXTAREA)$/.test(el.tagName)) return;
      if (isSensitive(el)) return;
      const value = String(el.value || '').slice(0, 200);
      push({ kind: 'type', field: labelFor(el).slice(0, 80), value });
    };
    document.addEventListener('change', onChange, true);

    const interval = setInterval(() => flush(false), 1500);
    const onHide = () => { if (document.visibilityState === 'hidden') flush(true); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', () => flush(true));

    return () => {
      flush(true);
      clearInterval(interval);
      history.pushState = origPush;
      history.replaceState = origReplace;
      window.removeEventListener('popstate', onNav);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('change', onChange, true);
      document.removeEventListener('visibilitychange', onHide);
    };
  }, []);

  return null;
}
