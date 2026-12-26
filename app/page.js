import Link from "next/link";

const features = [
  { icon: "💊", title: "ঔষধের তথ্য", desc: "প্রয়োজনীয় পণ্যের তথ্য ও মূল্য দেখুন" },
  { icon: "🎁", title: "বিশেষ অফার", desc: "নতুন অফার ও ডিসকাউন্ট জানতে পারবেন" },
  { icon: "📞", title: "সহজ যোগাযোগ", desc: "ফোন বা WhatsApp-এ যোগাযোগ করুন" }
];

export default function Home() {
  return (
    <>
      <header>
        <div className="container">
          <nav>
            <div className="logo">MediTab</div>
            <div>
              <a href="#home">হোম</a>
              <a href="/products">পণ্য</a>
              <a href="#offers">অফার</a>
              <a href="#contact">যোগাযোগ</a>
            </div>
          </nav>
        </div>
      </header>

      <main>
        <div className="hero" id="home">
          <div className="container">
            <h1>আপনার বিশ্বস্ত ফার্মেসি</h1>
            <p>
              প্রয়োজনীয় ওষুধের তথ্য, পণ্যের মূল্য
              এবং বিশেষ অফার এখন এক জায়গায়।
            </p>
            <Link className="btn" href="/products">
              আমাদের পণ্য দেখুন
            </Link>
          </div>
        </div>

        <section>
          <div className="container">
            <h2>আমাদের সেবাসমূহ</h2>
            <div className="products">
              {features.map((item) => (
                <div className="product" key={item.title}>
                  <h2>{item.icon}</h2>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="offers">
          <div className="container">
            <h2>বিশেষ অফার</h2>
            <p>আমাদের নতুন অফারগুলো এখানে দেখতে পারবেন।</p>
          </div>
        </section>

        <section id="contact">
          <div className="container">
            <h2>যোগাযোগ</h2>
            <p>ফোন ও WhatsApp: শীঘ্রই যুক্ত হবে।</p>
            <p>ঠিকানা: শীঘ্রই যুক্ত হবে।</p>
          </div>
        </section>
      </main>

      <footer>
        © 2026 MediTab Pharmacy. All rights reserved.
      </footer>
    </>
  );
}
