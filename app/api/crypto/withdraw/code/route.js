import { NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { currentUser } from '@/lib/auth';
import { hashCode } from '@/lib/login-2fa';
import { newCode } from '@/lib/signup';
import { send2FACodeEmail } from '@/lib/email-helpers';
import {
  coinById, parseAmount, findUser, withdrawalAddressFor, codeMap,
  CODE_TTL_MS, CODE_RESEND_MS,
} from '@/lib/crypto-transfers';

export const dynamic = 'force-dynamic';

const bad = (error, status = 400) => NextResponse.json({ ok: false, error }, { status });

/** Body: { coin, amount } — checks the request and emails a 6-digit code bound to it. */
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
  const userId = me.profile.id;
  const user = findUser(db, userId);
  if (!user || !user.email) return bad('Your account has no email address.');

  const address = withdrawalAddressFor(db, userId, coin.id);
  if (!address) return bad(`Save your ${coin.symbol} withdrawal address first.`);
  if (amount > (Number(user.balance) || 0)) return bad('Insufficient balance.');

  const codes = codeMap(db);
  const prev = codes[userId];
  if (prev && Date.now() - prev.sentAt < CODE_RESEND_MS) {
    const wait = Math.ceil((CODE_RESEND_MS - (Date.now() - prev.sentAt)) / 1000);
    return bad(`Please wait ${wait}s before requesting another code.`, 429);
  }

  const code = newCode();
  const sent = await send2FACodeEmail(user.email, code, 'withdrawal');
  if (!sent?.success) return bad('We could not send the code. Please try again.', 502);

  codes[userId] = {
    codeHash: hashCode(code), coin: coin.id, amount, address,
    expiresAt: Date.now() + CODE_TTL_MS, attempts: 0, sentAt: Date.now(),
  };
  await writeDb(db);
  return NextResponse.json({ ok: true, email: user.email });
}
