// Open pickup times for the checkout dropdown: /api/slots
const H = require("./_lib/hours");
module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json(await H.getSlots(process.env));
};
