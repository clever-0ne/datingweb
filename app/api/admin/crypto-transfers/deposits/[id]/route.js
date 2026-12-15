import { NextResponse } from 'next/server';
import { readDb, writeDb, isAuthed } from '@/lib/db';
import { findUser, round2 } from '@/lib/crypto-transfers';

export const dynamic = 'force-dynamic';

/** Admin confirms a pending crypto deposit: it becomes completed and the user's balance is credited once. */
export async function POST(req, { params }) {
  if (!(await isAuthed(req))) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const db = await readDb();
  const deposit = (db.cryptoDeposits || []).find((d) => d.id === params.id);
  if (!deposit) return NextResponse.json({ error: 'Deposit not found' }, { status: 404 });
  if (deposit.status !== 'pending') return NextResponse.json({ error: 'This deposit is already completed' }, { status: 409 });

  const user = findUser(db, deposit.userId);
  if (!user) return NextResponse.json({ error: 'The user for this deposit no longer exists' }, { status: 404 });

  user.balance = round2((Number(user.balance) || 0) + Number(deposit.amount));
  deposit.status = 'completed';
  deposit.completedAt = new Date().toISOString();
  await writeDb(db);
  return NextResponse.json({ ok: true, deposit });
}
