'use client';

import { useCallback, useEffect, useState } from 'react';
import { ArrowUpFromLine, Check, Info } from 'lucide-react';
import { CRYPTO_COINS } from '@/lib/crypto-addresses';
import { useWallet, fmtMoney } from '@/lib/wallet';

const COIN = Object.fromEntries(CRYPTO_COINS.map((c) => [c.id, c]));
const short = (a) => (a && a.length > 18 ? `${a.slice(0, 8)}…${a.slice(-6)}` : a);

// 1. The user saves their own wallet address for the coin.
// 2. Enters an amount and asks for a code, which is emailed to them.
// 3. Enters the code and taps Withdraw: the balance is debited at once.
export default function WithdrawPage() {
  const { balance, refresh } = useWallet();
  const [active, setActive] = useState(CRYPTO_COINS[0].id);
  const [wallets, setWallets] = useState(null);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [addrMsg, setAddrMsg] = useState(null);

  const [amount, setAmount] = useState('');
  const [codeSentTo, setCodeSentTo] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const [history, setHistory] = useState([]);

  const coin = COIN[active];
  const saved = (wallets && wallets[active]) || '';

  const loadHistory = useCallback(() => {
    fetch('/api/crypto/withdraw', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setHistory(d.withdrawals || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch('/api/withdrawal-wallets', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setWallets((d && d.wallets) || {}))
      .catch(() => setWallets({}));
    loadHistory();
  }, [loadHistory]);

  useEffect(() => { setDraft((wallets && wallets[active]) || ''); }, [active, wallets]);

  // Switching coin starts the withdrawal over: a code is tied to one coin and amount.
  useEffect(() => {
    setAddrMsg(null); setMsg(null); setCodeSentTo(''); setCode('');
  }, [active]);

  const saveAddress = async (e) => {
    e.preventDefault();
    setSaving(true);
    setAddrMsg(null);
    try {
      const res = await fetch('/api/withdrawal-wallets', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coin: active, address: draft }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save the address');
      setWallets(data.wallets);
      setCodeSentTo(''); setCode('');
      setAddrMsg({ ok: true, text: data.wallets[active] ? `${coin.symbol} withdrawal address saved.` : `${coin.symbol} withdrawal address removed.` });
    } catch (err) {
      setAddrMsg({ ok: false, text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const sendCode = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch('/api/crypto/withdraw/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coin: active, amount }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Could not send the code');
      setCodeSentTo(d.email);
      setCode('');
      setMsg({ ok: true, text: `We sent a 6-digit code to ${d.email}.` });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const withdraw = async (e) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch('/api/crypto/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Withdrawal failed');
      setHistory(d.withdrawals || []);
      setAmount(''); setCode(''); setCodeSentTo('');
      setMsg({ ok: true, text: `Withdrawal completed. New balance: ${fmtMoney(d.balance)}.` });
      refresh();
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const amountOk = Number(amount) >= 1 && Number(amount) <= (Number(balance) || 0);

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="flex items-center text-xl font-bold hi">
          <ArrowUpFromLine size={24} className="mr-2 blut" /> Withdraw
        </h1>
        <span className="pill pill-gry">Balance: {fmtMoney(balance)}</span>
      </div>

      <div className="panel p-5">
        <h2 className="mb-1 text-lg font-bold hi">Crypto withdrawal</h2>
        <p className="mb-5 text-sm opacity-70">Choose a cryptocurrency, save the wallet address you want to receive it in, then withdraw.</p>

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

        <form onSubmit={saveAddress} className="mt-6 rounded-xl border border-slate-400/40 p-4">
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
              disabled={!wallets || saving || draft.trim() === saved}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
            >
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
          {addrMsg && <p className={`mt-3 text-sm ${addrMsg.ok ? 'text-green-600' : 'text-red-600'}`}>{addrMsg.text}</p>}
          <p className="mt-4 flex items-start gap-2 text-xs opacity-70">
            <Info size={14} className="mt-0.5 shrink-0" />
            Make sure this is a {coin.symbol} address on the {coin.network} network. Funds sent to a wrong address cannot be recovered.
          </p>
        </form>

        {saved && (
          <form onSubmit={withdraw} className="mt-4 rounded-xl border border-slate-400/40 p-4">
            <label className="mb-1 block text-xs font-semibold opacity-70" htmlFor="wd-amount">Amount (USD)</label>
            <div className="flex gap-2">
              <input
                id="wd-amount"
                type="number"
                inputMode="decimal"
                min="1"
                step="0.01"
                value={amount}
                onChange={(e) => { setAmount(e.target.value); setCodeSentTo(''); setCode(''); }}
                placeholder="0.00"
                className="min-w-0 flex-1 rounded-lg border border-slate-400/50 bg-transparent px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={sendCode}
                disabled={busy || !amountOk}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {codeSentTo ? 'Resend code' : 'Send code'}
              </button>
            </div>
            {amount && !amountOk && Number(amount) > (Number(balance) || 0) && (
              <p className="mt-2 text-xs text-red-600">Amount is more than your balance.</p>
            )}
            <p className="mt-2 text-xs opacity-60">To: <span className="font-mono">{short(saved)}</span></p>

            {codeSentTo && (
              <>
                <label className="mb-1 mt-4 block text-xs font-semibold opacity-70" htmlFor="wd-code">Email code</label>
                <input
                  id="wd-code"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="6-digit code"
                  className="w-full rounded-lg border border-slate-400/50 bg-transparent px-3 py-2 text-center font-mono text-lg tracking-[0.4em]"
                />
                <button
                  type="submit"
                  disabled={busy || code.length !== 6}
                  className="mt-4 w-full rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {busy ? 'Processing…' : `Withdraw ${amount ? fmtMoney(amount) : ''}`}
                </button>
              </>
            )}

            {msg && <p className={`mt-3 text-sm ${msg.ok ? 'text-green-600' : 'text-red-600'}`}>{msg.text}</p>}
          </form>
        )}
      </div>

      <div className="panel mt-6 p-5">
        <h2 className="mb-3 text-lg font-bold hi">My withdrawals</h2>
        {history.length === 0 ? (
          <p className="text-sm opacity-70">No withdrawals yet.</p>
        ) : (
          <ul>
            {history.map((w) => (
              <li key={w.id} className="flex items-center gap-3 border-b border-slate-400/20 py-3 last:border-0">
                {COIN[w.coin] && <img src={COIN[w.coin].icon} alt="" width={28} height={28} className="h-7 w-7 shrink-0" />}
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold hi">{fmtMoney(w.amount)} · {COIN[w.coin]?.symbol || w.coin}</div>
                  <div className="truncate text-xs opacity-60">{new Date(w.createdAt).toLocaleString()} · {short(w.address)}</div>
                </div>
                <span className="inline-flex rounded-full bg-green-600/15 px-2 py-0.5 text-[11px] font-semibold text-green-600">Completed</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
