import type { Viewport } from "next";
import Image from "next/image";
import { Contact } from "@/components/Contact";
import { Faq } from "@/components/Faq";
import { Lift } from "@/components/Lift";
import { House } from "@/components/house/House";
import { Art } from "@/components/paper/Art";
import { Foot } from "@/components/paper/Foot";
import { Stages } from "@/components/paper/Stages";
import { Top } from "@/components/paper/Top";
import { change, founder, hero, list, price, proof, steps } from "@/content/home";
import { geist } from "./paper";
import "./paper.css";

export const viewport: Viewport = { themeColor: "#eae1d5", colorScheme: "light" };

/* Warm paper and ink. Thin grey is how it goes today, bold ink is how it goes with us. The words live in content/home.ts. */
export default function Home() {
  const daily = steps[3];
  return (
    <div className={`op ${geist.variable}`}>
      <Lift />
      <Top />
      <main>
        <div className="hero">
          <div className="say">
            <p className="who">{hero.who}</p>
            <h1><span>{hero.title[0]}</span> <b>{hero.title[1]}</b></h1>
            <p className="what">{hero.what}</p>
            <a href="#contact" className="go">{hero.cta}</a>
            <small>{hero.fine}</small>
          </div>
          <House />
        </div>

        <section id="what-changes" aria-labelledby="change-h" className="change in">
          <div className="change-top">
            <h2 id="change-h">{change.title}</h2>
            <Art name="phone" wide={[2200, 1100]} w={2200} h={1467} sizes="(min-width: 900px) 56vw, 100vw" alt="An old desk phone with the handset off the hook, drawn in ink." />
          </div>
          <table>
            <thead><tr><th scope="col">{change.before}</th><th scope="col">{change.after}</th></tr></thead>
            <tbody>{change.rows.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
          </table>
        </section>

        <section id="how-it-works" aria-labelledby="how-h" className="how in">
          <h2 id="how-h">How it works</h2>
          <p>{hero.ai}</p>
          <Stages />
        </section>

        <section aria-labelledby="daily-h" className="daily in">
          <h2 id="daily-h"><span>{daily.when}</span> <b>{daily.title}</b></h2>
          <p>{daily.text}</p>
          <table>
            <caption>{list.note}</caption>
            <thead><tr>{list.heads.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
            <tbody>{list.rows.map((r) => <tr key={r[0]}>{r.map((c, i) => <td key={c} data-h={list.heads[i]}>{c}</td>)}</tr>)}</tbody>
          </table>
        </section>

        <section id="results" aria-labelledby="proof-h" className="proof in">
          <h2 id="proof-h">{proof.title}</h2>
          <dl>{proof.promises.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
          <div className="count">
            <p>{proof.countTitle}</p>
            <ul>{proof.counts.map((c) => <li key={c}>{c}</li>)}</ul>
          </div>
          {price && <p className="price">{price}</p>}
        </section>

        <section id="studio" aria-labelledby="who-h" className="me in">
          <Image src="/studio/hamza-round.jpg" alt="Hamza Marzak, founder of ClarityOps." width={1030} height={1030} quality={85} sizes="(min-width: 900px) 26rem, 60vw" />
          <div>
            <h2 id="who-h">{founder.title}</h2>
            <p>{founder.text}</p>
            <p>{founder.not}</p>
          </div>
        </section>

        <Faq />
        <div className="book"><Contact /></div>
        <Art className="street" name="street" wide={[3600, 1800]} w={3600} h={830} sizes="(min-width: 900px) 100vw, 230vw" alt="Five ordinary American houses side by side, drawn in ink." />
      </main>
      <Foot />
    </div>
  );
}
