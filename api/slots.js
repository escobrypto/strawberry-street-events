// Open pickup times for the checkout dropdown: /api/slots
const H = require("./_lib/hours");
const M = require("./_lib/menu");
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const menu = await M.getMenu(process.env);
  if (menu.settings.orderingOff || String(process.env.ORDERING_OFF || "") === "1") { res.status(200).json({ paused: true, msg: menu.settings.pauseMsg, asap: null, slots: [] }); return; }
  res.status(200).json(await H.getSlots(process.env, menu.settings.perSlot));
};
