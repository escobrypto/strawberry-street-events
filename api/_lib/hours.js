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

// Special days replace the normal hours for that date.
// "pickups" = first and last pickup time (inclusive) for each window. They can be booked up to 30 days ahead.
const SPECIAL_DAYS = {
  "2026-12-30": { label: "", pickups: [["11:00", "13:15"], ["16:00", "18:15"]] },
  "2026-12-31": { label: "New Year's Eve", pickups: [["11:00", "13:15"], ["16:00", "20:00"]] },
  "2027-01-01": { label: "New Year's Day", pickups: [["11:00", "14:15"]] }
};
const SPECIAL_AHEAD = 30;
// Built-in closed days (no pickups). Holiday break: closed Dec 21-29, back Wed Dec 30.
const CLOSED_BUILTIN = ["2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29"];
function closedList(env) { return CLOSED_BUILTIN.concat(String(env.CLOSED_DATES || "").split(",").map(x => x.trim()).filter(Boolean)); }
const mins = t => +t.slice(0, 2) * 60 + +t.slice(3);

// Pickup windows for a date as [[firstMinute, lastMinute], ...]
function pickupWindows(key, dow) {
  if (SPECIAL_DAYS[key]) return SPECIAL_DAYS[key].pickups.map(([a, b]) => [mins(a), mins(b)]);
  return (HOURS[dow] || []).map(([o, c]) => {
    const om = mins(o), cm = mins(c);
    return [om, om + Math.floor((cm - STOP_BEFORE_CLOSE - 1 - om) / SLOT_MIN) * SLOT_MIN];
  });
}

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
  const closed = closedList(env);
  const out = [], seen = new Set();
  for (let i = 0; i <= SPECIAL_AHEAD; i++) {
    const p = nyParts(new Date(now + i * 86400000));
    const key = p.year + "-" + p.month + "-" + p.day;
    if (seen.has(key)) continue; seen.add(key);
    if (closed.includes(key)) continue;
    if (i > DAYS_AHEAD && !SPECIAL_DAYS[key]) continue;
    const dow = new Date(Date.UTC(+p.year, +p.month - 1, +p.day)).getUTCDay();
    for (const [first, last] of pickupWindows(key, dow)) {
      for (let t = first; t <= last; t += SLOT_MIN) {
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
  if (closedList(env).includes(key)) return null;
  if (key !== pa.year + "-" + pa.month + "-" + pa.day) return null;
  const dow = new Date(Date.UTC(+pn.year, +pn.month - 1, +pn.day)).getUTCDay();
  const nm = +pn.hour * 60 + +pn.minute, am = +pa.hour * 60 + +pa.minute;
  for (const [first, last] of pickupWindows(key, dow)) if (nm >= first && am < last + SLOT_MIN) return at;
  return null;
}

function dayKey(iso) { const p = nyParts(new Date(iso)); return p.year + "-" + p.month + "-" + p.day; }
function minuteOf(iso) { const p = nyParts(new Date(iso)); return (+p.hour % 24) * 60 + +p.minute; }

async function getSlots(env, perSlot) {
  perSlot = perSlot || PER_SLOT;
  const now = Date.now();
  const counts = await slotCounts(env, now);
  const slots = allSlots(env, now)
    .map(t => { const k = dayKey(t), sp = SPECIAL_DAYS[k]; return Object.assign({ t, date: k, left: perSlot - (counts[t] || 0), special: sp && sp.label ? sp.label : undefined }, slotLabel(t)); })
    .filter(s => s.left > 0);
  const at = asapTime(env, now);
  const asap = at && (counts[bucket(at)] || 0) < perSlot ? { t: "asap", at: new Date(at).toISOString(), date: dayKey(new Date(at).toISOString()), time: "ASAP (ready ~" + slotLabel(new Date(at).toISOString()).time + ")" } : null;
  return { asap, slots };
}

// Is a pickup time (ISO) inside lunch hours?
function isLunch(iso, settings) {
  const p = nyParts(new Date(iso)), m = +p.hour * 60 + +p.minute;
  const a = settings.lunchStart.split(":"), b = settings.lunchEnd.split(":");
  return m >= +a[0] * 60 + +a[1] && m < +b[0] * 60 + +b[1];
}
module.exports = { HOURS, SPECIAL_DAYS, PER_SLOT, dayKey, minuteOf, allSlots, slotCounts, slotLabel, asapTime, bucket, getSlots, squareHost, isLunch, nyParts };
