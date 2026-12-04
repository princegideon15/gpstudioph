const { handler, readJson, passwordOk, makeToken, err } = require('./_lib');
module.exports = handler(async (req, res) => {
  if (req.method !== 'POST') throw err(405, 'Method not allowed');
  if (!process.env.ADMIN_PASSWORD) throw err(500, 'ADMIN_PASSWORD is not set in Vercel.');
  const { password } = await readJson(req);
  if (!passwordOk(password)) throw err(401, 'Wrong password.');
  res.status(200).json({ token: makeToken() });
});
