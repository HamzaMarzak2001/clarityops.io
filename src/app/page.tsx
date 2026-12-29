import Image from "next/image";
import { Contact } from "@/components/Contact";
import { Blur } from "@/components/deal/Blur";
import { Board } from "@/components/deal/Board";
import { FiveQuestions } from "@/components/deal/FiveQuestions";
import { NotNow } from "@/components/deal/NotNow";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Lift } from "@/components/Lift";
import { Nav } from "@/components/Nav";
import { check, count, diy, fit, founder, hero, problem, steps } from "@/content/home";
import "./deal.css";

/* The offer, told by its deadlines: day 7, day 14, day 30, daily. The words live in content/home.ts. */
export default function Home() {
  return (
    <div className="dc">
      <Lift />
      <Nav />
      <main>
        <section aria-labelledby="hero-h" className="wrap hr">
          <p className="hr-who">{hero.who}</p>
          <h1 id="hero-h" className="huge">
            {hero.lines.map((l) => <span key={l}>{l} </span>)}
            <span className="lime">{hero.accent}</span>
          </h1>
          <div className="hr-low">
            <p className="lead">{hero.text}</p>
            <div>
              <div className="hr-cta">
                <a href="#contact" className="pill pill-l">{hero.cta}</a>
                <a href="#five-deal-test" className="pill pill-w">Try it yourself</a>
              </div>
              <p className="hr-fine">{hero.fine}</p>
            </div>
          </div>
          <Board />
        </section>

        <section aria-labelledby="problem-h" className="dc-sec wrap">
          <Blur><h2 id="problem-h" className="big">{problem.title} <span className="lime">{problem.accent}</span></h2></Blur>
          <ul className="pb">{problem.lines.map((l) => <li key={l}>{l}</li>)}</ul>
          <p className="lead pb-end">{problem.close}</p>
        </section>

        <FiveQuestions />

        <section id="how-it-works" aria-labelledby="how-h" className="dc-sec">
          <div className="wrap"><Blur><h2 id="how-h" className="big">Dates you can <span className="lime">hold us to.</span></h2></Blur></div>
          <ol className="st">
            {steps.map((s, i) => (
              <li key={s.when} className="st-card" style={{ "--n": i } as React.CSSProperties}>
                <div className="st-top">
                  <p className="st-when">{s.when}</p>
                  {i === steps.length - 1 && (
                    <figure className="ck">
                      <p className="ck-deal">{check.deal}<span>{check.why}</span></p>
                      <blockquote>{check.message}</blockquote>
                      <figcaption>{check.note}</figcaption>
                    </figure>
                  )}
                </div>
                <div className="st-body">
                  <h3 className="mid">{s.title}</h3>
                  <div>
                    <p>{s.text}</p>
                    <p className="st-promise">{s.promise}</p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
          <p className="wrap st-fine">The days count from when we have your access and your list of open deals.</p>
        </section>

        <NotNow />

        <section aria-labelledby="diy-h" className="dc-sec wrap">
          <Blur><h2 id="diy-h" className="big">{diy.title} <span className="lime">{diy.accent}</span></h2></Blur>
          <p className="lead dy-text">{diy.text}</p>
          <table className="dy">
            <thead><tr><th scope="col">Today</th><th scope="col">With ClarityOps</th></tr></thead>
            <tbody>{diy.rows.map(([a, b]) => <tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody>
          </table>
        </section>

        <section aria-labelledby="count-h" className="dc-sec wrap ct">
          <div>
            <h2 id="count-h" className="mid">{count.title}</h2>
            <p className="lead">{count.text}</p>
          </div>
          <ul>{count.items.map((c) => <li key={c}>{c}</li>)}</ul>
        </section>

        <section id="studio" aria-labelledby="studio-h" className="fo">
          <div className="fo-photo"><Image src="/studio/hamza-marzak.jpg" alt="Hamza Marzak in profile, in front of a lime halo." fill sizes="(min-width: 900px) 50vw, 100vw" /></div>
          <div className="fo-text">
            <h2 id="studio-h" className="mid">{founder.title} <span className="lime">{founder.accent}</span></h2>
            <p className="lead">{founder.text}</p>
            <p className="fo-offer">{founder.offer}</p>
          </div>
        </section>

        <section aria-label="Who it is for" className="dc-sec wrap fi">
          {[fit.yes, fit.no].map((f, i) => (
            <div key={f.title} className={i ? "fi-no" : "fi-yes"}>
              <h2>{f.title}</h2>
              <ul>{f.items.map((x) => <li key={x}>{x}</li>)}</ul>
            </div>
          ))}
        </section>

        <div className="paper-run white-run dc-end">
          <Faq />
          <Contact />
        </div>
      </main>
      <Footer />
    </div>
  );
}
