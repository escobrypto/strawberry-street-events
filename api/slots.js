// Open pickup times for the checkout dropdown: /api/slots
const H = require("./_lib/hours");
const M = require("./_lib/menu");
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const menu = await M.getMenu(process.env);
  res.status(200).json(await H.getSlots(process.env, menu.settings.perSlot));
};
