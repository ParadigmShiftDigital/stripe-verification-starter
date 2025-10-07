
// Simple in-memory store (replace with real DB in production)
const store = new Map();

export function getUser(account_id) {
  return store.get(account_id) || null;
}

export function upsertUser(account_id, data) {
  const cur = store.get(account_id) || {};
  const next = { ...cur, ...data };
  store.set(account_id, next);
  return next;
}

export function isFullyVerified(account_id) {
  const u = getUser(account_id);
  return !!(u && u.id_verified && u.payment_on_file && u.verified);
}
