
const products = [
  { name: "Demo Product 1", company: "Company Name", price: "৳ 100" },
  { name: "Demo Product 2", company: "Company Name", price: "৳ 150" },
  { name: "Demo Product 3", company: "Company Name", price: "৳ 200" }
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
              <a href="#products">পণ্য</a>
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
              MediTab-এ স্বাগতম। প্রয়োজনীয় ওষুধের তথ্য,
              পণ্যের মূল্য এবং বিশেষ অফার এক জায়গায়।
            </p>
            <a className="btn" href="#products">
              পণ্য দেখুন
            </a>
          </div>
        </div>

        <section id="products">
          <div className="container">
            <h2>জনপ্রিয় পণ্য</h2>
            <div className="products">
              {products.map((product, index) => (
                <div className="product" key={index}>
                  <h3>{product.name}</h3>
                  <p>{product.company}</p>
                  <p>{product.price}</p>
                  <a
                    className="btn"
                    href="https://wa.me/"
                  >
                    অর্ডার করুন
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="offers">
          <div className="container">
            <h2>বিশেষ অফার</h2>
            <p>আমাদের নতুন অফার ও বিজ্ঞাপন শীঘ্রই এখানে প্রকাশিত হবে।</p>
          </div>
        </section>

        <section id="contact">
          <div className="container">
            <h2>যোগাযোগ</h2>
            <p>ফোন ও WhatsApp: আপনার নম্বর এখানে যোগ হবে।</p>
            <p>ঠিকানা: আপনার ফার্মেসির ঠিকানা এখানে যোগ হবে।</p>
          </div>
        </section>
      </main>

      <footer>
        © 2026 MediTab Pharmacy. All rights reserved.
      </footer>
    </>
  );
}
