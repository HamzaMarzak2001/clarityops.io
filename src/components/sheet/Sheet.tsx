"use client";
import { type CSSProperties, type FormEvent, useEffect, useRef, useState } from "react";
import { stages, tasks, workday } from "@/content/sheet";
import { Logo } from "../Logo";
import { show, useDeal } from "./deal";

/* Text that prints itself into a cell. The words are always in the page; only a CSS mask moves. */
function Ink({ children, at = 0 }: { children: string; at?: number }) {
  return <span className="ink" style={{ "--n": Math.max(1, children.length), "--at": `${at}ms` } as CSSProperties}>{children}</span>;
}

export function Top() {
  return (
    <header className="sh-top">
      <a href="#top" aria-label="ClarityOps" className="sh-logo"><Logo /></a>
      <p>Deal systems for US real estate investment teams of 3 to 15 people</p>
      <a href="#contact" className="sh-call">Book a call</a>
    </header>
  );
}

/* The page opens on a deal that is already running. The visitor types an address and runs their own on the same sheet. */
export function Sheet() {
  const { deal, done, now, stage, closed, open, reset, tick } = useDeal();
  const [text, setText] = useState("");
  const [ask, setAsk] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (matchMedia("(hover: hover) and (min-width: 1024px)").matches && !location.hash) field.current?.focus({ preventScroll: true });
  }, []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const a = text.trim().replace(/\s+/g, " ");
    if (!a) { setAsk(true); field.current?.focus(); return; }
    setText(a);
    open(a);
    if (matchMedia("(max-width: 1023px)").matches) {
      field.current?.blur();
      requestAnimationFrame(() => form.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }));
    }
  };
  const back = () => { reset(); setText(""); setAsk(false); };

  const due = tasks.map((t) => (deal.opened ? show(workday(deal.opened, t.in)) : ""));
  /* The sheet prints line by line only when a new deal is opened. After that, changes print at once. */
  const fresh = deal.own && !done.some(Boolean);
  const files = tasks.filter((_, i) => done[i]);
  const size = text.length > 34 ? "s" : text.length > 22 ? "m" : "l";

  return (
    <section aria-labelledby="hero-h">
      <div className="sh-say">
        <h1 id="hero-h">One place to run every deal, from new lead to closing.</h1>
        <p>ClarityOps builds your team a system like this one around the CRM you already have. Live in 30 days.</p>
      </div>

      <form ref={form} noValidate onSubmit={submit} className="sh-addr">
        <label htmlFor="addr">{deal.own ? "Property address" : <>Showing {deal.address}, a sample deal. Try one of yours.</>}</label>
        <input ref={field} id="addr" name="addr" type="text" maxLength={60} autoComplete="off" autoCapitalize="words" spellCheck={false} data-size={size} data-lenis-prevent
          placeholder={ask ? "Type an address first" : "Type a property address"} value={text} aria-invalid={ask || undefined}
          onChange={(e) => { setText(e.target.value); setAsk(false); }} />
        <div className="sh-go" data-own={deal.own ? "" : undefined}>
          <button type="submit">Set up the deal</button>
          {deal.own && <button type="button" className="sh-alt" onClick={back}>Back to the sample</button>}
        </div>
      </form>

      <ol className="sh-stages" aria-label="Stage">
        {stages.map((s, i) => <li key={s} data-past={i < stage ? "" : undefined} aria-current={i === stage ? "step" : undefined}>{s}</li>)}
      </ol>

      <div className="sh-body" key={deal.run}>
        <table className="sh-tt">
          <thead><tr><th scope="col"><span className="sr-only">Done</span></th><th scope="col">Task</th><th scope="col">Who</th><th scope="col">Due</th></tr></thead>
          <tbody>
            {tasks.map((t, i) => {
              const at = fresh ? 350 + i * 170 : 0, today = i === now;
              return (
                <tr key={t.t} data-done={done[i] ? "" : undefined}>
                  <td><input type="checkbox" checked={done[i]} aria-label={`${t.t}, done`} onChange={(e) => tick(i, e.target.checked)} style={{ "--at": `${at}ms` } as CSSProperties} /></td>
                  <th scope="row"><Ink at={at}>{t.t}</Ink></th>
                  <td><Ink at={fresh ? at + 90 : 0}>{t.who}</Ink></td>
                  <td>{(today || due[i]) && <b className={today ? "is-today" : undefined}><Ink key={today ? "t" : "d"} at={fresh ? at + 160 : 0}>{today ? "Today" : due[i]}</Ink></b>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="sh-side">
          <div className="sh-cell">
            <h2>Deal folder</h2>
            <div className="sh-files">
              <p><Ink at={fresh ? 150 : 0}>{deal.address}</Ink></p>
              <ul>{files.length ? files.map((t) => <li key={t.t}><Ink>{t.file!}</Ink></li>) : <li className="is-none"><Ink at={fresh ? 1500 : 0}>Empty. Files land here as tasks are done.</Ink></li>}</ul>
            </div>
          </div>
          <div className="sh-cell">
            <h2>Email at 8:00 AM{!closed && due[now] ? `, ${due[now]}` : ""}</h2>
            <div className="sh-mail" key={now}>
              {closed
                ? <><p>Good morning, everyone.</p><p>{deal.address} is closed. Nothing is due.</p></>
                : <><p>Good morning, {tasks[now].who}.</p><p>1 task due today: {tasks[now].t.charAt(0).toLowerCase() + tasks[now].t.slice(1)}, {deal.address}.</p></>}
            </div>
          </div>
        </div>
      </div>

      <p className="sh-foot">
        <span>{closed ? "The deal is closed, and every task had an owner and a date." : "Tick a task and the deal moves on."}</span>
        <span>Names, tasks and dates are samples. The address you type stays in your browser.</span>
      </p>
      <p className="sr-only" aria-live="polite">{closed ? `${deal.address} is closed.` : `${deal.address}. Stage: ${stages[stage]}. Due today: ${tasks[now].t}, ${tasks[now].who}.`}</p>
    </section>
  );
}
