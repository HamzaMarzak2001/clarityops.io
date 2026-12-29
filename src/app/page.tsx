import Image from "next/image";
import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Lift } from "@/components/Lift";
import { Nav } from "@/components/Nav";
import { BoardAges } from "@/components/night/BoardAges";
import { Flight } from "@/components/night/Flight";
import { HouseTest } from "@/components/night/HouseTest";
import { Loop } from "@/components/night/Loop";
import { NotNow } from "@/components/night/NotNow";
import { Rise } from "@/components/night/Rise";
import { Street } from "@/components/night/Street";
import { count, diy, fit, founder, problem } from "@/content/home";
import "./night.css";

const loops = ["mail", "stamp", "months"];

/* One street from night to morning. Dark houses are deals with no next step. The words live in content/home.ts. */
export default function Home() {
  return (
    <div className="ns">
      <Lift />
      <Nav />
      <main>
        <Street />

        <section aria-labelledby="problem-h" className="pr">
          <div className="wrap"><Rise><h2 id="problem-h" className="big">{problem.title} <span className="lime">{problem.accent}</span></h2></Rise></div>
          <ul className="pr-row">
            {problem.lines.map((l, i) => <li key={l}><Loop name={loops[i]} /><p>{l}</p></li>)}
          </ul>
          <p className="wrap lead pr-end">{problem.close}</p>
        </section>

        <HouseTest />
        <Flight />

        <div className="paper-run day">
          <NotNow />

          <section aria-labelledby="diy-h" className="wrap di">
            <Rise><h2 id="diy-h" className="big">{diy.title} <span className="mark">{diy.accent}</span></h2></Rise>
            <div className="di-two"><BoardAges /><p className="lead">{diy.text}</p></div>
            <table className="dy">
              <thead><tr><th scope="col">Today</th><th scope="col">With ClarityOps</th></tr></thead>
              <tbody>{diy.rows.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
            </table>
          </section>

          <section aria-labelledby="count-h" className="wrap ct">
            <div>
              <h2 id="count-h" className="mid">{count.title}</h2>
              <p className="lead">{count.text}</p>
            </div>
            <ul>{count.items.map((c, i) => <li key={c}><span className={`ct-i ct-${i}`} aria-hidden>{Array.from({ length: 5 }, (_, k) => <i key={k} style={{ "--k": k } as React.CSSProperties} />)}</span>{c}</li>)}</ul>
          </section>
        </div>

        <section id="studio" aria-labelledby="studio-h" className="fo">
          <div className="fo-photo"><Image src="/studio/hamza-marzak.jpg" alt="Hamza Marzak in profile, in front of a lime halo." fill sizes="(min-width: 900px) 50vw, 100vw" /></div>
          <div className="fo-text">
            <h2 id="studio-h" className="mid">{founder.title} <span className="lime">{founder.accent}</span></h2>
            <p className="lead">{founder.text}</p>
            <p className="fo-offer">{founder.offer}</p>
          </div>
        </section>

        <div className="paper-run white-run day day-end">
          <section aria-label="Who it is for" className="wrap fi">
            {[fit.yes, fit.no].map((f, i) => (
              <div key={f.title} className={i ? "fi-no" : "fi-yes"}>
                <h2>{f.title}</h2>
                <ul>{f.items.map((x) => <li key={x}>{x}</li>)}</ul>
              </div>
            ))}
          </section>
          <Faq />
          <Contact />
        </div>
      </main>
      <Footer />
    </div>
  );
}
