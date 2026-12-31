import Image from "next/image";
import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Lift } from "@/components/Lift";
import { Bar } from "@/components/home/Bar";
import { End } from "@/components/home/End";
import { Leads } from "@/components/home/Leads";
import { change, founder, hero, price, proof, steps } from "@/content/home";
import "./home.css";

/* A serious page: real photos, scattered leads turned into one list, plain words. The words live in content/home.ts. */
export default function Home() {
  return (
    <div className="hm">
      <Lift />
      <Bar />
      <main>
        <div className="hero">
          <div className="hero-copy">
            <h1>{hero.title.map((t) => <span key={t}>{t}</span>)}</h1>
            <p>{hero.text}</p>
            <a href="#contact" className="go">{hero.cta}</a>
            <small>{hero.fine}</small>
          </div>
          <div className="hero-pic"><Image src="/photos/visit.jpg" alt="A man with a tablet standing outside a house." fill priority quality={85} sizes="(min-width: 900px) 76vw, 125vw" /></div>
          <Leads />
        </div>

        <section id="what-changes" aria-labelledby="change-h" className="change inner">
          <div className="pic"><Image src="/photos/phone.jpg" alt="A man with grey hair on the phone at a desk." fill quality={85} sizes="(min-width: 900px) 45vw, 100vw" /></div>
          <div>
            <h2 id="change-h">{change.title}</h2>
            <table>
              <thead><tr><th scope="col">{change.before}</th><th scope="col">{change.after}</th></tr></thead>
              <tbody>{change.rows.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
            </table>
          </div>
        </section>

        <section id="how-it-works" aria-labelledby="how-h" className="how">
          <div className="inner how-in">
            <div>
              <h2 id="how-h">How it works</h2>
              <ol>{steps.map((s) => <li key={s.when}><b>{s.when}</b><div><h3>{s.title}</h3><p>{s.text}</p></div></li>)}</ol>
            </div>
            <div className="pic"><Image src="/photos/porch.jpg" alt="A man walking through the front door of a house." fill quality={85} sizes="(min-width: 900px) 60vw, 130vw" /></div>
          </div>
        </section>

        <section id="results" aria-labelledby="proof-h" className="proof inner">
          <h2 id="proof-h">{proof.title}</h2>
          <dl>{proof.promises.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
          <div className="count">
            <p>{proof.countTitle}</p>
            <ol>{proof.counts.map((c) => <li key={c}>{c}</li>)}</ol>
          </div>
          {price && <p className="price">{price}</p>}
        </section>

        <section id="studio" aria-labelledby="who-h" className="who inner">
          <Image src="/studio/hamza-round.jpg" alt="Hamza Marzak, founder of ClarityOps." width={1030} height={1030} quality={85} sizes="(min-width: 900px) 24rem, 60vw" />
          <div>
            <h2 id="who-h">{founder.title}</h2>
            <p>{founder.text}</p>
            <p>{founder.not}</p>
          </div>
        </section>

        <div className="ask"><Faq /></div>
        <div className="book">
          <Contact />
        </div>
      </main>
      <End />
    </div>
  );
}
