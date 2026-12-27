import Link from "next/link";

const features = [
  {
    icon: "ЁЯТК",
    title: "ржФрж╖ржзрзЗрж░ рждржерзНржп",
    desc: "ржкрзНрж░рзЯрзЛржЬржирзАрзЯ ржкржгрзНржпрзЗрж░ рждржерзНржп ржУ ржорзВрж▓рзНржп ржжрзЗржЦрзБржи",
  },
  {
    icon: "ЁЯОБ",
    title: "ржмрж┐рж╢рзЗрж╖ ржЕржлрж╛рж░",
    desc: "ржирждрзБржи ржЕржлрж╛рж░ ржУ ржбрж┐рж╕ржХрж╛ржЙржирзНржЯ ржЬрж╛ржирждрзЗ ржкрж╛рж░ржмрзЗржи",
  },
  {
    icon: "ЁЯУЮ",
    title: "рж╕рж╣ржЬ ржпрзЛржЧрж╛ржпрзЛржЧ",
    desc: "ржлрзЛржи ржмрж╛ WhatsApp-ржП ржпрзЛржЧрж╛ржпрзЛржЧ ржХрж░рзБржи",
  },
];

export default function Home() {
  return (
    <> <header> <div className="container"> <nav> <div className="logo">MediTab</div> <div> <a href="#home">рж╣рзЛржо</a> <a href="/products">ржкржгрзНржп</a> <a href="#offers">ржЕржлрж╛рж░</a> <a href="#contact">ржпрзЛржЧрж╛ржпрзЛржЧ</a> <Link href="/admin">Admin Dashboard</Link> </div> </nav> </div> </header> <main> <div className="hero" id="home"> <div className="container"> <h1> ржЖржкржирж╛рж░ ржмрж┐рж╢рзНржмрж╕рзНржд ржлрж╛рж░рзНржорзЗрж╕рж┐ </h1> <p> ржкрзНрж░рзЯрзЛржЬржирзАрзЯ ржУрж╖рзБржзрзЗрж░ рждржерзНржп, ржкржгрзНржпрзЗрж░ ржорзВрж▓рзНржп ржПржмржВ ржмрж┐рж╢рзЗрж╖ ржЕржлрж╛рж░ ржПржЦржи ржПржХ ржЬрж╛рзЯржЧрж╛рзЯред </p> <Link className="btn" href="/products"> ржЖржорж╛ржжрзЗрж░ ржкржгрзНржп ржжрзЗржЦрзБржи </Link> </div> </div> <section> <div className="container"> <h2>ржЖржорж╛ржжрзЗрж░ рж╕рзЗржмрж╛рж╕ржорзВрж╣</h2> <div className="products"> {features.map((item) => ( <div className="product" key={item.title}> <h2>{item.icon}</h2> <h3>{item.title}</h3> <p>{item.desc}</p> </div> ))} </div> </div> </section> <section id="offers"> <div className="container"> <h2>ржмрж┐рж╢рзЗрж╖ ржЕржлрж╛рж░</h2> <p> ржЖржорж╛ржжрзЗрж░ ржирждрзБржи ржЕржлрж╛рж░ржЧрзБрж▓рзЛ ржПржЦрж╛ржирзЗ ржжрзЗржЦрждрзЗ ржкрж╛рж░ржмрзЗржиред </p> </div> </section> <section id="contact"> <div className="container"> <h2>ржпрзЛржЧрж╛ржпрзЛржЧ</h2> <p> ржлрзЛржи ржУ WhatsApp: рж╢рзАржШрзНрж░ржЗ ржпрзБржХрзНржд рж╣ржмрзЗред </p> <p> ржарж┐ржХрж╛ржирж╛: рж╢рзАржШрзНрж░ржЗ ржпрзБржХрзНржд рж╣ржмрзЗред </p> </div> </section> </main> <footer>┬й 2026 MediTab Pharmacy. All rights reserved.</footer> </>
  );
}
