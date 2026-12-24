import { Street } from "./Street";

export function Opening() {
  return (
    <section aria-labelledby="hero-h" className="op">
      <div className="wrap op-copy">
        <p className="label op-in">Deal operations for real estate investment teams</p>
        <h1 id="hero-h" className="op-h op-in">One place to run every deal, from new lead to closing.</h1>
        <p className="op-sub op-in">ClarityOps builds your team one system that works with the CRM you already have. It sets up each new deal, gives everyone their tasks, and shows you what is due on every property. Live in 30 days.</p>
        <div className="op-cta op-in">
          <a href="#contact" className="btn btn-p"><span>Book a call</span></a>
          <a href="#what-it-does" className="tlink">See what it does</a>
        </div>
        <p className="fine op-in">Built for US teams of 3 to 15 people.</p>
      </div>
      <Street />
    </section>
  );
}
