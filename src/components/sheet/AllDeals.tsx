"use client";
import { useState } from "react";
import { others, stages, tasks, workday } from "@/content/sheet";
import { show, useDeal } from "./deal";

/* Every deal the sample team has open. The first row is the deal on the opening sheet, so it moves when that one does. */
export function AllDeals() {
  const { deal, now, stage, closed } = useDeal();
  const [only, setOnly] = useState(false);
  const rows = [
    { address: deal.address, stage, task: closed ? "Nothing left to do" : tasks[now].t, who: closed ? "" : tasks[now].who, today: !closed, due: "", first: true },
    ...others.map((o) => ({ ...o, today: o.in === 0, due: deal.opened ? show(workday(new Date(), o.in)) : "", first: false })),
  ];
  const today = rows.filter((r) => r.today).length;
  return (
    <section aria-labelledby="all-h" className="sh-sec">
      <div className="sh-head">
        <h2 id="all-h">Open one page and see every deal.</h2>
        <p>Its stage, what is due, and who has it. Nobody has to ask.</p>
      </div>
      <div className="sh-pick" role="group" aria-label="Show">
        <button type="button" aria-pressed={!only} onClick={() => setOnly(false)}>All deals, {rows.length}</button>
        <button type="button" aria-pressed={only} onClick={() => setOnly(true)}>Due today, {today}</button>
      </div>
      <table className="sh-all">
        <thead><tr><th scope="col">Property</th><th scope="col">Stage</th><th scope="col">Next task</th><th scope="col">Who</th><th scope="col">Due</th></tr></thead>
        <tbody>
          {rows.filter((r) => !only || r.today).map((r) => (
            <tr key={r.first ? "first" : r.address} data-first={r.first ? "" : undefined}>
              <th scope="row">{r.address}</th>
              <td>{stages[r.stage]}</td>
              <td>{r.task}</td>
              <td>{r.who}</td>
              <td><b className={r.today ? "is-today" : undefined}>{r.today ? "Today" : r.due}</b></td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="sh-foot"><span>{deal.own ? "Your deal is the first row." : "The first row is the deal from the top of the page."}</span><span>Shown with sample data.</span></p>
    </section>
  );
}
