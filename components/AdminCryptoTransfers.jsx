'use client';

import { useCallback, useEffect, useState } from 'react';
import { CRYPTO_COINS } from '@/lib/crypto-addresses';

const COIN = Object.fromEntries(CRYPTO_COINS.map((c) => [c.id, c]));
const money = (n) => `$${Number(n || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const when = (iso) => (iso ? new Date(iso).toLocaleString() : '');

/** Pending-deposit count for the console tab badge. */
export function useCryptoPending() {
  const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const res = await fetch('/api/admin/crypto-transfers', { cache: 'no-store' });
        if (!res.ok) return;
        const d = await res.json();
        if (alive) setN(d.pendingDeposits || 0);
      } catch {}
    };
    load();
    const id = setInterval(load, 20000);
    return () => { alive = false; clearInterval(id); };
  }, []);
  return n;
}

function Status({ s }) {
  const done = s === 'completed';
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${
      done ? 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400' : 'bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
    }`}>
      {done ? 'Completed' : 'Pending'}
    </span>
  );
}

function Row({ r, action }) {
  const c = COIN[r.coin];
  return (
    <li className="flex flex-col gap-3 border-b border-slate-200 py-3 last:border-0 sm:flex-row sm:items-center dark:border-white/10">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {c && <img src={c.icon} alt="" width={28} height={28} className="h-7 w-7 shrink-0" />}
        <div className="min-w-0">
          <div className="text-sm font-semibold text-slate-900 dark:text-white">
            {money(r.amount)} <span className="font-normal text-slate-500">· {c ? c.symbol : r.coin}</span>
          </div>
          <div className="truncate text-xs text-slate-500 dark:text-slate-400">{r.userName} · {r.userEmail}</div>
          <div className="truncate font-mono text-[11px] text-slate-400" title={r.address}>{r.address}</div>
          <div className="text-[11px] text-slate-400">{when(r.createdAt)}</div>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <Status s={r.status} />
        {action}
      </div>
    </li>
  );
}

export default function AdminCryptoTransfers() {
  const [data, setData] = useState(null);
  const [busy, setBusy] = useState(null);
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/crypto-transfers', { cache: 'no-store' });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not load');
      setData(d);
    } catch (e) {
      setErr(e.message);
    }
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
  }, [load]);

  const confirm = async (d) => {
    if (!window.confirm(`Confirm ${money(d.amount)} ${COIN[d.coin]?.symbol || ''} deposit from ${d.userName}? Their balance will be credited.`)) return;
    setBusy(d.id);
    setErr('');
    try {
      const res = await fetch(`/api/admin/crypto-transfers/deposits/${encodeURIComponent(d.id)}`, { method: 'POST' });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error || 'Could not confirm');
      await load();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(null);
    }
  };

  if (!data) return <div className="glass-card p-6 text-sm text-slate-500">{err || 'Loading…'}</div>;

  return (
    <section className="space-y-6">
      {err && <p className="text-sm text-red-600">{err}</p>}

      <div className="glass-card p-4 sm:p-6">
        <h3 className="mb-1 text-base font-medium text-black dark:text-white">Crypto deposits</h3>
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Confirm a deposit once the coins have arrived. Confirming marks it completed and credits the user&apos;s balance.
        </p>
        {data.deposits.length === 0 ? (
          <p className="text-sm text-slate-500">No deposits yet.</p>
        ) : (
          <ul>
            {data.deposits.map((d) => (
              <Row
                key={d.id}
                r={d}
                action={d.status === 'pending' && (
                  <button
                    type="button"
                    onClick={() => confirm(d)}
                    disabled={busy === d.id}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    {busy === d.id ? 'Confirming…' : 'Confirm received'}
                  </button>
                )}
              />
            ))}
          </ul>
        )}
      </div>

      <div className="glass-card p-4 sm:p-6">
        <h3 className="mb-1 text-base font-medium text-black dark:text-white">Crypto withdrawals</h3>
        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Already debited from the user&apos;s balance. Send the coins to the address shown.
        </p>
        {data.withdrawals.length === 0 ? (
          <p className="text-sm text-slate-500">No withdrawals yet.</p>
        ) : (
          <ul>{data.withdrawals.map((w) => <Row key={w.id} r={w} />)}</ul>
        )}
      </div>
    </section>
  );
}
