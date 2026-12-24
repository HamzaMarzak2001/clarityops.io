"use client";
import { useState } from "react";

const fit = ["You buy houses off-market in the US.", "You are 3 to 15 people.", "You already pay for leads and have several deals open."];
const not = ["You work alone.", "You are still looking for your first deals.", "You want someone to find leads, text or cold call for you."];

export function Fit() {
  const [on, setOn] = useState([false, false, false]);
  const n = on.filter(Boolean).length;
  return (
    <section aria-labelledby="fit-h" className="sh-sec">
      <div className="sh-head">
        <h2 id="fit-h">Is this for your team?</h2>
        <p aria-live="polite">{n === 3 ? <a href="#contact">It is. Book a call.</a> : n ? `${n} of 3 so far.` : "Tick what is true for you."}</p>
      </div>
      <div className="sh-two">
        <div className="sh-pad">
          <h3>A good fit</h3>
          <ul className="sh-fit">{fit.map((t, i) => <li key={t}><label><input type="checkbox" checked={on[i]} onChange={(e) => setOn((o) => o.map((v, k) => (k === i ? e.target.checked : v)))} />{t}</label></li>)}</ul>
        </div>
        <div className="sh-pad">
          <h3>Not a fit yet</h3>
          <ul className="sh-fit">{not.map((t) => <li key={t}>{t}</li>)}</ul>
        </div>
      </div>
    </section>
  );
}
