"use client";
import { useState } from "react";
import { calc } from "@/content/home";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

/* Counts money already spent. It never estimates what could come back. */
export function NotNow() {
  const [sellers, setSellers] = useState(100);
  const [cost, setCost] = useState(100);
  return (
    <section aria-labelledby="calc-h" className="dc-sec wrap nn">
      <div>
        <h2 id="calc-h" className="mid">{calc.title}</h2>
        <p className="lead">{calc.text}</p>
      </div>
      <div className="nn-card">
        <label><span>Sellers who said “not now”<b>{sellers}</b></span>
          <input type="range" min={10} max={500} step={10} value={sellers} onChange={(e) => setSellers(+e.target.value)} style={{ "--p": `${((sellers - 10) / 490) * 100}%` } as React.CSSProperties} /></label>
        <label><span>What each lead cost you<b>{usd.format(cost)}</b></span>
          <input type="range" min={10} max={500} step={10} value={cost} onChange={(e) => setCost(+e.target.value)} style={{ "--p": `${((cost - 10) / 490) * 100}%` } as React.CSSProperties} /></label>
        <p className="nn-out"><output>{usd.format(sellers * cost)}</output>{calc.result}</p>
        <p className="nn-fine">{calc.fine}</p>
      </div>
    </section>
  );
}
