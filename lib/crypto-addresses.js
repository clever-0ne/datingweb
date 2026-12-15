// Coins offered on the user's crypto deposit page. The admin sets each
// address in the console (Settings tab); they are stored under
// db.settings.cryptoDepositAddresses as { [coinId]: address }.

export const CRYPTO_COINS = [
  { id: 'btc', name: 'Bitcoin', symbol: 'BTC', network: 'Bitcoin', icon: '/assets/coins/btc.png' },
  { id: 'eth', name: 'Ethereum', symbol: 'ETH', network: 'ERC20', icon: '/assets/coins/eth.png' },
  { id: 'usdt', name: 'Tether', symbol: 'USDT', network: 'TRC20', icon: '/assets/coins/usdt.png' },
  { id: 'sol', name: 'Solana', symbol: 'SOL', network: 'Solana', icon: '/assets/coins/sol.png' },
  { id: 'xrp', name: 'XRP', symbol: 'XRP', network: 'XRP Ledger', icon: '/assets/coins/xrp.svg' },
];

const KEY = 'cryptoDepositAddresses';
const MAX_LEN = 200;

/** { btc: '...', eth: '', ... } — always one entry per coin. */
export function readCryptoAddresses(db) {
  const saved = (db.settings && db.settings[KEY]) || {};
  const out = {};
  for (const c of CRYPTO_COINS) out[c.id] = typeof saved[c.id] === 'string' ? saved[c.id] : '';
  return out;
}

/** Clean admin input: known coins only, trimmed, no whitespace/control chars, length-capped. */
export function cleanCryptoAddresses(input) {
  const out = {};
  for (const c of CRYPTO_COINS) {
    const v = input && typeof input[c.id] === 'string' ? input[c.id] : '';
    out[c.id] = v.replace(/[\s\u0000-\u001f\u007f]/g, '').slice(0, MAX_LEN);
  }
  return out;
}

export function setCryptoAddresses(db, addresses) {
  db.settings = db.settings && typeof db.settings === 'object' ? db.settings : {};
  db.settings[KEY] = addresses;
}
