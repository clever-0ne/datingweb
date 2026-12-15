'use client';

import { useEffect, useState } from 'react';
import { ArrowUpFromLine, Check, Info } from 'lucide-react';
import { CRYPTO_COINS } from '@/lib/crypto-addresses';

// The user enters their own withdrawal wallet address for each coin.
// Saved per account through /api/withdrawal-wallets.
export default function WithdrawPage() {
  const [active, setActive] = useState(CRYPTO_COINS[0].id);
  const [wallets, setWallets] = useState(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  const coin = CRYPTO_COINS.find((c) => c.id === active);

  useEffect(() => {
    fetch('/api/withdrawal-wallets', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setWallets((d && d.wallets) || {}))
      .catch(() => setWallets({}));
  }, []);

  // Show the saved address for whichever coin is selected.
  useEffect(() => {
    setDraft((wallets && wallets[active]) || '');
  }, [active, wallets]);

  // A message belongs to the coin it was about; clear it when switching coins.
  useEffect(() => { setMsg(null); }, [active]);

  const saved = (wallets && wallets[active]) || '';
  const changed = draft.trim() !== saved;

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/withdrawal-wallets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coin: active, address: draft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save the address');
      setWallets(data.wallets);
      setMsg({ ok: true, text: data.wallets[active] ? `${coin.symbol} withdrawal address saved.` : `${coin.symbol} withdrawal address removed.` });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="flex items-center text-xl font-bold hi">
          <ArrowUpFromLine size={24} className="mr-2 blut" /> Withdraw
        </h1>
      </div>

      <div className="panel p-5">
        <h2 className="mb-1 text-lg font-bold hi">Crypto withdrawal</h2>
        <p className="mb-5 text-sm opacity-70">Choose a cryptocurrency and enter the wallet address you want to receive it in.</p>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" role="tablist" aria-label="Cryptocurrency">
          {CRYPTO_COINS.map((c) => {
            const on = c.id === active;
            const has = wallets && wallets[c.id];
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => setActive(c.id)}
                className={`relative flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                  on ? 'border-blue-600 bg-blue-600/10' : 'border-slate-400/40 hover:border-blue-500/70'
                }`}
              >
                <img src={c.icon} alt="" width={32} height={32} className="h-8 w-8 shrink-0" />
                <span className="min-w-0">
                  <span className="block font-semibold hi">{c.symbol}</span>
                  <span className="block truncate text-xs opacity-70">{c.name}</span>
                </span>
                {has && (
                  <span className="absolute right-2 top-2 grid h-4 w-4 place-items-center rounded-full bg-green-600 text-white" title="Address saved">
                    <Check size={11} strokeWidth={3} />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <form onSubmit={save} className="mt-6 rounded-xl border border-slate-400/40 p-4">
          <div className="mb-4 flex items-center gap-3">
            <img src={coin.icon} alt="" width={40} height={40} className="h-10 w-10" />
            <div>
              <div className="font-bold hi">{coin.name} ({coin.symbol})</div>
              <div className="text-xs opacity-70">Network: {coin.network}</div>
            </div>
          </div>

          <label className="mb-1 block text-xs font-semibold opacity-70" htmlFor="wd-address">
            Your {coin.symbol} withdrawal address
          </label>
          <div className="flex gap-2">
            <input
              id="wd-address"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={wallets ? `Enter your ${coin.symbol} wallet address` : 'Loading…'}
              disabled={!wallets}
              spellCheck={false}
              autoComplete="off"
              className="min-w-0 flex-1 rounded-lg border border-slate-400/50 bg-transparent px-3 py-2 font-mono text-sm"
            />
            <button
              type="submit"
              disabled={!wallets || saving || !changed}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>

          {msg && <p className={`mt-3 text-sm ${msg.ok ? 'text-green-600' : 'text-red-600'}`}>{msg.text}</p>}

          <p className="mt-4 flex items-start gap-2 text-xs opacity-70">
            <Info size={14} className="mt-0.5 shrink-0" />
            Make sure this is a {coin.symbol} address on the {coin.network} network. Funds sent to a wrong address cannot be recovered.
          </p>
        </form>
      </div>
    </>
  );
}
