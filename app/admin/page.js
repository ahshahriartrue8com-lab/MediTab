"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import { readCommand } from "../../lib/assistant";
import { askAI } from "../../lib/ai";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const blankProduct = {
  name: "",
  company: "",
  description: "",
  price: "",
  discount_percent: 0,
  image_url: "",
  is_active: true,
};
const blankOffer = {
  title: "",
  description: "",
  image_url: "",
  start_date: "",
  end_date: "",
  is_active: true,
};

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [checking, setChecking] = useState(true);
  const [allowed, setAllowed] = useState(false);
  const [tab, setTab] = useState("chat");
  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [product, setProduct] = useState(blankProduct);
  const [offer, setOffer] = useState(blankOffer);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingOffer, setEditingOffer] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [chat, setChat] = useState([
    {
      role: "assistant",
      text: "স্বাগতম! আমি MediTab Admin Assistant। যেমন লিখুন: “Napa 500-এর দাম ১৫ টাকা করো”, “১০% ছাড়ের অফার তৈরি করো”, অথবা “সব পণ্য দেখাও”। আমি আগে পরিবর্তনের প্রস্তাব দেখাব; আপনার অনুমতি ছাড়া প্রকাশ করব না।",
    },
  ]);
  const [command, setCommand] = useState("");
  const [proposal, setProposal] = useState(null);
  const [settings, setSettings] = useState({
    shop_name: "MediTab Pharmacy",
    owner_name: "A H Shahriar",
    address: "Sanarpar London Market",
    phone: "01622090205",
    whatsapp: "01622090205",
    email: "ahshahriar.true8.com@gmail.com",
    hero_title_bn: "আপনার বিশ্বস্ত ফার্মেসি",
    hero_text_bn:
      "প্রয়োজনীয় ওষুধের তথ্য, পণ্যের মূল্য এবং বিশেষ অফার এখন এক জায়গায়।",
  });

  const money = (v) => `৳ ${Number(v || 0).toLocaleString("en-BD")}`;
  const refresh = async () => {
    setBusy(true);
    const [p, o, r, s] = await Promise.all([
      supabase
        .from("products")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("offers")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("order_requests")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(100),
      supabase.from("site_content").select("*"),
    ]);
    if (p.error || o.error || r.error || s.error) {
      setNotice(
        [p.error, o.error, r.error, s.error]
          .filter(Boolean)
          .map((e) => e.message)
          .join(" · ")
      );
    }
    if (!p.error) setProducts(p.data || []);
    if (!o.error) setOffers(o.data || []);
    if (!r.error) setOrders(r.data || []);
    if (!s.error && s.data) {
      const businessRow = s.data.find((row) => row.section_key === "business");
      const homepageRow = s.data.find((row) => row.section_key === "homepage");
      let details = {};
      if (businessRow?.content_bn) {
        try {
          details =
            typeof businessRow.content_bn === "string"
              ? JSON.parse(businessRow.content_bn)
              : businessRow.content_bn;
        } catch (_) {
          details = {};
        }
      }
      setSettings((current) => ({
        ...current,
        shop_name: businessRow?.title_bn || current.shop_name,
        owner_name: details.owner_name || current.owner_name,
        address: details.address || current.address,
        phone: details.phone || current.phone,
        whatsapp: details.whatsapp || current.whatsapp,
        email: details.email || current.email,
        hero_title_bn: homepageRow?.title_bn || current.hero_title_bn,
        hero_text_bn: homepageRow?.content_bn || current.hero_text_bn,
      }));
    }
    setBusy(false);
  };

  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data.session);
        setChecking(false);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) =>
      setSession(next)
    );
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) {
      setAllowed(false);
      return;
    }
    (async () => {
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if (error || data?.role !== "admin") {
        setAllowed(false);
        setNotice(
          "এই অ্যাকাউন্টে Admin অনুমতি নেই। Supabase user_roles-এ admin role পরীক্ষা করুন।"
        );
      } else {
        setAllowed(true);
        await refresh();
      }
    })();
  }, [session]);

  const login = async (e) => {
    e.preventDefault();
    setBusy(true);
    setNotice("");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setBusy(false);
    if (error) setNotice(error.message);
  };
  const logout = async () => {
    await supabase.auth.signOut();
    setAllowed(false);
  };

  const uploadImage = async (file, setter) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return setNotice("ছবি ৩ MB-এর কম হতে হবে।");
    setBusy(true);
    const path = `${Date.now()}.${file.name.split(".").pop().toLowerCase()}`;
    const bucket = supabase.storage.from("meditab-images");
    const { error } = await bucket.upload(path, file);
    setBusy(false);
    if (error) return setNotice(`ছবি আপলোড হয়নি: ${error.message}`);
    const url = bucket.getPublicUrl(path).data.publicUrl;
    setter((current) => ({ ...current, image_url: url }));
    setNotice("ছবি আপলোড হয়েছে। এবার সংরক্ষণ করুন।");
  };
  const saveProduct = async (e) => {
    e.preventDefault();
    setBusy(true);
    setNotice("");
    const payload = {
      ...product,
      price: Number(product.price),
      discount_percent: Number(product.discount_percent || 0),
    };
    const result = editingProduct
      ? await supabase.from("products").update(payload).eq("id", editingProduct)
      : await supabase.from("products").insert(payload);
    setBusy(false);
    if (result.error) return setNotice(result.error.message);
    setProduct(blankProduct);
    setEditingProduct(null);
    await refresh();
    setNotice("পণ্য সংরক্ষণ হয়েছে।");
  };
  const editProduct = (p) => {
    setProduct({
      name: p.name || "",
      company: p.company || "",
      description: p.description || "",
      price: p.price ?? "",
      discount_percent: p.discount_percent ?? 0,
      image_url: p.image_url || "",
      is_active: p.is_active !== false,
    });
    setEditingProduct(p.id);
    setTab("products");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const deleteProduct = async (id) => {
    if (!confirm("পণ্যটি মুছে ফেলবেন?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    setNotice(error?.message || "পণ্য মুছে ফেলা হয়েছে।");
    await refresh();
  };

  const saveOffer = async (e) => {
    e.preventDefault();
    setBusy(true);
    const payload = { ...offer, start_date: offer.start_date || null, end_date: offer.end_date || null };
    const result = editingOffer
      ? await supabase.from("offers").update(payload).eq("id", editingOffer)
      : await supabase.from("offers").insert(payload);
    setBusy(false);
    if (result.error) return setNotice(result.error.message);
    setOffer(blankOffer);
    setEditingOffer(null);
    await refresh();
    setNotice("অফার সংরক্ষণ হয়েছে।");
  };
  const deleteOffer = async (id) => {
    if (!confirm("অফারটি মুছবেন?")) return;
    const { error } = await supabase.from("offers").delete().eq("id", id);
    setNotice(error?.message || "অফার মুছে ফেলা হয়েছে।");
    await refresh();
  };
  const updateOrder = async (id, status) => {
    const { error } = await supabase
      .from("order_requests")
      .update({ status })
      .eq("id", id);
    setNotice(error?.message || "অর্ডারের অবস্থা আপডেট হয়েছে।");
    await refresh();
  };

  const saveBusinessSettings = async (e) => {
    e.preventDefault();
    setBusy(true);
    setNotice("তথ্য সংরক্ষণ হচ্ছে...");
    const business = {
      section_key: "business",
      title_bn: settings.shop_name,
      title_en: settings.shop_name,
      content_bn: JSON.stringify({
        owner_name: settings.owner_name,
        address: settings.address,
        phone: settings.phone,
        whatsapp: settings.whatsapp,
        email: settings.email,
      }),
      content_en: "",
    };
    const homepage = {
      section_key: "homepage",
      title_bn: settings.hero_title_bn,
      title_en: settings.shop_name,
      content_bn: settings.hero_text_bn,
      content_en: "",
    };
    const saveSection = async (row) => {
      const existing = await supabase
        .from("site_content")
        .select("id")
        .eq("section_key", row.section_key)
        .limit(1)
        .maybeSingle();
      if (existing.error) return existing.error;
      if (existing.data?.id) {
        const updated = await supabase
          .from("site_content")
          .update(row)
          .eq("id", existing.data.id);
        return updated.error;
      }
      const inserted = await supabase.from("site_content").insert(row);
      return inserted.error;
    };
    const firstError = await saveSection(business);
    const secondError = firstError ? null : await saveSection(homepage);
    setBusy(false);
    if (firstError || secondError) {
      setNotice(`তথ্য সংরক্ষণ হয়নি: ${(firstError || secondError).message}`);
      return;
    }
    await refresh();
    setNotice("সফল! সাইটের তথ্য Database-এ সংরক্ষণ হয়েছে।");
  };

  // Free, rule-based assistant: proposes supported changes and asks for approval.
  const runRules = (raw) => {
    setProposal(null);
    const r = readCommand(raw, products);
    const p = r.product;
    let next = null;
    let reply = "বুঝতে পারিনি। যেমন লিখুন: “napa 15 taka”, “নাপা ১০% ছাড়”, “napa বন্ধ” বা “সব পণ্য”।";

    if (r.type === "price")
      next = { data: { price: r.value }, summary: `${p.name}-এর দাম ${money(p.price)} থেকে ${money(r.value)} করা হবে।` };
    else if (r.type === "discount" && r.value > 100) reply = "ছাড় ১০০%-এর বেশি হতে পারে না।";
    else if (r.type === "discount")
      next = { data: { discount_percent: r.value }, summary: `${p.name}-এ ${r.value}% ছাড় দেওয়া হবে।` };
    else if (r.type === "active")
      next = { data: { is_active: r.value }, summary: `${p.name} ওয়েবসাইটে ${r.value ? "দেখানো" : "লুকানো"} হবে।` };
    else if (r.type === "noValue") reply = `${p.name}-এর কী বদলাব? দাম, ছাড়, নাকি বন্ধ/চালু? যেমন: “${p.name} 15 taka”`;
    else if (r.type === "many") reply = `কোনটি বোঝাচ্ছেন: ${r.names.join(", ")}? পুরো নাম লিখুন।`;
    else if (r.type === "noProduct") reply = "কোন পণ্য বুঝতে পারিনি। “সব পণ্য” লিখে নাম দেখে নিন।";
    else if (r.type === "list")
      reply = products.length
        ? "পণ্যের তালিকা:\n" + products.map((x) => `${x.name} — ${money(x.price)} — ${x.is_active ? "সক্রিয়" : "বন্ধ"}`).join("\n")
        : "এখনো কোনো পণ্য নেই।";
    else if (r.type === "orders") {
      const fresh = orders.filter((o) => (o.status || "নতুন") === "নতুন");
      reply = `নতুন অর্ডার: ${fresh.length}টি\n` + fresh.map((o) => `${o.product_name} × ${o.quantity} — ${o.customer_name}, ${o.phone}`).join("\n");
    } else if (r.type === "contact")
      reply = `ফোন: ${settings.phone}\nWhatsApp: ${settings.whatsapp}\nঠিকানা: ${settings.address}`;

    if (next) {
      setProposal({ type: "product_update", id: p.id, ...next });
      reply = `প্রস্তাব: ${next.summary}\n\nঠিক থাকলে “অনুমোদন করে প্রকাশ” চাপুন।`;
    }
    setChat((c) => [...c, { role: "assistant", text: reply, private: r.type === "orders" }]);
  };
  const runAssistant = async () => {
    const raw = command.trim();
    if (!raw || busy) return;
    setCommand("");
    setProposal(null);
    // Orders and phone numbers stay in the browser and are never sent to Google.
    const personal = /অর্ডার|order|[0-9০-৯]{8,}/i.test(raw);
    const mine = { role: "user", text: raw, private: personal };
    setChat((c) => [...c, mine]);
    if (personal) return runRules(raw);
    setBusy(true);
    let result;
    try {
      result = await askAI(session.access_token, [...chat.slice(1), mine].filter((m) => !m.private));
    } catch {
      result = { error: "AI সংযোগ সমস্যা" };
    }
    setBusy(false);
    if (result.error) {
      setChat((c) => [...c, { role: "assistant", text: `${result.error}। সাধারণ সহকারী উত্তর দিচ্ছে।`, private: true }]);
      return runRules(raw);
    }
    const summary = result.actions.map((x) => x.summary).join("\n\n");
    if (summary) setProposal({ actions: result.actions, summary });
    setChat((c) => [...c, { role: "assistant", text: [result.reply, summary].filter(Boolean).join("\n\n") }]);
  };

  const runAction = ({ type, id, data }) => {
    if (type === "add_product") return supabase.from("products").insert(data);
    if (type === "add_offer") return supabase.from("offers").insert(data);
    if (type === "update_offer") return supabase.from("offers").update(data).eq("id", id);
    if (type === "update_homepage") {
      const row = { section_key: "homepage" };
      if (data.title) row.title_bn = data.title;
      if (data.text) row.content_bn = data.text;
      return supabase.from("site_content").upsert(row, { onConflict: "section_key" });
    }
    return supabase.from("products").update(data).eq("id", id);
  };
  const approveProposal = async () => {
    if (!proposal) return;
    setBusy(true);
    const actions = proposal.actions || [proposal];
    let failed;
    let done = 0;
    for (const action of actions) {
      const { error } = await runAction(action);
      if (error) { failed = error; break; }
      done++;
    }
    setBusy(false);
    setProposal(null);
    await refresh();
    const text = failed ? `${done}টি পরিবর্তন হয়েছে, বাকিটা হয়নি: ${failed.message}` : "আপনার অনুমোদিত পরিবর্তন প্রকাশ করা হয়েছে।";
    setNotice(text);
    setChat((c) => [...c, { role: "assistant", text }]);
  };

  if (checking) return <main className="admin-wrap">লোড হচ্ছে...</main>;
  if (!session)
    return (
      <main className="admin-wrap"> <section className="admin-card login-card"> <h1>MediTab Admin</h1> <p>শুধু অনুমোদিত Admin প্রবেশ করতে পারবেন।</p> <form onSubmit={login}> <label> ইমেইল <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /> </label> <label> পাসওয়ার্ড <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /> </label> <button disabled={busy}>{busy ? "অপেক্ষা করুন..." : "লগইন"}</button> </form> {notice && <p className="notice">{notice}</p>} </section> </main>
    );
  if (!allowed)
    return (
      <main className="admin-wrap"> <section className="admin-card"> <h1>MediTab Admin</h1> <p>{notice || "Admin অনুমতি যাচাই হচ্ছে..."}</p> <button onClick={logout}>লগআউট</button> </section> </main>
    );

  return (
    <main className="admin-wrap"> <header className="admin-top"> <div className="admin-brand"> <h1> MediTab <span>Admin</span> </h1> <small>{session.user.email}</small> </div> <div className="admin-top-actions"> <a className="admin-home-link" href="/"> ওয়েবসাইট </a> <button className="secondary" onClick={refresh} disabled={busy}> {busy ? "রিফ্রেশ হচ্ছে..." : "সব তথ্য রিফ্রেশ"} </button> <button className="secondary" onClick={logout}> লগআউট </button> </div> </header> {notice && ( <div className="notice"> {notice} <button className="notice-x" onClick={() => setNotice("")}> × </button> </div> )} <nav className="admin-tabs"> {[ ["chat", "AI সহকারী"], ["products", "পণ্য"], ["offers", "অফার"], ["orders", "অর্ডার"], ["settings", "সাইট তথ্য"], ].map(([id, label]) => ( <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)} > {label} </button> ))} </nav> {tab === "chat" && ( <section className="admin-card"> <h2>নিজস্ব MediTab Assistant</h2> <p className="muted"> এটি বিনামূল্যের AI সহকারী (Gemini)। সমর্থিত পরিবর্তন আগে দেখাবে, আপনার অনুমতি ছাড়া কিছু প্রকাশ করবে না। </p> <div className="chat-log"> {chat.map((m, i) => ( <div key={i} className={`chat-bubble ${m.role}`}> {m.text} </div> ))} </div> {proposal && ( <div className="proposal"> <strong>পরিবর্তনের Preview</strong> <p style={{ whiteSpace: "pre-wrap" }}>{proposal.summary}</p> <button disabled={busy} onClick={approveProposal}> অনুমোদন করে প্রকাশ </button> <button className="secondary" onClick={() => setProposal(null)}> বাতিল </button> </div> )} <form className="chat-form" onSubmit={(e) => { e.preventDefault(); runAssistant(); }} > <input value={command} onChange={(e) => setCommand(e.target.value)} placeholder="যেমন: Napa 500-এর দাম ১৫ টাকা করো" /> <button>পাঠান</button> </form> </section> )} {tab === "products" && ( <> <section className="admin-card"> <h2>{editingProduct ? "পণ্য সম্পাদনা" : "নতুন পণ্য যোগ করুন"}</h2> <form className="admin-form" onSubmit={saveProduct}> <label> পণ্যের নাম * <input value={product.name} onChange={(e) => setProduct({ ...product, name: e.target.value }) } required /> </label> <label> কোম্পানি <input value={product.company} onChange={(e) => setProduct({ ...product, company: e.target.value }) } /> </label> <label> বিবরণ <textarea value={product.description} onChange={(e) => setProduct({ ...product, description: e.target.value }) } /> </label> <label> দাম (৳) * <input type="number" min="0" step="0.01" value={product.price} onChange={(e) => setProduct({ ...product, price: e.target.value }) } required /> </label> <label> ছাড় (%) <input type="number" min="0" max="100" value={product.discount_percent} onChange={(e) => setProduct({ ...product, discount_percent: e.target.value }) } /> </label> <label> ছবি বাছুন <input type="file" accept="image/*" onChange={(e) => uploadImage(e.target.files[0], setProduct)} /> </label> <label> ছবির URL <input value={product.image_url} onChange={(e) => setProduct({ ...product, image_url: e.target.value }) } placeholder="https://..." /> </label> <label className="check"> <input type="checkbox" checked={product.is_active} onChange={(e) => setProduct({ ...product, is_active: e.target.checked }) } />{" "} ওয়েবসাইটে দেখাবে </label> <div className="actions"> <button disabled={busy}> {editingProduct ? "পরিবর্তন সংরক্ষণ" : "পণ্য যোগ করুন"} </button> {editingProduct && ( <button type="button" className="secondary" onClick={() => { setEditingProduct(null); setProduct(blankProduct); }} > বাতিল </button> )} </div> </form> </section> <section className="admin-card"> <div className="section-head"> <h2>পণ্যের তালিকা ({products.length})</h2> <button className="secondary" onClick={refresh}> রিফ্রেশ </button> </div> {products.map((p) => ( <div className="list-row" key={p.id}> <div> <strong>{p.name}</strong> <small> {p.company} · {money(p.price)} ·{" "} {p.is_active ? "সক্রিয়" : "বন্ধ"} </small> </div> <div className="actions"> <button className="secondary" onClick={() => editProduct(p)}> এডিট </button> <button className="danger" onClick={() => deleteProduct(p.id)} > মুছুন </button> </div> </div> ))} </section> </>
      )}

      {tab === "offers" && (
        <> <section className="admin-card"> <h2>{editingOffer ? "অফার সম্পাদনা" : "নতুন অফার"}</h2> <form className="admin-form" onSubmit={saveOffer}> <label> অফারের শিরোনাম * <input value={offer.title} onChange={(e) => setOffer({ ...offer, title: e.target.value }) } required /> </label> <label> বিবরণ <textarea value={offer.description} onChange={(e) => setOffer({ ...offer, description: e.target.value }) } /> </label> <label> ছবি বাছুন <input type="file" accept="image/*" onChange={(e) => uploadImage(e.target.files[0], setOffer)} /> </label> <label> ছবির URL <input value={offer.image_url} onChange={(e) => setOffer({ ...offer, image_url: e.target.value }) } /> </label> <label> শুরুর তারিখ <input type="date" value={offer.start_date || ""} onChange={(e) => setOffer({ ...offer, start_date: e.target.value || null }) } /> </label> <label> শেষ তারিখ <input type="date" value={offer.end_date || ""} onChange={(e) => setOffer({ ...offer, end_date: e.target.value || null }) } /> </label> <label className="check"> <input type="checkbox" checked={offer.is_active} onChange={(e) => setOffer({ ...offer, is_active: e.target.checked }) } />{" "} সক্রিয় </label> <button disabled={busy}>অফার সংরক্ষণ</button> </form> </section> <section className="admin-card"> <h2>অফারের তালিকা ({offers.length})</h2> {offers.map((o) => ( <div className="list-row" key={o.id}> <div> <strong>{o.title}</strong> <small> {o.description} · {o.is_active ? "সক্রিয়" : "বন্ধ"} </small> </div> <div className="actions"> <button className="secondary" onClick={() => { setOffer({ title: o.title || "", description: o.description || "", image_url: o.image_url || "", start_date: o.start_date || "", end_date: o.end_date || "", is_active: o.is_active !== false, }); setEditingOffer(o.id); window.scrollTo({ top: 0, behavior: "smooth" }); }} > এডিট </button> <button className="danger" onClick={() => deleteOffer(o.id)}> মুছুন </button> </div> </div> ))} </section> </>
      )}

      {tab === "orders" && (
        <section className="admin-card"> <div className="section-head"> <h2>কাস্টমার অর্ডার ({orders.length})</h2> <button className="secondary" onClick={refresh}> রিফ্রেশ </button> </div> {orders.length === 0 ? ( <p className="muted">এখনো কোনো অর্ডার নেই।</p> ) : ( orders.map((o) => ( <div className="list-row order-row" key={o.id}> <div> <strong> {o.product_name} × {o.quantity} </strong> <small> {o.customer_name} · {o.phone} {o.note ? ` · ${o.note}` : ""} </small> <small> {new Date(o.created_at).toLocaleString("bn-BD")} </small> </div> <select value={o.status || "নতুন"} onChange={(e) => updateOrder(o.id, e.target.value)} > <option>নতুন</option> <option>যোগাযোগ করা হয়েছে</option> <option>সম্পন্ন</option> <option>বাতিল</option> </select> </div> )) )} </section>
      )}

      {tab === "settings" && (
        <section className="admin-card"> <h2>ওয়েবসাইটের তথ্য</h2> <form className="admin-form" onSubmit={saveBusinessSettings}> <label> ফার্মেসির নাম <input value={settings.shop_name} onChange={(e) => setSettings({ ...settings, shop_name: e.target.value }) } /> </label> <label> মালিকের নাম <input value={settings.owner_name} onChange={(e) => setSettings({ ...settings, owner_name: e.target.value }) } /> </label> <label> ঠিকানা <input value={settings.address} onChange={(e) => setSettings({ ...settings, address: e.target.value }) } /> </label> <label> ফোন <input value={settings.phone} onChange={(e) => setSettings({ ...settings, phone: e.target.value }) } /> </label> <label> WhatsApp <input value={settings.whatsapp} onChange={(e) => setSettings({ ...settings, whatsapp: e.target.value }) } /> </label> <label> ইমেইল <input type="email" value={settings.email} onChange={(e) => setSettings({ ...settings, email: e.target.value }) } /> </label> <label> হোমপেজ শিরোনাম <input value={settings.hero_title_bn} onChange={(e) => setSettings({ ...settings, hero_title_bn: e.target.value }) } /> </label> <label> হোমপেজের বিবরণ <textarea value={settings.hero_text_bn} onChange={(e) => setSettings({ ...settings, hero_text_bn: e.target.value }) } /> </label> <button disabled={busy}>তথ্য সংরক্ষণ</button> </form> <p className="muted"> এই তথ্যগুলো Database-এ সংরক্ষিত হবে। সংরক্ষণের পর হোমপেজ রিফ্রেশ করলে দেখা যাবে। </p> </section>
      )}
      <footer className="admin-footer">
        <a href="/">← ওয়েবসাইটে ফিরে যান</a>
        <a href="/admin">Admin Dashboard</a>
      </footer>
    </main>
  );
}
