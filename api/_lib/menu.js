// ===== Menu data: default + saved copy (edited from /admin.html) =====
const DEFAULT_MENU = {
 "settings": {
  "feeRate": 0,
  "friesPrice": 2.99,
  "lunchStart": "11:00",
  "lunchEnd": "14:00",
  "tips": true,
  "perSlot": 3
 },
 "categories": [
  {
   "id": "nye-2026",
   "name": "New Year's Eve Dinner Specials",
   "note": "Thursday, December 31 only. Ready for pickup 4–8 PM. Pre-order now.",
   "items": [
    {
     "id": "nye-seafood-platter",
     "name": "Deluxe Seafood Platter",
     "price": 25.99,
     "desc": "Cajun-fried flounder, one crab cake, four fried shrimp, four fried oysters, hush puppies, fries and house-made coleslaw.",
     "img": "img/nye/seafood-platter.jpg",
     "onlyDate": "2026-12-31",
     "onlyFrom": "16:00",
     "onlyTo": "20:00"
    },
    {
     "id": "nye-crab-cake-dinner",
     "name": "Crab Cake Dinner",
     "price": 21.99,
     "desc": "Two crab cakes served with hush puppies, fries and house-made coleslaw.",
     "img": "img/nye/crab-cakes.jpg",
     "onlyDate": "2026-12-31",
     "onlyFrom": "16:00",
     "onlyTo": "20:00"
    },
    {
     "id": "nye-shrimp-dinner",
     "name": "Fried Shrimp Dinner",
     "price": 18.99,
     "desc": "Six fried shrimp served with hush puppies, fries and house-made coleslaw.",
     "img": "img/nye/shrimp-dinner.jpg",
     "onlyDate": "2026-12-31",
     "onlyFrom": "16:00",
     "onlyTo": "20:00"
    },
    {
     "id": "nye-oyster-dinner",
     "name": "Fried Oyster Dinner",
     "price": 18.99,
     "desc": "Ten golden fried oysters served with hush puppies, fries and house-made coleslaw.",
     "img": "img/nye/oyster-dinner.jpg",
     "onlyDate": "2026-12-31",
     "onlyFrom": "16:00",
     "onlyTo": "20:00"
    },
    {
     "id": "nye-rib-dinner",
     "name": "Baby Back Rib Dinner",
     "price": 19.99,
     "desc": "Half rack of baby back ribs served with mac and cheese and collard greens.",
     "img": "img/nye/ribs-checker.jpg",
     "onlyDate": "2026-12-31",
     "onlyFrom": "16:00",
     "onlyTo": "20:00"
    }
   ]
  },
  {
   "id": "desserts",
   "name": "Desserts",
   "note": "",
   "items": [
    {
     "id": "cheesecake",
     "name": "Cheesecake with Dark Chocolate Sauce",
     "price": 8.99,
     "desc": "Creamy cheesecake finished with a rich dark chocolate sauce.",
     "img": "img/nye/cheesecake.jpg"
    },
    {
     "id": "banana-pudding",
     "name": "Olde Fashioned Banana Pudding",
     "price": 8.99,
     "desc": "A classic Southern dessert, made the old-fashioned way."
    }
   ]
  },
  {
   "id": "burgers",
   "name": "Burgers & Hot Dogs",
   "note": "",
   "items": [
    {
     "id": "classic-burger",
     "name": "Classic Burger",
     "price": 7.99,
     "desc": "¼ lb fresh burger on a brioche bun with lettuce, tomato, onion & pickles.",
     "star": true
    },
    {
     "id": "classic-cheeseburger",
     "name": "Classic ¼ lb Cheeseburger",
     "price": 8.99,
     "desc": "¼ lb fresh burger on a brioche bun with lettuce, tomato, onion, pickles & American cheese.",
     "star": true
    },
    {
     "id": "classic-bacon-cheeseburger",
     "name": "Classic Bacon Cheeseburger",
     "price": 9.99,
     "desc": "¼ lb fresh burger on a brioche bun with lettuce, tomato, onion, pickles, bacon & American cheese.",
     "star": true
    },
    {
     "id": "double-bacon-cheeseburger",
     "name": "Double Bacon Cheeseburger",
     "price": 12.99,
     "desc": "Two ¼ lb patties with American cheese, crispy bacon, lettuce, tomato, onions & pickles on a brioche bun.",
     "star": true
    },
    {
     "id": "bologna-burger",
     "name": "¼ lb Bologna Burger",
     "price": 7.99,
     "desc": "With LTOP on a brioche roll."
    },
    {
     "id": "oyster-burger",
     "name": "Oyster Burger",
     "price": 12.99,
     "desc": "Flash-fried oysters on a brioche roll topped with slaw."
    },
    {
     "id": "shrimp-burger",
     "name": "Shrimp Burger",
     "price": 12.99,
     "desc": "Flash-fried shrimp on a brioche roll topped with slaw."
    },
    {
     "id": "jumbo-hot-dog",
     "name": "Jumbo Hot Dog",
     "price": 5.99,
     "desc": "¼ lb+ all-beef hot dog."
    },
    {
     "id": "coney-island-hot-dog",
     "name": "Coney Island Hot Dog",
     "price": 7.99,
     "desc": "¼ lb+ all-beef hot dog topped with chili, cheese & diced onion."
    },
    {
     "id": "foot-long-corn-dog",
     "name": "Foot-Long Corn Dog",
     "price": 8.99,
     "desc": ""
    }
   ]
  },
  {
   "id": "wraps",
   "name": "Wraps",
   "note": "",
   "items": [
    {
     "id": "steak-cheese-wrap",
     "name": "Steak & Cheese Wrap",
     "price": 11.99,
     "desc": "Sautéed steak with grilled onions, shredded cheddar, lettuce, tomato, and spicy chipotle mayo.",
     "fries": true
    },
    {
     "id": "spicy-chicken-tender-wrap",
     "name": "Spicy Chicken Tender Wrap",
     "price": 11.99,
     "desc": "Chopped crispy tenders with lettuce, tomato, cheddar, and spicy chipotle mayo in a flour tortilla.",
     "fries": true,
     "hot": true
    },
    {
     "id": "bang-bang-shrimp-wrap",
     "name": "Bang Bang Shrimp Wrap",
     "price": 12.99,
     "desc": "Flash-fried shrimp, shredded lettuce, tomato, and spicy bang bang sauce in a flour tortilla.",
     "fries": true
    }
   ]
  },
  {
   "id": "sandwiches",
   "name": "Sandwiches",
   "note": "",
   "items": [
    {
     "id": "nashville-hot-sandwich",
     "name": "Nashville Hot Chicken Tender Sandwich",
     "price": 12.99,
     "desc": "Tenders on a brioche roll with Nashville hot sauce, slaw & pickles.",
     "fries": true,
     "hot": true
    },
    {
     "id": "kickin-bourbon-sandwich",
     "name": "Kickin' Bourbon Chicken Tender Sandwich",
     "price": 12.99,
     "desc": "Chicken tenders with slaw & pickles on a brioche roll.",
     "fries": true
    },
    {
     "id": "crab-cake-sandwich",
     "name": "Crab Cake Sandwich",
     "price": 15.99,
     "desc": "Grilled Maryland crab cake on a brioche roll with lettuce, tomato, and chipotle mayo.",
     "fries": true
    }
   ]
  },
  {
   "id": "tenders",
   "name": "Chicken Tenders & Fries",
   "note": "All tenders & fries orders include three crispy fried chicken tenders, french fries, a potato roll & pickles.",
   "items": [
    {
     "id": "tenders-fries",
     "name": "Chicken Tenders & Fries",
     "price": 11.99,
     "desc": ""
    },
    {
     "id": "nashville-hot-tenders",
     "name": "Nashville Hot Chicken Tenders & Fries",
     "price": 13.99,
     "desc": "",
     "hot": true
    },
    {
     "id": "kickin-bourbon-tenders",
     "name": "Kickin' Bourbon Tenders & Fries",
     "price": 13.99,
     "desc": ""
    },
    {
     "id": "buffalo-tenders",
     "name": "Buffalo Chicken Tenders & Fries",
     "price": 13.99,
     "desc": "",
     "hot": true
    },
    {
     "id": "mango-habanero-tenders",
     "name": "Mango Habanero Chicken Tenders & Fries",
     "price": 13.99,
     "desc": "",
     "hot": true
    }
   ]
  },
  {
   "id": "family",
   "name": "Family Tray",
   "note": "",
   "items": [
    {
     "id": "family-tender-tray",
     "name": "Family Tender Tray",
     "price": 39.99,
     "desc": "12 crispy chicken tenders, a family portion of fries, four potato rolls, pickles & dipping sauces. Serves 4."
    }
   ]
  },
  {
   "id": "loaded-fries",
   "name": "Loaded Fries",
   "note": "",
   "items": [
    {
     "id": "loaded-steak-fries",
     "name": "Loaded Steak Fries",
     "price": 15.99,
     "desc": "Fries topped with steak, onions, and cheddar cheese sauce."
    },
    {
     "id": "loaded-chicken-fries",
     "name": "Loaded Chicken Fries",
     "price": 15.99,
     "desc": "Fries topped with chopped chicken tenders, cheddar cheese sauce and spicy chipotle mayo."
    },
    {
     "id": "buffalo-chicken-fries",
     "name": "Buffalo Chicken Fries",
     "price": 15.99,
     "desc": "Chopped tenders over crispy fries with buffalo sauce & ranch.",
     "hot": true
    },
    {
     "id": "kickin-bourbon-fries",
     "name": "Kickin' Bourbon Fries",
     "price": 15.99,
     "desc": "Fries topped with chopped chicken tenders and our Kickin' Bourbon sauce."
    }
   ]
  },
  {
   "id": "sides",
   "name": "Sides",
   "note": "",
   "items": [
    {
     "id": "french-fries",
     "name": "French Fries",
     "price": 4.99,
     "desc": "A generous serving of french fries."
    },
    {
     "id": "cheese-fries",
     "name": "Cheese Fries",
     "price": 7.99,
     "desc": ""
    }
   ]
  },
  {
   "id": "drinks",
   "name": "Drinks & Milkshakes",
   "note": "",
   "items": [
    {
     "id": "wild-bills-soda",
     "name": "Wild Bill's Olde Fashioned Soda",
     "price": 3.99,
     "desc": ""
    },
    {
     "id": "milkshake",
     "name": "16 oz Hand-Spun Milkshake",
     "price": 6.99,
     "desc": "",
     "flavors": [
      "Vanilla",
      "Strawberry",
      "Chocolate",
      "Cookies & Cream"
     ]
    },
    {
     "id": "ice-cream-float",
     "name": "22 oz Ice Cream Float",
     "price": 8.99,
     "desc": "Made with vanilla ice cream and Wild Bill's Olde Fashioned Soda.",
     "flavors": [
      "Pumpkin Spice",
      "Apple Pie",
      "Root Beer",
      "Strawberry Cream",
      "Orange Cream",
      "Black Cherry"
     ]
    },
    {
     "id": "canned-soda",
     "name": "Canned Soda",
     "price": 2.59,
     "desc": "Assorted canned sodas."
    },
    {
     "id": "bottled-water",
     "name": "Bottled Water",
     "price": 2.59,
     "desc": ""
    }
   ]
  }
 ]
};

const MENU_KEY = "sse:menu";
// MASTER SWITCH: online ordering is taken down until zoning is approved.
// Set to false (or ask Claude) to bring ordering back. While true, the admin switch can't turn it on.
const ORDERING_TAKEN_DOWN = true;
const TAKEDOWN_MSG = "Online ordering is temporarily unavailable. Questions? Call (804) 299-6605.";
function store(env) {
  const url = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
  const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ""), token } : null;
}
async function redis(env, cmd) {
  const s = store(env); if (!s) throw new Error("no-store");
  const r = await fetch(s.url, { method: "POST", headers: { "Authorization": "Bearer " + s.token, "Content-Type": "application/json" }, body: JSON.stringify(cmd) });
  const j = await r.json();
  if (!r.ok || j.error) throw new Error(j.error || "store error");
  return j.result;
}

function str(v, max) { return String(v == null ? "" : v).replace(/[\u0000-\u001f]/g, " ").trim().slice(0, max); }
function slug(t) { return str(t, 80).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "item"; }
function num(v, lo, hi) { const n = Math.round(Number(v) * 100) / 100; return isFinite(n) && n >= lo && n <= hi ? n : null; }
function hhmm(v, d) { return /^\d{2}:\d{2}$/.test(String(v)) ? String(v) : d; }

// Clean up and check a menu before it is saved or used
function validateMenu(m) {
  if (!m || !Array.isArray(m.categories)) return { ok: false, error: "Menu is missing categories." };
  const s = m.settings || {};
  const settings = {
    feeRate: num(s.feeRate, 0, 10) ?? 0,
    friesPrice: num(s.friesPrice, 0, 20) ?? 2.99,
    lunchStart: hhmm(s.lunchStart, "11:00"),
    lunchEnd: hhmm(s.lunchEnd, "14:00"),
    tips: s.tips !== false,
    orderingOff: !!s.orderingOff,
    pauseMsg: str(s.pauseMsg, 200) || "Online ordering is paused right now. Please call (804) 299-6605 to order.",
    perSlot: Math.round(num(s.perSlot, 1, 50) ?? 3),
    removed: (Array.isArray(s.removed) ? s.removed : []).map(x => str(x, 60)).filter(Boolean).slice(0, 50)
  };
  const ids = new Set(), cats = [];
  for (const c of m.categories.slice(0, 20)) {
    const name = str(c.name, 60); if (!name) return { ok: false, error: "Every category needs a name." };
    let cid = slug(c.id || name); while (ids.has("c:" + cid)) cid += "-2"; ids.add("c:" + cid);
    const items = [];
    for (const it of (Array.isArray(c.items) ? c.items : []).slice(0, 60)) {
      const iname = str(it.name, 80); if (!iname) return { ok: false, error: "Every item in " + name + " needs a name." };
      const price = num(it.price, 0, 500); if (price === null) return { ok: false, error: "Check the price for " + iname + "." };
      let id = slug(it.id || iname); while (ids.has(id)) id += "-2"; ids.add(id);
      const item = { id, name: iname, price, desc: str(it.desc, 300) };
      const fl = (Array.isArray(it.flavors) ? it.flavors : String(it.flavors || "").split(",")).map(f => str(f, 30)).filter(Boolean).slice(0, 12);
      if (fl.length) item.flavors = fl;
      for (const k of ["star", "hot", "fries", "lunchOnly", "soldOut"]) if (it[k]) item[k] = true;
      const img = str(it.img, 200);
      if (/^(img|images|icons|our-events-logos|sse-[a-z-]+|wild-bills-gallery|large-hero)\/[\w\-\/.]+\.(jpe?g|png|webp)$/i.test(img) || /^https:\/\/[\w\-.\/%]+\.(jpe?g|png|webp)$/i.test(img)) item.img = img;
      if (/^\d{4}-\d{2}-\d{2}$/.test(String(it.onlyDate || ""))) item.onlyDate = String(it.onlyDate);
      if (/^\d{2}:\d{2}$/.test(String(it.onlyFrom || "")) && /^\d{2}:\d{2}$/.test(String(it.onlyTo || ""))) { item.onlyFrom = String(it.onlyFrom); item.onlyTo = String(it.onlyTo); }
      items.push(item);
    }
    cats.push({ id: cid, name, note: str(c.note, 300), items });
  }
  if (!cats.length) return { ok: false, error: "Add at least one category." };
  return { ok: true, menu: { settings, categories: cats } };
}

async function getMenu(env) {
  const m = await getMenuRaw(env);
  if (ORDERING_TAKEN_DOWN) { m.settings.orderingOff = true; m.settings.takenDown = true; m.settings.pauseMsg = TAKEDOWN_MSG; }
  return m;
}
async function getMenuRaw(env) {
  if (store(env)) {
    try {
      const raw = await redis(env, ["GET", MENU_KEY]);
      if (raw) {
        const saved = JSON.parse(raw);
        // Add new built-in sections (like holiday specials) to a saved menu, unless they were deleted on purpose
        const removed = new Set(((saved.settings || {}).removed) || []);
        const have = new Set((saved.categories || []).map(c => c.id));
        DEFAULT_MENU.categories.forEach((c, i) => { if (["nye-2026", "desserts"].includes(c.id) && !have.has(c.id) && !removed.has(c.id)) saved.categories.splice(Math.min(i, saved.categories.length), 0, c); });
        const v = validateMenu(saved); if (v.ok) return v.menu;
      }
    } catch (e) { console.error("menu read failed", e.message); }
  }
  return validateMenu(DEFAULT_MENU).menu;
}
async function saveMenu(env, menu) { await redis(env, ["SET", MENU_KEY, JSON.stringify(menu)]); }
function itemIndex(menu) { const m = {}; for (const c of menu.categories) for (const it of c.items) m[it.id] = it; return m; }

module.exports = { DEFAULT_MENU, ORDERING_TAKEN_DOWN, getMenu, getMenuRaw, saveMenu, validateMenu, itemIndex, store };
