const { put, del } = require('@vercel/blob');
const { db, handler, readBuf, requireAdmin, err } = require('./_lib');

const TYPES = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const MAX = 4.4 * 1024 * 1024; // Vercel functions accept ~4.5 MB request bodies

module.exports = handler(async (req, res) => {
  requireAdmin(req);
  const sql = await db();

  if (req.method === 'POST') {
    const eventId = parseInt(req.query.event_id, 10);
    const [ev] = eventId ? await sql`SELECT id FROM events WHERE id=${eventId}` : [];
    if (!ev) throw err(404, 'Event not found');
    const body = await readBuf(req);
    if (!body.length) throw err(400, 'Empty upload');
    if (body.length > MAX) throw err(413, 'Image is too large after resizing.');
    // Client sends octet-stream; detect the real type from the file signature.
    const type = body[0] === 0xff && body[1] === 0xd8 ? 'image/jpeg'
      : body[0] === 0x89 && body[1] === 0x50 ? 'image/png'
      : body.slice(8, 12).toString() === 'WEBP' ? 'image/webp' : null;
    if (!type || !TYPES[type]) throw err(415, 'Only JPEG, PNG or WebP images are allowed.');
    const blob = await put(`gp-studio/events/${eventId}/photo.${TYPES[type]}`, body, { access: 'public', addRandomSuffix: true, contentType: type });
    const w = parseInt(req.query.w, 10) || null, h = parseInt(req.query.h, 10) || null;
    const [photo] = await sql`INSERT INTO photos (event_id, url, w, h) VALUES (${eventId}, ${blob.url}, ${w}, ${h}) RETURNING id, url, w, h`;
    return res.status(201).json({ photo });
  }

  if (req.method === 'DELETE') {
    const id = parseInt(req.query.id, 10);
    const [p] = id ? await sql`DELETE FROM photos WHERE id=${id} RETURNING url` : [];
    if (!p) throw err(404, 'Photo not found');
    try { await del(p.url); } catch (e) { console.error('blob delete', e); }
    return res.status(200).json({ ok: true });
  }
  throw err(405, 'Method not allowed');
});
