const crypto = require('crypto');
const { neon } = require('@neondatabase/serverless');

const err = (status, message) => Object.assign(new Error(message), { status });

let sql, ready;
async function db() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw err(500, 'Database is not connected. Add DATABASE_URL in Vercel.');
  if (!sql) sql = neon(url);
  if (!ready) {
    ready = (async () => {
      await sql`CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY, title TEXT NOT NULL, category TEXT NOT NULL,
        event_date DATE, cover_photo_id INT, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
      await sql`CREATE TABLE IF NOT EXISTS photos (
        id SERIAL PRIMARY KEY, event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        url TEXT NOT NULL, w INT, h INT, created_at TIMESTAMPTZ NOT NULL DEFAULT now())`;
      await sql`CREATE INDEX IF NOT EXISTS photos_event_idx ON photos(event_id)`;
    })().catch((e) => { ready = null; throw e; });
  }
  await ready;
  return sql;
}

/* ---- admin auth: password -> signed 7-day token ---- */
const secret = () => process.env.ADMIN_SECRET || process.env.ADMIN_PASSWORD || '';
const sign = (exp) => crypto.createHmac('sha256', secret()).update(String(exp)).digest('hex');
const sha = (s) => crypto.createHash('sha256').update(String(s)).digest();
const passwordOk = (p) => !!process.env.ADMIN_PASSWORD && crypto.timingSafeEqual(sha(p || ''), sha(process.env.ADMIN_PASSWORD));
const makeToken = () => { const exp = Date.now() + 7 * 864e5; return exp + '.' + sign(exp); };
function isAdmin(req) {
  const [exp, sig] = (req.headers.authorization || '').replace(/^Bearer\s+/i, '').split('.');
  if (!exp || !sig || !secret() || +exp < Date.now()) return false;
  const good = sign(exp);
  return sig.length === good.length && crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good));
}
const requireAdmin = (req) => { if (!isAdmin(req)) throw err(401, 'Please sign in again.'); };

async function readBuf(req) {
  if (Buffer.isBuffer(req.body)) return req.body;
  const chunks = [];
  for await (const c of req) chunks.push(c);
  return Buffer.concat(chunks);
}
async function readJson(req) {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return req.body;
  try { return JSON.parse((await readBuf(req)).toString() || '{}'); } catch { throw err(400, 'Invalid JSON'); }
}
const handler = (fn) => async (req, res) => {
  try { await fn(req, res); }
  catch (e) { const s = e.status || 500; if (s === 500) console.error(e); res.status(s).json({ error: e.message || 'Server error' }); }
};
module.exports = { err, db, handler, readBuf, readJson, requireAdmin, isAdmin, passwordOk, makeToken };
