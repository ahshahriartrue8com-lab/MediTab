"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function OrderForm({ productName }) {
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = Object.fromEntries(new FormData(form));
    setBusy(true);
    const { error } = await supabase.from("order_requests").insert({
      product_name: productName,
      quantity: Number(f.quantity),
      customer_name: f.customer_name.trim(),
      phone: f.phone.trim(),
      note: f.note.trim(),
    });
    setBusy(false);
    if (error) return setStatus("অর্ডার পাঠানো যায়নি। অনুগ্রহ করে ফোনে যোগাযোগ করুন।");
    form.reset();
    setStatus("অর্ডার পাঠানো হয়েছে। আমরা ফোন করে নিশ্চিত করব।");
  };

  return (
    <details className="order">
      <summary>অর্ডার করুন</summary>
      <form onSubmit={submit}>
        <input name="customer_name" minLength={2} maxLength={100} placeholder="আপনার নাম" aria-label="আপনার নাম" required />
        <input name="phone" type="tel" minLength={8} maxLength={20} placeholder="ফোন নম্বর" aria-label="ফোন নম্বর" required />
        <input name="quantity" type="number" min="1" max="100" defaultValue="1" aria-label="পরিমাণ" required />
        <input name="note" placeholder="ঠিকানা বা মন্তব্য" aria-label="ঠিকানা বা মন্তব্য" />
        <button disabled={busy}>{busy ? "পাঠানো হচ্ছে..." : "অর্ডার পাঠান"}</button>
      </form>
      <p role="status">{status}</p>
    </details>
  );
}
