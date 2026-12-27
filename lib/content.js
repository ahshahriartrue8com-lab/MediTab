import { supabase } from "./supabase";

const DEFAULTS = {
  shop_name: "MediTab Pharmacy",
  hero_title: "আপনার বিশ্বস্ত ফার্মেসি",
  hero_text: "প্রয়োজনীয় ওষুধের তথ্য, পণ্যের মূল্য এবং বিশেষ অফার এখন এক জায়গায়।",
};

export async function getSite() {
  const { data } = await supabase.from("site_content").select("*");
  const business = data?.find((r) => r.section_key === "business");
  const home = data?.find((r) => r.section_key === "homepage");
  let details = {};
  try {
    const c = business?.content_bn;
    details = (typeof c === "string" ? JSON.parse(c) : c) || {};
  } catch {}
  return {
    ...details,
    shop_name: business?.title_bn || DEFAULTS.shop_name,
    hero_title: home?.title_bn || DEFAULTS.hero_title,
    hero_text: home?.content_bn || DEFAULTS.hero_text,
  };
}

export async function getOffers() {
  const { data } = await supabase.from("offers").select("*").eq("is_active", true);
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });
  return (data || []).filter(
    (o) => (!o.start_date || o.start_date <= today) && (!o.end_date || o.end_date >= today)
  );
}
