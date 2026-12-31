import Image from "next/image";
import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Lift } from "@/components/Lift";
import { Bar } from "@/components/walk/Bar";
import { Change } from "@/components/walk/Change";
import { Check } from "@/components/walk/Check";
import { Hero } from "@/components/walk/Hero";
import { Journey } from "@/components/walk/Journey";
import { Parade } from "@/components/walk/Parade";
import { founder, price, proof } from "@/content/home";
import "./walk.css";

const social = [["Instagram", "https://www.instagram.com/hamza.clarityops/"], ["YouTube", "https://www.youtube.com/@hamza.clarityops"], ["LinkedIn", "https://www.linkedin.com/in/hamza-marzak-347921231/"], ["Tools", "/tools"]];

/* Every house is a deal. Stuck ones sit, sorted ones walk. The words live in content/home.ts. */
export default function Home() {
  return (
    <div className="wk">
      <Lift />
      <Bar />
      <main>
        <Hero />
        <Change />
        <Journey />
        <Check />

        <section id="results" aria-labelledby="proof-h" className="proof">
          <div className="inner">
            <h2 id="proof-h">{proof.title}</h2>
            <dl>{proof.promises.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
            <p className="say">{proof.countTitle}</p>
            <ol className="counts">{proof.counts.map((c) => <li key={c}>{c}</li>)}</ol>
            {price && <p className="price">{price}</p>}
          </div>
        </section>

        <section id="studio" aria-labelledby="who-h" className="who">
          <div className="who-pic"><Image src="/studio/hamza-marzak.jpg" alt="Hamza Marzak, founder of ClarityOps." fill sizes="(min-width: 900px) 40vw, 90vw" /></div>
          <div className="who-text">
            <h2 id="who-h">{founder.title}</h2>
            <p>{founder.text}</p>
            <p className="who-not">{founder.not}</p>
          </div>
        </section>

        <div className="ask"><Faq /></div>
        <div className="book"><Contact /></div>
      </main>
      <footer className="end">
        <Parade />
        <div className="end-row">
          <p>© 2026 ClarityOps SARL</p>
          <ul>{social.map(([l, h]) => <li key={h}><a href={h}>{l}</a></li>)}</ul>
        </div>
      </footer>
    </div>
  );
}
