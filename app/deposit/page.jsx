'use client';

import { useCallback, useEffect, useState } from 'react';
import { Wallet, Copy, Check, Info } from 'lucide-react';
import { CRYPTO_COINS } from '@/lib/crypto-addresses';
import { fmtMoney } from '@/lib/wallet';

const COIN = Object.fromEntries(CRYPTO_COINS.map((c) => [c.id, c]));

function StatusPill({ s }) {
  const done = s === 'completed';
  return (
    <span className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-semibold ${done ? 'bg-green-600/15 text-green-600' : 'bg-amber-500/15 text-amber-600'}`}>
      {done ? 'Completed' : 'Pending'}
    </span>
  );
}

// Addresses are set by the admin in the console (Settings tab). A deposit is
// recorded as pending and becomes completed when the admin confirms it.
export default function DepositPage() {
  const [active, setActive] = useState(CRYPTO_COINS[0].id);
  const [copied, setCopied] = useState(false);
  const [addresses, setAddresses] = useState(null);
  const [amount, setAmount] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [history, setHistory] = useState([]);

  const loadHistory = useCallback(() => {
    fetch('/api/crypto/deposits', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setHistory(d.deposits || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch('/api/crypto-addresses', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setAddresses((d && d.addresses) || {}))
      .catch(() => setAddresses({}));
    loadHistory();
    const id = setInterval(loadHistory, 20000);
    return () => clearInterval(id);
  }, [loadHistory]);

  useEffect(() => { setMsg(null); setCopied(false); }, [active]);

  const coin = { ...COIN[active], address: (addresses && addresses[active]) || '' };

  const copy = async () => {
    if (!coin.address) return;
    try {
      await navigator.clipboard.writeText(coin.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch('/api/crypto/deposits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coin: active, amount }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not submit the deposit');
      setHistory(d.deposits || []);
      setAmount('');
      setMsg({ ok: true, text: 'Deposit submitted. It shows as pending until it is confirmed.' });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="flex items-center text-xl font-bold hi">
          <Wallet size={24} className="mr-2 blut" /> Deposit
        </h1>
      </div>

      <div className="panel p-5">
        <h2 className="mb-1 text-lg font-bold hi">Crypto deposit</h2>
        <p className="mb-5 text-sm opacity-70">Choose the cryptocurrency you want to deposit with.</p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" role="tablist" aria-label="Cryptocurrency">
          {CRYPTO_COINS.map((c) => {
            const on = c.id === active;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActive(c.id)}
                className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                  on ? 'border-blue-600 bg-blue-600/10' : 'border-slate-400/40 hover:border-blue-500/70'
                }`}
              >
                <img src={c.icon} alt="" width={32} height={32} className="h-8 w-8 shrink-0" />
                <span className="min-w-0">
                  <span className="block font-semibold hi">{c.symbol}</span>
                  <span className="block truncate text-xs opacity-70">{c.name}</span>
                </span>
              </button>
            );
          })}
        </div>

        <form onSubmit={submit} className="mt-6 rounded-xl border border-slate-400/40 p-4">
          <div className="mb-4 flex items-center gap-3">
            <img src={coin.icon} alt="" width={40} height={40} className="h-10 w-10" />
            <div>
              <div className="font-bold hi">{coin.name} ({coin.symbol})</div>
              <div className="text-xs opacity-70">Network: {coin.network}</div>
            </div>
          </div>

          <label className="mb-1 block text-xs font-semibold opacity-70" htmlFor="dep-amount">Amount (USD)</label>
          <input
            id="dep-amount"
            type="number"
            inputMode="decimal"
            min="1"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="mb-4 w-full rounded-lg border border-slate-400/50 bg-transparent px-3 py-2 text-sm"
          />

          <label className="mb-1 block text-xs font-semibold opacity-70" htmlFor="dep-address">
            {coin.symbol} deposit address
          </label>
          <div className="flex gap-2">
            <input
              id="dep-address"
              readOnly
              value={coin.address}
              placeholder={addresses ? 'Address not set yet' : 'Loading…'}
              className="min-w-0 flex-1 rounded-lg border border-slate-400/50 bg-transparent px-3 py-2 font-mono text-sm"
            />
            <button
              type="button"
              onClick={copy}
              disabled={!coin.address}
              className="flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy'}
            </button>
          </div>

          <p className="mt-4 flex items-start gap-2 text-xs opacity-70">
            <Info size={14} className="mt-0.5 shrink-0" />
            Only send {coin.symbol} on the {coin.network} network to this address. After sending, tap the button below.
          </p>

          {msg && <p className={`mt-3 text-sm ${msg.ok ? 'text-green-600' : 'text-red-600'}`}>{msg.text}</p>}

          <button
            type="submit"
            disabled={busy || !coin.address || !(Number(amount) > 0)}
            className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? 'Submitting…' : 'I have sent the deposit'}
          </button>
        </form>
      </div>

      <div className="panel mt-6 p-5">
        <h2 className="mb-3 text-lg font-bold hi">My deposits</h2>
        {history.length === 0 ? (
          <p className="text-sm opacity-70">No deposits yet.</p>
        ) : (
          <ul>
            {history.map((d) => (
              <li key={d.id} className="flex items-center gap-3 border-b border-slate-400/20 py-3 last:border-0">
                {COIN[d.coin] && <img src={COIN[d.coin].icon} alt="" width={28} height={28} className="h-7 w-7 shrink-0" />}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold hi">{fmtMoney(d.amount)} · {COIN[d.coin]?.symbol || d.coin}</div>
                  <div className="text-xs opacity-60">{new Date(d.createdAt).toLocaleString()}</div>
                </div>
                <StatusPill s={d.status} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
