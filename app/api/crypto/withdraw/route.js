import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { codeMatches } from '@/lib/login-2fa';
import {
  findUser, codeMap, newId, round2, userWithdrawals, CODE_MAX_ATTEMPTS,
} from '@/lib/crypto-transfers';

export const dynamic = 'force-dynamic';

const bad = (error, status = 400) => NextResponse.json({ ok: false, error }, { status });

export async function GET(req) {
  const me = await currentUser(req);
  if (!me?.profile) return bad('Not signed in.', 401);
  const db = await readDb();
  return NextResponse.json({ ok: true, withdrawals: userWithdrawals(db, me.profile.id) }, { headers: { 'Cache-Control': 'no-store' } });
}

/**
 * Body: { code } — the emailed code. The coin, amount and address come from
 * the request the code was issued for, never from this body, so a code cannot
 * be reused for a bigger amount or a different wallet. On success the balance
 * is debited at once and the code is spent.
 */
export async function POST(req) {
  const me = await currentUser(req);
  if (!me?.profile) return bad('Not signed in.', 401);

  let body;
  try { body = await req.json(); } catch { return bad('Invalid request.'); }
  const code = String(body?.code || '').replace(/\D/g, '');
  if (code.length !== 6) return bad('Enter the 6-digit code from your email.');

  const db = await readDb();
  const userId = me.profile.id;
  const codes = codeMap(db);
  const pending = codes[userId];
  if (!pending) {
    await writeDb(db);
    return bad('Your code has expired. Request a new one.');
  }

  if (!codeMatches(code, pending.codeHash)) {
    pending.attempts = (pending.attempts || 0) + 1;
    const left = CODE_MAX_ATTEMPTS - pending.attempts;
    if (left <= 0) delete codes[userId];
    await writeDb(db);
    return bad(left > 0 ? `Wrong code. ${left} attempt${left === 1 ? '' : 's'} left.` : 'Too many wrong codes. Request a new one.');
  }

  const user = findUser(db, userId);
  const balance = Number(user?.balance) || 0;
  delete codes[userId]; // spent, whatever happens next
  if (!user || pending.amount > balance) {
    await writeDb(db);
    return bad('Insufficient balance.');
  }

  user.balance = round2(balance - pending.amount);
  const withdrawal = {
    id: newId('cwd'), userId, coin: pending.coin, amount: pending.amount, address: pending.address,
    status: 'completed', createdAt: new Date().toISOString(),
  };
  db.cryptoWithdrawals = [...(db.cryptoWithdrawals || []), withdrawal];
  await writeDb(db);

  return NextResponse.json({ ok: true, balance: user.balance, withdrawals: userWithdrawals(db, userId) });
}
