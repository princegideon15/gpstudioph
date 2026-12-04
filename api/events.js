const { del } = require('@vercel/blob');
const { db, handler, readJson, requireAdmin, isAdmin, err } = require('./_lib');

const clean = (v, n) => String(v || '').trim().slice(0, n);
const dateOrNull = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : null);

module.exports = handler(async (req, res) => {
  const sql = await db();
  const id = req.query.id ? parseInt(req.query.id, 10) : null;

  if (req.method === 'GET') {
    if (id) {
      const [event] = await sql`SELECT id, title, category, to_char(event_date,'YYYY-MM-DD') AS event_date, cover_photo_id FROM events WHERE id=${id}`;
      if (!event) throw err(404, 'Event not found');
      const photos = await sql`SELECT id, url, w, h FROM photos WHERE event_id=${id} ORDER BY id`;
      res.setHeader('Cache-Control', 'public, s-maxage=10, stale-while-revalidate=60');
      return res.status(200).json({ event, photos });
    }
    const all = req.query.all && isAdmin(req);
    const events = await sql`
      SELECT e.id, e.title, e.category, to_char(e.event_date,'YYYY-MM-DD') AS event_date,
        (SELECT count(*)::int FROM photos p WHERE p.event_id=e.id) AS count,
        COALESCE((SELECT url FROM photos WHERE id=e.cover_photo_id AND event_id=e.id),
                 (SELECT url FROM photos WHERE event_id=e.id ORDER BY id LIMIT 1)) AS cover
      FROM events e ORDER BY COALESCE(e.event_date, e.created_at::date) DESC, e.id DESC`;
    res.setHeader('Cache-Control', all ? 'no-store' : 'public, s-maxage=10, stale-while-revalidate=60');
    return res.status(200).json({ events: all ? events : events.filter((e) => e.count > 0) });
  }

  requireAdmin(req);

  if (req.method === 'POST') {
    const b = await readJson(req);
    const title = clean(b.title, 120), category = clean(b.category, 40);
    if (!title || !category) throw err(400, 'Title and category are required.');
    const [event] = await sql`INSERT INTO events (title, category, event_date) VALUES (${title}, ${category}, ${dateOrNull(b.event_date)})
      RETURNING id, title, category, to_char(event_date,'YYYY-MM-DD') AS event_date, cover_photo_id`;
    return res.status(201).json({ event });
  }

  if (!id) throw err(400, 'Missing id');

  if (req.method === 'PATCH') {
    const b = await readJson(req);
    const [cur] = await sql`SELECT * FROM events WHERE id=${id}`;
    if (!cur) throw err(404, 'Event not found');
    const title = 'title' in b ? clean(b.title, 120) : cur.title;
    const category = 'category' in b ? clean(b.category, 40) : cur.category;
    if (!title || !category) throw err(400, 'Title and category are required.');
    const date = 'event_date' in b ? dateOrNull(b.event_date) : cur.event_date;
    const cover = 'cover_photo_id' in b ? parseInt(b.cover_photo_id, 10) || null : cur.cover_photo_id;
    await sql`UPDATE events SET title=${title}, category=${category}, event_date=${date}, cover_photo_id=${cover} WHERE id=${id}`;
    return res.status(200).json({ ok: true });
  }

  if (req.method === 'DELETE') {
    const urls = (await sql`SELECT url FROM photos WHERE event_id=${id}`).map((r) => r.url);
    await sql`DELETE FROM events WHERE id=${id}`;
    if (urls.length) { try { await del(urls); } catch (e) { console.error('blob delete', e); } }
    return res.status(200).json({ ok: true });
  }
  throw err(405, 'Method not allowed');
});
