'use client';

import { useEffect, useState } from 'react';
import { Wallet, Copy, Check, Info } from 'lucide-react';
import { CRYPTO_COINS } from '@/lib/crypto-addresses';

// Addresses are set by the admin in the console (Settings tab). An empty
// address shows as "not set" and cannot be copied.
export default function DepositPage() {
  const [active, setActive] = useState(CRYPTO_COINS[0].id);
  const [copied, setCopied] = useState(false);
  const [addresses, setAddresses] = useState(null);

  useEffect(() => {
    fetch('/api/crypto-addresses', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setAddresses((d && d.addresses) || {}))
      .catch(() => setAddresses({}));
  }, []);

  const COINS = CRYPTO_COINS.map((c) => ({ ...c, address: (addresses && addresses[c.id]) || '' }));
  const coin = COINS.find((c) => c.id === active);

  const copy = async () => {
    if (!coin.address) return;
    try {
      await navigator.clipboard.writeText(coin.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {}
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
          {COINS.map((c) => {
            const on = c.id === active;
            return (
              <button
                key={c.id}
                type="button"
                role="tab"
                aria-selected={on}
                onClick={() => { setActive(c.id); setCopied(false); }}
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

        <div className="mt-6 rounded-xl border border-slate-400/40 p-4">
          <div className="mb-4 flex items-center gap-3">
            <img src={coin.icon} alt="" width={40} height={40} className="h-10 w-10" />
            <div>
              <div className="font-bold hi">{coin.name} ({coin.symbol})</div>
              <div className="text-xs opacity-70">Network: {coin.network}</div>
            </div>
          </div>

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
            Only send {coin.symbol} on the {coin.network} network to this address.
          </p>
        </div>
      </div>
    </>
  );
}
