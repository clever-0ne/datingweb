'use client';

import { useEffect, useState } from 'react';
import { CRYPTO_COINS } from '@/lib/crypto-addresses';

/** Console panel: set the addresses shown on the user's crypto deposit page. */
export default function AdminCryptoAddresses() {
  const [values, setValues] = useState(null);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/admin/crypto-addresses', { cache: 'no-store' });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not load addresses');
        setValues(data.addresses);
      } catch (e) {
        setMsg({ ok: false, text: e.message });
        setValues({});
      }
    })();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/admin/crypto-addresses', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ addresses: values }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not save addresses');
      setValues(data.addresses);
      setMsg({ ok: true, text: 'Addresses saved. Users see them on the deposit page now.' });
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="glass-card mb-6 p-4 sm:p-6">
      <h3 className="mb-1 text-base font-medium text-black dark:text-white">Crypto Deposit Page Addresses</h3>
      <p className="mb-6 text-xs text-slate-500 dark:text-slate-400">
        The wallet address users see for each coin on the Deposit page. Leave a field empty to show it as not set.
      </p>

      {!values ? (
        <p className="text-sm text-slate-500 dark:text-slate-400">Loading…</p>
      ) : (
        <form onSubmit={save} className="space-y-4">
          {CRYPTO_COINS.map((c) => (
            <label key={c.id} className="block">
              <span className="mb-1 flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200">
                <img src={c.icon} alt="" width={20} height={20} className="h-5 w-5" />
                {c.name} ({c.symbol}) <span className="text-xs font-normal text-slate-400">· {c.network}</span>
              </span>
              <input
                type="text"
                value={values[c.id] || ''}
                onChange={(e) => setValues((v) => ({ ...v, [c.id]: e.target.value }))}
                placeholder={`${c.symbol} address`}
                spellCheck={false}
                autoComplete="off"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-white/15 dark:bg-slate-900 dark:text-white"
              />
            </label>
          ))}

          {msg && (
            <p className={`text-sm ${msg.ok ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>{msg.text}</p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? 'Saving…' : 'Save addresses'}
          </button>
        </form>
      )}
    </div>
  );
}
