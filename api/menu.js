// Menu for the site (GET) and saving from the admin page (POST): /api/menu
// The admin password is the ADMIN_PASSWORD setting in Vercel.
const M = require("./_lib/menu");
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") { const m = await M.getMenu(process.env); if (req.query && req.query.admin) { const raw = await M.getMenuRaw(process.env); raw.settings.takenDown = M.ORDERING_TAKEN_DOWN; res.status(200).json({ menu: raw, editable: !!M.store(process.env) }); return; } res.status(200).json({ menu: m, editable: !!M.store(process.env) }); return; }
  if (req.method !== "POST") { res.status(405).json({ error: "GET or POST" }); return; }
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  body = body || {};
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) { res.status(500).json({ error: "Set ADMIN_PASSWORD in Vercel first." }); return; }
  if (String(body.pw || "") !== pass) { await new Promise(r => setTimeout(r, 800)); res.status(401).json({ error: "Wrong password." }); return; }
  if (body.check) { res.status(200).json({ ok: true, editable: !!M.store(process.env) }); return; }
  if (!M.store(process.env)) { res.status(500).json({ error: "Menu storage isn't connected yet. In Vercel, add an Upstash Redis database to this project, then redeploy." }); return; }
  const v = M.validateMenu(body.menu);
  if (!v.ok) { res.status(400).json({ error: v.error }); return; }
  try { await M.saveMenu(process.env, v.menu); } catch (e) { res.status(500).json({ error: "Couldn't save: " + e.message }); return; }
  res.status(200).json({ ok: true, menu: v.menu });
};
