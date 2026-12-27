import Link from "next/link";
import { getSite, getOffers } from "../lib/content";

export const dynamic = "force-dynamic";

const features = [
  ["💊", "ঔষধের তথ্য", "প্রয়োজনীয় পণ্যের তথ্য ও মূল্য দেখুন", "/products"],
  ["🎁", "বিশেষ অফার", "নতুন অফার ও ডিসকাউন্ট জানতে পারবেন", "#offers"],
  ["📞", "সহজ যোগাযোগ", "ফোন বা WhatsApp-এ যোগাযোগ করুন", "#contact"],
];

export default async function Home() {
  const [site, offers] = await Promise.all([getSite(), getOffers()]);
  const wa = String(site.whatsapp || "").replace(/\D/g, "").replace(/^0/, "880");

  return (
    <>
      <header>
        <div className="container">
          <nav>
            <div className="logo">{site.shop_name}</div>
            <div className="links">
              <a href="#home">হোম</a>
              <Link href="/products">পণ্য</Link>
              <a href="#offers">অফার</a>
              <a href="#contact">যোগাযোগ</a>
              <Link href="/admin">Admin</Link>
            </div>
          </nav>
        </div>
      </header>
      <main>
        <div className="hero" id="home">
          <div className="container">
            <h1>{site.hero_title}</h1>
            <p>{site.hero_text}</p>
            <Link className="btn" href="/products">পণ্য দেখুন ও অর্ডার করুন</Link>
          </div>
        </div>
        <section>
          <div className="container">
            <h2>আমাদের সেবাসমূহ</h2>
            <div className="products">
              {features.map(([icon, title, desc, href]) => (
                <a className="product" key={title} href={href}>
                  <h2>{icon}</h2>
                  <h3>{title}</h3>
                  <p>{desc}</p>
                </a>
              ))}
            </div>
          </div>
        </section>
        <section id="offers">
          <div className="container">
            <h2>বিশেষ অফার</h2>
            {offers.length === 0 ? (
              <p>এই মুহূর্তে কোনো অফার নেই।</p>
            ) : (
              <div className="products">
                {offers.map((o) => (
                  <article className="product" key={o.id}>
                    {o.image_url && <img className="pic" src={o.image_url} alt={o.title} />}
                    <h3>{o.title}</h3>
                    <p>{o.description}</p>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
        <section id="contact">
          <div className="container">
            <h2>যোগাযোগ</h2>
            <p>ফোন: {site.phone ? <a href={`tel:${site.phone}`}>{site.phone}</a> : "শীঘ্রই যুক্ত হবে"}</p>
            {wa && <p><a className="btn" href={`https://wa.me/${wa}`}>WhatsApp-এ লিখুন</a></p>}
            <p>ঠিকানা: {site.address || "শীঘ্রই যুক্ত হবে"}</p>
            {site.email && <p>ইমেইল: <a href={`mailto:${site.email}`}>{site.email}</a></p>}
          </div>
        </section>
      </main>
      <footer>© 2026 {site.shop_name}</footer>
    </>
  );
}
