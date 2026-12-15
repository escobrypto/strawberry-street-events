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
const MINUTES = { "In 15 minutes": 15, "In 30 minutes": 30, "In 45 minutes": 45, "In 1 hour": 60 };

function clean(v, max) { return String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max); }
function uuid() {
  if (globalThis.crypto && globalThis.crypto.randomUUID) return globalThis.crypto.randomUUID();
  return Date.now().toString(36) + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}

async function createCheckout(body, env, origin) {
  if (!env.SQUARE_ACCESS_TOKEN || !env.SQUARE_LOCATION_ID) return { status: 500, json: { error: "Payments are not set up yet." } };
  // Testing lock: while ORDER_PASSWORD is set in Vercel, checkout needs the code. Delete it to go live.
  if (env.ORDER_PASSWORD && String((body && body.pw) || "").trim() !== String(env.ORDER_PASSWORD).trim())
    return { status: 401, json: { locked: true, error: (body && body.pw) ? "Wrong code." : "Online ordering is being tested. Enter the staff code, or call (804) 299-6605 to order." } };
  const items = Array.isArray(body && body.items) ? body.items.slice(0, 50) : [];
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
  const time = clean(body.time, 40), notes = clean(body.notes, 300), event = !!body.event;

  const pickup = { recipient: { display_name: name, phone_number: phone }, schedule_type: "ASAP",
    note: [time !== "ASAP" ? "Pickup: " + time : "", notes, event ? "WANTS TO BOOK AN EVENT - FOLLOW UP" : ""].filter(Boolean).join(" | ").slice(0, 500) || undefined };
  if (MINUTES[time]) { pickup.schedule_type = "SCHEDULED"; pickup.pickup_at = new Date(Date.now() + MINUTES[time] * 60000).toISOString(); }

  // Put notes on the ticket itself so they show in Square POS, kitchen tickets and receipts
  const info = [time && time !== "ASAP" ? "PICKUP " + time.toUpperCase() : "", notes ? "NOTE: " + notes : "", event ? "WANTS TO BOOK AN EVENT" : ""].filter(Boolean).join(" | ");
  if (info) line_items[0].note = info.slice(0, 500);
  const order = { location_id: env.SQUARE_LOCATION_ID, ticket_name: ("Web - " + name).slice(0, 30), line_items, fulfillments: [{ type: "PICKUP", state: "PROPOSED", pickup_details: pickup }] };
  const rate = parseFloat(env.TAX_RATE || "0");
  if (rate > 0) order.taxes = [{ uid: "sales-tax", name: "Sales Tax", percentage: String(rate), scope: "ORDER" }];

  const site = (env.SITE_URL || origin || "").replace(/\/$/, "");
  const payload = {
    idempotency_key: uuid(),
    order,
    checkout_options: { redirect_url: site + "/?paid=1#montpelier", ask_for_shipping_address: false },
    pre_populated_data: { buyer_phone_number: phone },
    payment_note: ("Pickup order for " + name + (event ? " (event lead)" : "") + (info ? " | " + info : "")).slice(0, 500)
  };

  const host = env.SQUARE_ENV === "sandbox" ? "https://connect.squareupsandbox.com" : "https://connect.squareup.com";
  let r, data;
  try {
    r = await fetch(host + "/v2/online-checkout/payment-links", {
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
