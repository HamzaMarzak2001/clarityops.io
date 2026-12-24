"use client";
import { useState } from "react";
import { deals, stages } from "@/content/deals";

export function Board() {
  const [today, setToday] = useState(false);
  const rows = today ? deals.filter((d) => d.today) : deals;
  return (
    <section aria-labelledby="board-h" className="sec">
      <div className="wrap">
        <div className="grid12 gap-y-6">
          <h2 id="board-h" className="d col-span-12 lg:col-span-8">Open one page and see every deal.</h2>
          <p className="body-l col-span-12 self-end text-muted lg:col-span-4">Its stage, what is due, and who has it. Nobody has to ask.</p>
        </div>
        <div className="bd">
          <div className="bd-bar">
            <p>Deals</p>
            <div role="group" aria-label="Filter deals">
              <button type="button" aria-pressed={!today} onClick={() => setToday(false)}>All {deals.length}</button>
              <button type="button" aria-pressed={today} onClick={() => setToday(true)}>Due today {deals.filter((d) => d.today).length}</button>
            </div>
          </div>
          <table>
            <thead><tr><th scope="col">Property</th><th scope="col">Stage</th><th scope="col">Next task</th><th scope="col">Who</th><th scope="col">Due</th></tr></thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id}>
                  <th scope="row">{d.address}</th>
                  <td className="bd-stage"><span aria-hidden>{stages.map((s, i) => <i key={s} className={i <= d.stage ? "on" : ""} />)}</span>{stages[d.stage]}</td>
                  <td className="bd-task">{d.task}</td>
                  <td className="bd-who">{d.who}</td>
                  <td className="bd-due"><b className={d.today ? "is-today" : ""}>{d.due}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="fine mt-4">Shown with sample data.</p>
      </div>
    </section>
  );
}
