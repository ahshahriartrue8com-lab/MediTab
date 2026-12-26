"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

const blank = {
  name: "",
  company: "",
  description: "",
  price: "",
  discount_percent: "0",
  image_url: "",
  is_active: true,
};

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checking, setChecking] = useState(true);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(blank);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  async function verify(userSession) {
    setSession(userSession);
    if (!userSession) {
      setIsAdmin(false);
      setProducts([]);
      setChecking(false);
      return;
    }
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userSession.user.id)
      .eq("role", "admin")
      .maybeSingle();

    if (error || !data) {
      setIsAdmin(false);
      setMessage("এই অ্যাকাউন্টে Admin অনুমতি নেই।");
    } else {
      setIsAdmin(true);
      setMessage("");
      await loadProducts();
    }
    setChecking(false);
  }

  async function loadProducts() {
    const { data, error } = await supabase
      .from("products")
      .select(
        "id,name,company,description,price,discount_percent,image_url,is_active"
      )
      .order("created_at", { ascending: false });
    if (error) setMessage("পণ্য লোড হয়নি: " + error.message);
    else setProducts(data || []);
  }

  useEffect(() => {
    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (alive) verify(data.session);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        verify(newSession);
      }
    );
    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  async function login(e) {
    e.preventDefault();
    setMessage("লগইন হচ্ছে...");
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) setMessage("লগইন হয়নি: " + error.message);
    else await verify(data.session);
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setIsAdmin(false);
    setMessage("লগআউট হয়েছে।");
  }

  async function saveProduct(e) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const payload = {
      name: form.name.trim(),
      company: form.company.trim() || null,
      description: form.description.trim() || null,
      price: Number(form.price),
      discount_percent: Number(form.discount_percent || 0),
      image_url: form.image_url.trim() || null,
      is_active: Boolean(form.is_active),
    };
    if (
      !payload.name ||
      !Number.isFinite(payload.price) ||
      payload.price < 0 ||
      !Number.isFinite(payload.discount_percent) ||
      payload.discount_percent < 0 ||
      payload.discount_percent > 100
    ) {
      setMessage("নাম, সঠিক দাম এবং ০–১০০% ছাড় লিখুন।");
      setSaving(false);
      return;
    }
    const result = editingId
      ? await supabase.from("products").update(payload).eq("id", editingId)
      : await supabase.from("products").insert(payload);
    if (result.error) setMessage("সংরক্ষণ হয়নি: " + result.error.message);
    else {
      setMessage(editingId ? "পণ্য আপডেট হয়েছে।" : "নতুন পণ্য যোগ হয়েছে।");
      setForm(blank);
      setEditingId(null);
      await loadProducts();
    }
    setSaving(false);
  }

  function editProduct(p) {
    setEditingId(p.id);
    setForm({
      name: p.name || "",
      company: p.company || "",
      description: p.description || "",
      price: String(p.price ?? ""),
      discount_percent: String(p.discount_percent ?? 0),
      image_url: p.image_url || "",
      is_active: p.is_active !== false,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteProduct(id) {
    if (!window.confirm("এই পণ্যটি মুছে ফেলতে চান?")) return;
    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) setMessage("মুছতে সমস্যা হয়েছে: " + error.message);
    else {
      setMessage("পণ্য মুছে ফেলা হয়েছে।");
      await loadProducts();
    }
  }

  if (checking) return <main style={styles.wrap}>Admin যাচাই হচ্ছে...</main>;

  if (!session)
    return (
      <main style={styles.wrap}> <section style={styles.panel}> <h1 style={styles.heading}>MediTab Admin</h1> <p>শুধু অনুমোদিত Admin অ্যাকাউন্ট দিয়ে প্রবেশ করুন।</p> <form onSubmit={login} style={styles.form}> <label> ইমেইল <input style={styles.input} type="email" value={email} onChange={(e) => setEmail(e.target.value)} required /> </label> <label> পাসওয়ার্ড <input style={styles.input} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required /> </label> <button style={styles.button}>লগইন</button> </form> {message && <p role="status">{message}</p>} <a href="/" style={styles.link}> ← ওয়েবসাইটে ফিরে যান </a> </section> </main>
    );

  if (!isAdmin)
    return (
      <main style={styles.wrap}> <section style={styles.panel}> <h1 style={styles.heading}>Admin অনুমতি নেই</h1> <p>{message || "এই অ্যাকাউন্টটি Admin হিসেবে অনুমোদিত নয়।"}</p> <button style={styles.button} onClick={logout}> লগআউট </button> </section> </main>
    );

  return (
    <main style={styles.wrap}> <header style={styles.top}> <div> <h1 style={styles.heading}>MediTab Admin Panel</h1> <p>{session.user.email}</p> </div> <button style={styles.secondary} onClick={logout}> লগআউট </button> </header> <section style={styles.panel}> <h2>{editingId ? "পণ্য সম্পাদনা" : "নতুন পণ্য যোগ করুন"}</h2> <form onSubmit={saveProduct} style={styles.form}> <label> পণ্যের নাম * <input style={styles.input} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /> </label> <label> কোম্পানি <input style={styles.input} value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} /> </label> <label> বিবরণ <input style={styles.input} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value }) } /> </label> <label> দাম (৳) * <input style={styles.input} type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required /> </label> <label> ছাড় (%) <input style={styles.input} type="number" min="0" max="100" step="0.01" value={form.discount_percent} onChange={(e) => setForm({ ...form, discount_percent: e.target.value }) } /> </label> <label> ছবির URL <input style={styles.input} type="url" value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} placeholder="https://..." /> </label> <label style={styles.check}> <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked }) } />{" "} ওয়েবসাইটে দেখাবে </label> <div style={styles.actions}> <button style={styles.button} disabled={saving}> {saving ? "সংরক্ষণ হচ্ছে..." : editingId ? "আপডেট করুন" : "পণ্য যোগ করুন"} </button> {editingId && ( <button type="button" style={styles.secondary} onClick={() => { setEditingId(null); setForm(blank); }} > বাতিল </button> )} </div> </form> {message && <p role="status">{message}</p>} </section> <section style={styles.panel}> <div style={styles.row}> <h2>পণ্যের তালিকা ({products.length})</h2> <button style={styles.secondary} onClick={loadProducts}> রিফ্রেশ </button> </div> {products.length === 0 ? ( <p>এখনো কোনো পণ্য নেই।</p> ) : ( products.map((p) => ( <article key={p.id} style={styles.item}> <div> <strong>{p.name}</strong> <div> {p.company || ""} · ৳ {p.price} ·{" "} {p.is_active ? "সক্রিয়" : "লুকানো"} </div> </div> <div style={styles.actions}> <button style={styles.secondary} onClick={() => editProduct(p)}> এডিট </button> <button style={styles.danger} onClick={() => deleteProduct(p.id)} > মুছুন </button> </div> </article> )) )} </section> <a href="/" style={styles.link}> ← ওয়েবসাইটে ফিরে যান </a> </main>
  );
}

const styles = {
  wrap: {
    maxWidth: 900,
    margin: "0 auto",
    padding: "24px 16px",
    fontFamily: "Arial,sans-serif",
    color: "#173b2d",
  },
  panel: {
    background: "#fff",
    border: "1px solid #d8e7df",
    borderRadius: 14,
    padding: 20,
    marginBottom: 18,
    boxShadow: "0 4px 18px #1233",
  },
  heading: { color: "#075b43", margin: "0 0 8px" },
  form: { display: "grid", gap: 13 },
  input: {
    display: "block",
    width: "100%",
    boxSizing: "border-box",
    padding: 12,
    border: "1px solid #b8cfc2",
    borderRadius: 8,
    marginTop: 5,
    fontSize: 16,
  },
  button: {
    background: "#087f5b",
    color: "white",
    border: 0,
    borderRadius: 8,
    padding: "12px 18px",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
  },
  secondary: {
    background: "#e8f3ed",
    color: "#075b43",
    border: "1px solid #b8d5c5",
    borderRadius: 8,
    padding: "9px 13px",
    cursor: "pointer",
  },
  danger: {
    background: "#fff0f0",
    color: "#a22",
    border: "1px solid #e8baba",
    borderRadius: 8,
    padding: "9px 13px",
    cursor: "pointer",
  },
  check: { display: "flex", alignItems: "center", gap: 8 },
  actions: { display: "flex", gap: 8, flexWrap: "wrap" },
  row: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
  },
  item: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    padding: "13px 0",
    borderTop: "1px solid #e2eee7",
    flexWrap: "wrap",
  },
  top: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
    marginBottom: 18,
    flexWrap: "wrap",
  },
  link: { display: "inline-block", color: "#087f5b", margin: "12px 0" },
};
