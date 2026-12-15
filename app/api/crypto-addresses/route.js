import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db';
import { readCryptoAddresses } from '@/lib/crypto-addresses';

export const dynamic = 'force-dynamic';

/** Addresses shown on the user's crypto deposit page. */
export async function GET() {
  const db = await readDb();
  return NextResponse.json(
    { ok: true, addresses: readCryptoAddresses(db) },
    { headers: { 'Cache-Control': 'no-store' } },
  );
}
