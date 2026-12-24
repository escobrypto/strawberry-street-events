// ===== Strawberry Street: online order checkout (Square) =====
// Prices come from the saved menu (edited at /admin.html), never from the browser.
const H = require("./_lib/hours");
const M = require("./_lib/menu");

function clean(v, max) { return String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max); }
function uuid() {
  if (globalThis.crypto && globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}
const cents = d => Math.round(d * 100);
const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3);
const niceDate = d => { const [y, m, dd] = d.split("-").map(Number); return new Date(Date.UTC(y, m - 1, dd, 12)).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short", month: "short", day: "numeric" }); };
const t12 = t => { const [h, m] = t.split(":").map(Number); return ((h % 12) || 12) + (m ? ":" + String(m).padStart(2, "0") : "") + (h < 12 ? " AM" : " PM"); };

async function createCheckout(body, env, origin) {
  body = body || {};
  if (!env.SQUARE_ACCESS_TOKEN || !env.SQUARE_LOCATION_ID) return { status: 500, json: { error: "Payments are not set up yet." } };
  // Testing lock: while ORDER_PASSWORD is set in Vercel, checkout needs the code. Delete it to go live.
  if (env.ORDER_PASSWORD && String(body.pw || "").trim() !== String(env.ORDER_PASSWORD).trim())
    return { status: 401, json: { locked: true, error: body.pw ? "Wrong code." : "Online ordering is being tested. Enter the staff code, or call (804) 299-6605 to order." } };

  const menu = await M.getMenu(env), idx = M.itemIndex(menu), st = menu.settings;
  // Ordering switch: admin page "Online ordering is on" checkbox, or ORDERING_OFF=1 in Vercel
  if (st.orderingOff || String(env.ORDERING_OFF || "") === "1") return { status: 423, json: { paused: true, error: st.pauseMsg } };
  const items = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
  const line_items = [], lunchOnly = [], dated = [];
  const parentQty = {}, friesQty = {};
  for (const it of items) {
    const qty = Math.floor(Number(it.q));
    if (!(qty >= 1 && qty <= 50)) return { status: 400, json: { error: "Check the quantities in your order." } };
    if (it.id === "_fries") { const pid = clean(it.of, 80); friesQty[pid] = (friesQty[pid] || 0) + qty; continue; }
    const m = idx[clean(it.id, 80)];
    if (!m) return { status: 400, json: { error: "Something in your order changed on the menu. Remove it and add it again.", refresh: true } };
    if (m.soldOut) return { status: 400, json: { error: m.name + " is sold out right now. Remove it to continue.", refresh: true } };
    const li = { name: m.name, quantity: String(qty), base_price_money: { amount: cents(m.price), currency: "USD" } };
    if (m.flavors) {
      const f = clean(it.o, 40);
      if (!m.flavors.includes(f)) return { status: 400, json: { error: "Pick a flavor for your " + m.name + "." } };
      li.variation_name = f;
    }
    if (m.lunchOnly) lunchOnly.push(m.name);
    if (m.onlyDate || m.onlyFrom) dated.push(m);
    parentQty[m.id] = (parentQty[m.id] || 0) + qty;
    line_items.push(li);
  }
  for (const pid in friesQty) {
    const p = idx[pid];
    if (!p || !p.fries || !(parentQty[pid] >= friesQty[pid])) return { status: 400, json: { error: "Fries can only be added to a sandwich or wrap in your order." } };
    line_items.push({ name: "Add fries (" + p.name + ")", quantity: String(friesQty[pid]), base_price_money: { amount: cents(st.friesPrice), currency: "USD" } });
  }
  if (!line_items.length) return { status: 400, json: { error: "Your order is empty." } };

  const name = clean(body.name, 60), digits = clean(body.phone, 20).replace(/\D/g, "").slice(-10);
  if (!name || digits.length !== 10) return { status: 400, json: { error: "Add your name and a 10-digit phone number." } };
  const phone = "+1" + digits;
  const notes = clean(body.notes, 300), event = !!body.event;

  // Pickup time: ASAP while open, or an open time that isn't full
  const slot = clean(body.slot, 40), now = Date.now();
  let pickupAt, when;
  if (slot === "asap") {
    const at = H.asapTime(env, now);
    if (!at) return { status: 409, json: { error: "We can't take ASAP orders right now. Pick a pickup time.", reslot: true } };
    pickupAt = new Date(at).toISOString(); when = "ASAP (~" + H.slotLabel(pickupAt).time + ")";
  } else {
    if (!H.allSlots(env, now).includes(slot)) return { status: 409, json: { error: "That pickup time isn't available anymore. Pick another one.", reslot: true } };
    pickupAt = slot; const lab = H.slotLabel(slot); when = lab.day + " " + lab.time;
  }
  if (lunchOnly.length && !H.isLunch(pickupAt, st))
    return { status: 409, json: { error: lunchOnly.join(", ") + (lunchOnly.length > 1 ? " are" : " is") + " lunch only. Pick a pickup time between " + t12(st.lunchStart) + " and " + t12(st.lunchEnd) + ", or remove it." } };
  for (const m of dated) {
    const d = H.dayKey(pickupAt), t = H.minuteOf(pickupAt);
    const okDate = !m.onlyDate || m.onlyDate === d;
    const okTime = !m.onlyFrom || (t >= toMin(m.onlyFrom) && t <= toMin(m.onlyTo));
    if (!okDate || !okTime) return { status: 409, json: { error: m.name + " is only available for pickup " + (m.onlyDate ? niceDate(m.onlyDate) + " " : "") + (m.onlyFrom ? t12(m.onlyFrom) + "–" + t12(m.onlyTo) : "") + ". Pick that pickup time, or remove it." } };
  }
  const counts = await H.slotCounts(env, now);
  if ((counts[H.bucket(new Date(pickupAt).getTime())] || 0) >= st.perSlot) return { status: 409, json: { error: "That pickup time just filled up. Pick another one.", reslot: true } };

  const info = ["PICKUP " + when, notes ? "NOTE: " + notes : "", event ? "WANTS TO BOOK AN EVENT" : ""].filter(Boolean).join(" | ");
  line_items[0].note = info.slice(0, 500);
  const pickup = {
    recipient: { display_name: name, phone_number: phone },
    schedule_type: "SCHEDULED", pickup_at: pickupAt,
    note: [notes, event ? "WANTS TO BOOK AN EVENT - FOLLOW UP" : ""].filter(Boolean).join(" | ").slice(0, 500) || undefined
  };
  const order = { location_id: env.SQUARE_LOCATION_ID, ticket_name: ("Web - " + name).slice(0, 30), line_items, fulfillments: [{ type: "PICKUP", state: "PROPOSED", pickup_details: pickup }] };
  const rate = parseFloat(env.TAX_RATE || "0");
  if (rate > 0) order.taxes = [{ uid: "sales-tax", name: "Sales Tax", percentage: String(rate), scope: "ORDER" }];
  if (st.feeRate > 0) order.service_charges = [{ name: "Online ordering fee", percentage: String(st.feeRate), calculation_phase: "SUBTOTAL_PHASE", taxable: false }];

  const site = (env.SITE_URL || origin || "").replace(/\/$/, "");
  const payload = {
    idempotency_key: uuid(),
    order,
    checkout_options: { redirect_url: site + "/?paid=1#montpelier", ask_for_shipping_address: false, allow_tipping: st.tips !== false },
    pre_populated_data: { buyer_phone_number: phone },
    payment_note: ("Pickup order for " + name + (event ? " (event lead)" : "") + " | " + info).slice(0, 500)
  };
  let r, data;
  try {
    r = await fetch(H.squareHost(env) + "/v2/online-checkout/payment-links", {
      method: "POST",
      headers: { "Authorization": "Bearer " + env.SQUARE_ACCESS_TOKEN, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    data = await r.json();
  } catch (e) { return { status: 502, json: { error: "Couldn't reach the payment system." } }; }
  if (!r.ok || !data.payment_link) {
    console.error("Square error", JSON.stringify(data && data.errors));
    return { status: 502, json: { error: "Payment system error. Please call (804) 299-6605." } };
  }
  return { status: 200, json: { url: data.payment_link.url } };
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).json({ error: "POST only" }); return; }
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const proto = req.headers["x-forwarded-proto"] || "https";
  const out = await createCheckout(body || {}, process.env, proto + "://" + req.headers.host);
  res.status(out.status).json(out.json);
};
