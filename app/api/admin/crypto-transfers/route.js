import { NextResponse } from 'next/server';
import { readDb, isAuthed } from '@/lib/db';

export const dynamic = 'force-dynamic';

/** Crypto deposits and withdrawals for the console, newest first, with the user's name and email. */
export async function GET(req) {
  if (!(await isAuthed(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = await readDb();
  const users = new Map((db.users || []).map((u) => [u.id, u]));
  const withUser = (r) => {
    const u = users.get(r.userId) || {};
    return { ...r, userName: u.name || 'Unknown user', userEmail: u.email || '' };
  };
  const newest = (a, b) => String(b.createdAt).localeCompare(String(a.createdAt));

  const deposits = (db.cryptoDeposits || []).slice().sort(newest).map(withUser);
  const withdrawals = (db.cryptoWithdrawals || []).slice().sort(newest).map(withUser);
  const pendingDeposits = deposits.filter((d) => d.status === 'pending').length;
  return NextResponse.json({ ok: true, deposits, withdrawals, pendingDeposits });
}
