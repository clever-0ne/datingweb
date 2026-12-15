import crypto from 'crypto';
import { CRYPTO_COINS, readCryptoAddresses } from '@/lib/crypto-addresses';

// Crypto deposits and withdrawals made from the /deposit and /withdraw pages.
//
//   db.cryptoDeposits      [{ id, userId, coin, amount, address, status: 'pending'|'completed', createdAt, completedAt }]
//   db.cryptoWithdrawals   [{ id, userId, coin, amount, address, status: 'completed', createdAt }]
//   db.cryptoWithdrawCodes { [userId]: { codeHash, coin, amount, address, expiresAt, attempts, sentAt } }
//
// A deposit stays pending until the admin confirms it; confirming credits the
// user's balance. A withdrawal is debited from the balance the moment the user
// enters the emailed code.

export const CODE_TTL_MS = 10 * 60 * 1000;
export const CODE_MAX_ATTEMPTS = 5;
export const CODE_RESEND_MS = 60 * 1000;
export const MIN_AMOUNT = 1;
export const MAX_AMOUNT = 10_000_000;

export const coinById = (id) => CRYPTO_COINS.find((c) => c.id === id) || null;

/** Money to 2 decimals, or null if not a usable positive amount. */
export function parseAmount(v) {
  const n = Math.round(Number(v) * 100) / 100;
  if (!Number.isFinite(n) || n < MIN_AMOUNT || n > MAX_AMOUNT) return null;
  return n;
}

export const round2 = (n) => Math.round(Number(n) * 100) / 100;

export function newId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${crypto.randomBytes(4).toString('hex')}`;
}

export function findUser(db, userId) {
  return (db.users || []).find((u) => u.id === userId) || null;
}

export function depositAddressFor(db, coinId) {
  return readCryptoAddresses(db)[coinId] || '';
}

export function withdrawalAddressFor(db, userId, coinId) {
  const w = (db.withdrawalWallets || {})[userId] || {};
  return typeof w[coinId] === 'string' ? w[coinId] : '';
}

const view = (r) => ({
  id: r.id, coin: r.coin, amount: r.amount, address: r.address, status: r.status,
  createdAt: r.createdAt, completedAt: r.completedAt || null,
});

export function userDeposits(db, userId) {
  return (db.cryptoDeposits || []).filter((d) => d.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(view);
}

export function userWithdrawals(db, userId) {
  return (db.cryptoWithdrawals || []).filter((w) => w.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).map(view);
}

export function codeMap(db) {
  if (!db.cryptoWithdrawCodes || typeof db.cryptoWithdrawCodes !== 'object' || Array.isArray(db.cryptoWithdrawCodes)) {
    db.cryptoWithdrawCodes = {};
  }
  const now = Date.now();
  for (const [k, v] of Object.entries(db.cryptoWithdrawCodes)) {
    if (!v || v.expiresAt < now) delete db.cryptoWithdrawCodes[k];
  }
  return db.cryptoWithdrawCodes;
}
