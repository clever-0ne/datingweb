import { NextResponse } from 'next/server';
import { readDb, writeDb, isAuthed } from '@/lib/db';
import { readCryptoAddresses, cleanCryptoAddresses, setCryptoAddresses } from '@/lib/crypto-addresses';

export const dynamic = 'force-dynamic';

const unauthorized = () => NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

export async function GET(req) {
  if (!(await isAuthed(req))) return unauthorized();
  const db = await readDb();
  return NextResponse.json({ ok: true, addresses: readCryptoAddresses(db) });
}

/** Body: { addresses: { btc, eth, usdt, sol, xrp } } — replaces all five. */
export async function PUT(req) {
  if (!(await isAuthed(req))) return unauthorized();
  let body;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Invalid body' }, { status: 400 }); }

  const addresses = cleanCryptoAddresses(body && body.addresses);
  const db = await readDb();
  setCryptoAddresses(db, addresses);
  await writeDb(db);
  return NextResponse.json({ ok: true, addresses });
}
