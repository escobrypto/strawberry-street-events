// ===== Strawberry Street: new-order alert =====
// Square calls this when a payment is made. If it's a website pickup order,
// it sends a loud push notification to every phone subscribed in the ntfy app.

function money(c) { return "$" + (c / 100).toFixed(2); }
function ascii(t) { return String(t || "").replace(/[^\x20-\x7e]/g, "").slice(0, 120); }
const seen = new Set();

async function handleSquareEvent(rawBody, env) {
  let evt; try { evt = JSON.parse(rawBody); } catch (e) { return 400; }
  if (evt.type !== "payment.created") return 200;
  const pay = evt.data && evt.data.object && evt.data.object.payment;
  if (!pay || !["COMPLETED", "APPROVED"].includes(pay.status) || !pay.order_id) return 200;
  if (seen.has(pay.id)) return 200; seen.add(pay.id);

  const host = env.SQUARE_ENV === "sandbox" ? "https://connect.squareupsandbox.com" : "https://connect.squareup.com";
  let order = null;
  try {
    const r = await fetch(host + "/v2/orders/" + encodeURIComponent(pay.order_id), { headers: { "Authorization": "Bearer " + env.SQUARE_ACCESS_TOKEN } });
    order = (await r.json()).order || null;
  } catch (e) {}
  const pickup = order && (order.fulfillments || []).find(f => f.type === "PICKUP");
  const fromSite = String(pay.note || "").startsWith("Pickup order for") || !!pickup;
  if (!fromSite) return 200; // in-person sale at the window: no alert

  const pd = (pickup && pickup.pickup_details) || {};
  const who = (pd.recipient && pd.recipient.display_name) || String(pay.note || "").replace("Pickup order for ", "") || "Customer";
  const items = ((order && order.line_items) || []).map(li => li.quantity + "x " + li.name + (li.variation_name ? " (" + li.variation_name + ")" : ""));
  const total = money((pay.total_money || pay.amount_money || { amount: 0 }).amount);
  const lead = /WANTS TO BOOK AN EVENT|event lead/i.test((pd.note || "") + (pay.note || ""));
  const body = [
    "Pickup: " + (pd.schedule_type === "SCHEDULED" && pd.pickup_at ? new Date(pd.pickup_at).toLocaleString("en-US", { weekday: "short", month: "numeric", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/New_York" }) : "ASAP"),
    ...items,
    pd.note ? "Notes: " + pd.note : "",
    lead ? "** WANTS TO BOOK AN EVENT - call them **" : "",
    "Paid " + total
  ].filter(Boolean).join("\n");

  if (env.NTFY_TOPIC) {
    try {
      await fetch("https://ntfy.sh/" + encodeURIComponent(env.NTFY_TOPIC), {
        method: "POST",
        headers: { "Title": ascii("NEW ORDER " + total + " - " + who), "Priority": "urgent", "Tags": lead ? "rotating_light,calendar" : "rotating_light,hamburger" },
        body
      });
    } catch (e) { console.error("ntfy failed", e); }
  }
  return 200;
}

// Vercel serverless function: /api/square-webhook
const crypto = require("crypto");
module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).end(); return; }
  const chunks = []; for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString("utf8");
  const sig = req.headers["x-square-hmacsha256-signature"] || "";
  const expected = crypto.createHmac("sha256", process.env.SQUARE_WEBHOOK_SIGNATURE_KEY || "").update((process.env.SQUARE_WEBHOOK_URL || "") + raw).digest("base64");
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (!process.env.SQUARE_WEBHOOK_SIGNATURE_KEY || a.length !== b.length || !crypto.timingSafeEqual(a, b)) { res.status(403).end(); return; }
  res.status(await handleSquareEvent(raw, process.env)).end();
};
module.exports.config = { api: { bodyParser: false } };
