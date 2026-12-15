import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { coinById, parseAmount, newId, depositAddressFor, userDeposits } from '@/lib/crypto-transfers';

export const dynamic = 'force-dynamic';

const bad = (error, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function GET(req) {
  const me = await currentUser(req);
  if (!me?.profile) return bad('Not signed in.', 401);
  const db = await readDb();
  return NextResponse.json({ ok: true, deposits: userDeposits(db, me.profile.id) }, { headers: { 'Cache-Control': 'no-store' } });
}

/** Body: { coin, amount } — records a pending deposit for the admin to confirm. */
export async function POST(req) {
  const me = await currentUser(req);
  if (!me?.profile) return bad('Not signed in.', 401);

  let body;
  try { body = await req.json(); } catch { return bad('Invalid request.'); }
  const coin = coinById(body?.coin);
  if (!coin) return bad('Choose a cryptocurrency.');
  const amount = parseAmount(body?.amount);
  if (amount == null) return bad('Enter a valid amount.');

  const db = await readDb();
  const address = depositAddressFor(db, coin.id);
  if (!address) return bad(`${coin.symbol} deposits are not available yet.`);

  const userId = me.profile.id;
  const open = (db.cryptoDeposits || []).filter((d) => d.userId === userId && d.status === 'pending').length;
  if (open >= 5) return bad('You already have 5 deposits waiting for confirmation.');

  const deposit = {
    id: newId('cdep'), userId, coin: coin.id, amount, address,
    status: 'pending', createdAt: new Date().toISOString(),
  };
  db.cryptoDeposits = [...(db.cryptoDeposits || []), deposit];
  await writeDb(db);
  return NextResponse.json({ ok: true, deposits: userDeposits(db, userId) });
}
