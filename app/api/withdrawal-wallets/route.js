import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { CRYPTO_COINS, cleanCryptoAddresses } from '@/lib/crypto-addresses';

export const dynamic = 'force-dynamic';

// Each user's own withdrawal wallet addresses, one per coin:
// db.withdrawalWallets = { [userId]: { btc, eth, usdt, sol, xrp, updatedAt } }

function forUser(db, userId) {
  const saved = (db.withdrawalWallets || {})[userId] || {};
  const out = {};
  for (const c of CRYPTO_COINS) out[c.id] = typeof saved[c.id] === 'string' ? saved[c.id] : '';
  return out;
}

export async function GET(req) {
  const me = await currentUser(req);
  if (!me) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const db = await readDb();
  return NextResponse.json({ ok: true, wallets: forUser(db, me.account.userId) }, { headers: { 'Cache-Control': 'no-store' } });
}

/** Body: { coin: 'btc', address: '...' } — saves one coin's address for the signed-in user. */
export async function PUT(req) {
  const me = await currentUser(req);
  if (!me) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid body' }, { status: 400 }); }
  const coin = CRYPTO_COINS.find((c) => c.id === (body && body.coin));
  if (!coin) return NextResponse.json({ error: 'Unknown coin' }, { status: 400 });

  const address = cleanCryptoAddresses({ [coin.id]: body.address })[coin.id];
  if (address && address.length < 20) {
    return NextResponse.json({ error: `That does not look like a valid ${coin.symbol} address.` }, { status: 400 });
  }

  const db = await readDb();
  const userId = me.account.userId;
  db.withdrawalWallets = db.withdrawalWallets && typeof db.withdrawalWallets === 'object' ? db.withdrawalWallets : {};
  db.withdrawalWallets[userId] = { ...forUser(db, userId), [coin.id]: address, updatedAt: new Date().toISOString() };
  await writeDb(db);
  return NextResponse.json({ ok: true, wallets: forUser(db, userId) });
}
