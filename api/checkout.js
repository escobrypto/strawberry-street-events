// ===== Hours & pickup times (Eastern time) =====
// Edit HOURS to change the schedule. 0=Sun 1=Mon 2=Tue 3=Wed 4=Thu 5=Fri 6=Sat.
const HOURS = {
  3: [["11:00", "14:00"], ["16:00", "19:00"]],
  4: [["11:00", "14:00"], ["16:00", "19:00"]],
  5: [["11:00", "14:00"], ["16:00", "19:00"]],
  6: [["11:00", "14:00"], ["16:00", "19:00"]]
};
const TZ = "America/New_York";
const SLOT_MIN = 15;          // pickup times every 15 minutes
const PER_SLOT = 3;           // max orders per pickup time
const STOP_BEFORE_CLOSE = 30; // no pickups in the last 30 minutes
const LEAD_MIN = 15;          // earliest pickup is 15 minutes from now
const DAYS_AHEAD = 7;         // how far ahead people can schedule
// Closed days: set CLOSED_DATES in Vercel, e.g. 2026-12-24,2026-12-25

function nyParts(d) {
  const o = {};
  for (const p of new Intl.DateTimeFormat("en-US", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d)) o[p.type] = p.value;
  return o;
}
function nyToUtc(y, m, d, h, mi) {
  const guess = Date.UTC(y, m - 1, d, h, mi);
  const p = nyParts(new Date(guess));
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
  return new Date(guess - (asUtc - guess));
}
function slotLabel(iso) {
  const d = new Date(iso);
  return {
    day: new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "short", month: "numeric", day: "numeric" }).format(d),
    time: new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" }).format(d)
  };
}
function allSlots(env, now) {
  const closed = String(env.CLOSED_DATES || "").split(",").map(s => s.trim()).filter(Boolean);
  const out = [], seen = new Set();
  for (let i = 0; i <= DAYS_AHEAD; i++) {
    const p = nyParts(new Date(now + i * 86400000));
    const key = p.year + "-" + p.month + "-" + p.day;
    if (seen.has(key)) continue; seen.add(key);
    if (closed.includes(key)) continue;
    const dow = new Date(Date.UTC(+p.year, +p.month - 1, +p.day)).getUTCDay();
    for (const [o, c] of HOURS[dow] || []) {
      const om = +o.slice(0, 2) * 60 + +o.slice(3), cm = +c.slice(0, 2) * 60 + +c.slice(3);
      for (let t = om; t < cm - STOP_BEFORE_CLOSE; t += SLOT_MIN) {
        const at = nyToUtc(+p.year, +p.month, +p.day, Math.floor(t / 60), t % 60);
        if (at.getTime() < now + LEAD_MIN * 60000) continue;
        out.push(at.toISOString());
      }
    }
  }
  return out;
}
function squareHost(env) { return env.SQUARE_ENV === "sandbox" ? "https://connect.squareupsandbox.com" : "https://connect.squareup.com"; }

// Count paid pickup orders per pickup time, straight from Square
async function slotCounts(env, now) {
  const counts = {};
  if (!env.SQUARE_ACCESS_TOKEN || !env.SQUARE_LOCATION_ID) return counts;
  let cursor, pages = 0;
  try {
    do {
      const r = await fetch(squareHost(env) + "/v2/orders/search", {
        method: "POST",
        headers: { "Authorization": "Bearer " + env.SQUARE_ACCESS_TOKEN, "Content-Type": "application/json" },
        body: JSON.stringify({
          location_ids: [env.SQUARE_LOCATION_ID], limit: 500, cursor,
          query: {
            filter: {
              state_filter: { states: ["OPEN", "COMPLETED"] },
              fulfillment_filter: { fulfillment_types: ["PICKUP"] },
              date_time_filter: { created_at: { start_at: new Date(now - (DAYS_AHEAD + 2) * 86400000).toISOString() } }
            },
            sort: { sort_field: "CREATED_AT", sort_order: "DESC" }
          }
        })
      });
      const j = await r.json();
      if (!r.ok) { console.error("Square search", JSON.stringify(j.errors)); break; }
      for (const o of j.orders || []) for (const f of o.fulfillments || []) {
        const at = f.pickup_details && f.pickup_details.pickup_at;
        if (!at || f.state === "CANCELED") continue;
        const k = bucket(new Date(at).getTime());
        counts[k] = (counts[k] || 0) + 1;
      }
      cursor = j.cursor; pages++;
    } while (cursor && pages < 5);
  } catch (e) { console.error("count failed", e); }
  return counts;
}

function bucket(ms) { return new Date(Math.floor(ms / (SLOT_MIN * 60000)) * SLOT_MIN * 60000).toISOString(); }

// "ASAP": only while the truck is open and the pickup (now + 15 min) lands before the cutoff
function asapTime(env, now) {
  const at = now + LEAD_MIN * 60000;
  // Testing switch: FORCE_OPEN=1 in Vercel makes ASAP available any time. Delete it when done.
  if (String(env.FORCE_OPEN || "") === "1") return at;
  const pn = nyParts(new Date(now)), pa = nyParts(new Date(at));
  const key = pn.year + "-" + pn.month + "-" + pn.day;
  if (String(env.CLOSED_DATES || "").split(",").map(x => x.trim()).includes(key)) return null;
  if (key !== pa.year + "-" + pa.month + "-" + pa.day) return null;
  const dow = new Date(Date.UTC(+pn.year, +pn.month - 1, +pn.day)).getUTCDay();
  const nm = +pn.hour * 60 + +pn.minute, am = +pa.hour * 60 + +pa.minute;
  for (const [o, c] of HOURS[dow] || []) {
    const om = +o.slice(0, 2) * 60 + +o.slice(3), cm = +c.slice(0, 2) * 60 + +c.slice(3);
    if (nm >= om && am < cm - STOP_BEFORE_CLOSE) return at;
  }
  return null;
}

async function getSlots(env) {
  const now = Date.now();
  const counts = await slotCounts(env, now);
  const slots = allSlots(env, now)
    .map(t => Object.assign({ t, left: PER_SLOT - (counts[t] || 0) }, slotLabel(t)))
    .filter(s => s.left > 0);
  const at = asapTime(env, now);
  const asap = at && (counts[bucket(at)] || 0) < PER_SLOT ? { t: "asap", time: "ASAP (ready ~" + slotLabel(new Date(at).toISOString()).time + ")" } : null;
  return { asap, slots };
}
// ===== Strawberry Street: online order checkout (Square) =====
// Prices live HERE, not in the browser, so nobody can change them.
// If you change a price on the menu, change it here too (in cents).
const MENU = {
  "Classic Burger": 799,
  "Classic ¼ lb Cheeseburger": 899,
  "Classic Bacon Cheeseburger": 999,
  "Double Bacon Cheeseburger": 1299,
  "¼ lb Bologna Burger": 799,
  "Jumbo Hot Dog": 599,
  "Chicken Tenders & Fries": 1199,
  "Nashville Hot Tenders & Fries": 1399,
  "Kickin' Bourbon Tenders & Fries": 1399,
  "Buffalo Tenders & Fries": 1399,
  "Mango Habanero Tenders & Fries": 1399,
  "Loaded Steak Fries": 1599,
  "Loaded Chicken Fries": 1599,
  "Buffalo Chicken Fries": 1599,
  "Kickin' Bourbon Fries": 1599,
  "Nashville Hot Chicken Sandwich": 1299,
  "Kickin' Bourbon Chicken Sandwich": 1299,
  "Steak & Cheese Wrap": 1199,
  "Spicy Chicken Tender Wrap": 1199,
  "Bang Bang Shrimp Wrap": 1299,
  "French Fries": 499,
  "Cheese Fries": 799,
  "Add fries (to a sandwich or wrap)": 299,
  "Wild Bill's Olde Fashioned Soda": 399,
  "16 oz Hand-Spun Milkshake": 699,
  "22 oz Ice Cream Float": 899,
  "Canned Soda": 259,
  "Bottled Water": 259
};
const FLAVORS = {
  "16 oz Hand-Spun Milkshake": ["Vanilla", "Strawberry", "Chocolate", "Cookies & Cream"],
  "22 oz Ice Cream Float": ["Pumpkin Spice", "Apple Pie", "Root Beer", "Strawberry Cream", "Orange Cream", "Black Cherry"]
};
function clean(v, max) { return String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max); }
function uuid() {
  if (globalThis.crypto && globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

async function createCheckout(body, env, origin) {
  body = body || {};
  if (!env.SQUARE_ACCESS_TOKEN || !env.SQUARE_LOCATION_ID) return { status: 500, json: { error: "Payments are not set up yet." } };
  // Testing lock: while ORDER_PASSWORD is set in Vercel, checkout needs the code. Delete it to go live.
  if (env.ORDER_PASSWORD && String(body.pw || "").trim() !== String(env.ORDER_PASSWORD).trim())
    return { status: 401, json: { locked: true, error: body.pw ? "Wrong code." : "Online ordering is being tested. Enter the staff code, or call (804) 299-6605 to order." } };

  const items = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  const line_items = [];
  for (const it of items) {
    const name = clean(it.n, 80), price = MENU[name];
    const qty = Math.floor(Number(it.q));
    if (!price || !(qty >= 1 && qty <= 50)) return { status: 400, json: { error: "Something in your order isn't on the menu. Refresh and try again." } };
    const li = { name, quantity: String(qty), base_price_money: { amount: price, currency: "USD" } };
    if (FLAVORS[name]) {
      const f = clean(it.o, 40);
      if (!FLAVORS[name].includes(f)) return { status: 400, json: { error: "Pick a flavor for your " + name + "." } };
      li.variation_name = f;
    }
    line_items.push(li);
  }
  if (!line_items.length) return { status: 400, json: { error: "Your order is empty." } };

  const name = clean(body.name, 60), digits = clean(body.phone, 20).replace(/\D/g, "").slice(-10);
  if (!name || digits.length !== 10) return { status: 400, json: { error: "Add your name and a 10-digit phone number." } };
  const phone = "+1" + digits;
  const notes = clean(body.notes, 300), event = !!body.event;

  // Pickup time must be ASAP while open, or a real open time that isn't full
  const slot = clean(body.slot, 40);
  const now = Date.now();
  let pickupAt, when;
  if (slot === "asap") {
    const at = asapTime(env, now);
    if (!at) return { status: 409, json: { error: "We can't take ASAP orders right now. Pick a pickup time.", reslot: true } };
    pickupAt = new Date(at).toISOString();
    when = "ASAP (~" + slotLabel(pickupAt).time + ")";
  } else {
    if (!allSlots(env, now).includes(slot)) return { status: 409, json: { error: "That pickup time isn't available anymore. Pick another one.", reslot: true } };
    pickupAt = slot;
    const lab = slotLabel(slot); when = lab.day + " " + lab.time;
  }
  const counts = await slotCounts(env, now);
  if ((counts[bucket(new Date(pickupAt).getTime())] || 0) >= PER_SLOT) return { status: 409, json: { error: "That pickup time just filled up. Pick another one.", reslot: true } };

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

  const site = (env.SITE_URL || origin || "").replace(/\/$/, "");
  const payload = {
    idempotency_key: uuid(),
    order,
    checkout_options: { redirect_url: site + "/?paid=1#montpelier", ask_for_shipping_address: false },
    pre_populated_data: { buyer_phone_number: phone },
    payment_note: ("Pickup order for " + name + (event ? " (event lead)" : "") + " | " + info).slice(0, 500)
  };

  let r, data;
  try {
    r = await fetch(squareHost(env) + "/v2/online-checkout/payment-links", {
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

// Vercel serverless function: /api/checkout
module.exports = async function handler(req, res) {
  if (req.method !== "POST") { res.status(405).json({ error: "POST only" }); return; }
  let body = req.body;
  if (typeof body === "string") { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const proto = req.headers["x-forwarded-proto"] || "https";
  const out = await createCheckout(body || {}, process.env, proto + "://" + req.headers.host);
  res.status(out.status).json(out.json);
};
