import Link from "next/link";
import { supabase } from "../../lib/supabase";
import OrderForm from "./OrderForm";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, company, description, price, discount_percent, image_url")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  return (
    <main style={{ maxWidth: "1100px", margin: "auto", padding: "24px", fontFamily: "sans-serif" }}>
      <Link href="/" style={{ color: "#68eda9" }}>← হোম পেজে ফিরুন</Link>

      <h1 style={{ color: "#68eda9", marginTop: "24px" }}>আমাদের পণ্য</h1>

      {error ? (
        <p>পণ্য লোড করা যাচ্ছে না। পরে আবার চেষ্টা করুন।</p>
      ) : !products || products.length === 0 ? (
        <p>এখনো কোনো পণ্য যোগ করা হয়নি।</p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
          {products.map((product) => (
            <article key={product.id} style={{ border: "1px solid #d5e5dc", borderRadius: "12px", padding: "16px" }}>
              {product.image_url && (
                <img src={product.image_url} alt={product.name} style={{ width: "100%", height: "160px", objectFit: "contain" }} />
              )}
              <h2>{product.name}</h2>
              <p>{product.company || ""}</p>
              <p>{product.description || ""}</p>
              <strong>৳ {Number((product.price * (1 - (product.discount_percent || 0) / 100)).toFixed(2))}</strong>
              {product.discount_percent > 0 && <del style={{ marginLeft: 8 }}>৳ {product.price}</del>}
              {product.discount_percent > 0 && <p>ছাড়: {product.discount_percent}%</p>}
              <OrderForm productName={product.name} />
            </article>
          ))}
        </div>
      )}
    </main>
  );
}
