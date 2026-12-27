// Free rule-based command reader. Guesses intent; the admin always approves changes.
const BN = "০১২৩৪৫৬৭৮৯";
const MAP = { অ:"o",আ:"a",ই:"i",ঈ:"i",উ:"u",ঊ:"u",এ:"e",ঐ:"oi",ও:"o",ঔ:"ou",
  "া":"a","ি":"i","ী":"i","ু":"u","ূ":"u","ে":"e","ৈ":"oi","ো":"o","ৌ":"ou",
  ক:"k",খ:"kh",গ:"g",ঘ:"gh",ঙ:"ng",চ:"c",ছ:"ch",জ:"j",ঝ:"jh",ট:"t",ঠ:"th",ড:"d",ঢ:"dh",ণ:"n",
  ত:"t",থ:"th",দ:"d",ধ:"dh",ন:"n",প:"p",ফ:"f",ব:"b",ভ:"v",ম:"m",য:"j",র:"r",ল:"l",শ:"s",ষ:"s",স:"s",হ:"h","ং":"ng" };

const clean = (s) =>
  String(s).normalize("NFC").toLowerCase()
    .replace(/[০-৯]/g, (d) => BN.indexOf(d))
    .replace(/%|পারসেন্ট|শতাংশ|percent/g, " % ")
    .replace(/৳/g, " taka ")
    .replace(/(\d)(?=[^\d.\s])/g, "$1 ")
    .replace(/([^\d.\s])(?=\d)/g, "$1 ")
    .replace(/[-–,?!।:'"“”`]/g, " ")
    .replace(/\.(?!\d)/g, " ")
    .split(/\s+/).filter(Boolean);

const latin = (w) => [...w].map((c) => MAP[c] ?? (/[\u0980-\u09ff]/.test(c) ? "" : c)).join("");
const isNum = (w) => /^\d+(\.\d+)?$/.test(w);

function near(a, b) {
  if (a === b) return true;
  if (a.length < 4 || b.length < 4 || Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (a[i] === b[i]) i++;
  return [[1, 1], [1, 0], [0, 1]].some(([x, y]) => a.slice(i + x) === b.slice(i + y));
}

function same(word, part) {
  if (isNum(part)) return word === part;
  const forms = [word, word.replace(/(এর|ের|র|এ|ে)$/, "")].filter(Boolean);
  return forms.some((f) => near(latin(f), latin(part)));
}

export function readCommand(text, products) {
  const words = clean(text);
  const has = (re) => words.some((w) => re.test(w));
  const discount = has(/^(%|ছাড়|chhar|char|discount|ডিসকাউন্ট)/);
  const price = has(/^(দাম|মূল্য|টাকা|dam|daam|price|taka|tk)/);
  const hide = has(/^(বন্ধ|লুকাও|hide|bondho|off)/);
  const show = has(/^(চালু|সক্রিয়|chalu)/);

  // A number right next to a unit is the new value, not part of the product name.
  const unit = discount ? /^(%|ছাড়|chhar|char|discount)/ : /^(টাকা|taka|tk)/;
  let valueAt = words.findIndex((w, i) => isNum(w) && unit.test(words[i + 1] || ""));

  let best = [], top = 0;
  for (const p of products) {
    const parts = clean(p.name);
    const used = new Set();
    let hit = 0;
    for (const part of parts) {
      const i = words.findIndex((w, j) => j !== valueAt && !used.has(j) && same(w, part));
      if (i >= 0) { used.add(i); hit++; }
    }
    if (!parts.length || !words.some((w, j) => used.has(j) && same(w, parts[0]))) continue;
    const score = hit + hit / parts.length;
    if (score > top) { top = score; best = [{ p, used, parts }]; }
    else if (score === top) best.push({ p, used, parts });
  }

  if (!best.length) {
    if (has(/^(যোগাযোগ|ফোন|ঠিকানা|phone|contact|thikana)/)) return { type: "contact" };
    if (has(/^(অর্ডার|order)/)) return { type: "orders" };
    if (!price && !discount && has(/^(পণ্য|সব|তালিকা|list|product|sob|ponno)/)) return { type: "list" };
    return { type: price || discount || hide || show ? "noProduct" : "unknown" };
  }
  if (best.length > 1) return { type: "many", names: best.map((b) => b.p.name) };

  const { p, used, parts } = best[0];
  const spare = words.map((w, i) => i).filter((i) => isNum(words[i]) && !used.has(i) && i !== valueAt);
  if (valueAt < 0) valueAt = spare.pop() ?? -1;
  // Another number is left over, e.g. "Napa 250" when only "Napa 500" exists.
  if (spare.length && parts.some(isNum)) return { type: "noProduct" };

  if (hide || show) return { type: "active", product: p, value: show };
  if (valueAt < 0) return { type: "noValue", product: p };
  const value = Number(words[valueAt]);
  return { type: discount ? "discount" : "price", product: p, value };
}
