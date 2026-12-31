"use client";
import dynamic from "next/dynamic";
import { book } from "@/content/home";
import { type FormEvent, useEffect, useRef, useState } from "react";

/* The booking embed loads only after the form is sent. */
const Cal = dynamic(() => import("@calcom/embed-react"), { ssr: false });

const sizes = ["1 to 2", "3 to 5", "6 to 15", "More than 15"];
const open = ["0 to 2", "3 to 10", "More than 10"];

const empty = { name: "", email: "", company: "", size: "", deals: "", crm: "", hp: "" };

/* Which page or ad the person came from. Read once, from the address they landed on. */
const cameFrom = () => {
  const q = new URLSearchParams(location.search);
  const tags = ["utm_source", "utm_medium", "utm_campaign", "utm_content"].map((k) => q.get(k)).filter(Boolean).join(" / ");
  return [location.pathname, tags].filter(Boolean).join(" · ").slice(0, 300);
};

/* One short flow: about you, about your company, pick a time. Used on the home page and on /book, where ads can point. */
export function Contact({ as: H = "h2" }: { as?: "h1" | "h2" }) {
  const [step, setStep] = useState(1);
  const [v, setV] = useState(empty);
  const [errors, setErrors] = useState<Partial<Record<"name" | "email", string>>>({});
  const panel = useRef<HTMLDivElement>(null);
  const moved = useRef(false);

  const set = (k: keyof typeof empty) => (e: { target: { value: string } }) => setV((o) => ({ ...o, [k]: e.target.value }));

  useEffect(() => {
    if (!moved.current) return;
    panel.current?.querySelector<HTMLElement>("input, textarea, [data-focus]")?.focus({ preventScroll: true });
    /* On a phone the next step can start above the screen. Bring its top back into view. */
    const form = panel.current?.closest("form"), top = form?.getBoundingClientRect().top ?? 100;
    if (top < 90) scrollBy({ top: top - 100, behavior: "instant" });
  }, [step]);

  const next = (e: FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      const err: typeof errors = {};
      if (!v.name.trim()) err.name = "Add your name to continue.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) err.email = "Add a work email, like you@company.com.";
      setErrors(err);
      if (Object.keys(err).length) {
        panel.current?.querySelector<HTMLElement>(`[name="${Object.keys(err)[0]}"]`)?.focus();
        return;
      }
    }
    moved.current = true;
    if (step === 2) {
      /* A failed save must never stop someone booking. */
      fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...v, from: cameFrom() }), keepalive: true }).catch(() => {});
    }
    setStep((s) => Math.min(s + 1, 3));
  };

  /* The answers also travel with the booking, so they arrive even if saving the lead fails. */
  const notes = [["Company", v.company], ["Team size", v.size], ["Open deals", v.deals], ["CRM", v.crm], ["Came from", typeof location === "undefined" ? "" : cameFrom()]].filter(([, a]) => a).map(([k, a]) => `${k}: ${a}`).join("\n");
  const tooSmall = v.size === sizes[0] && v.deals === open[0];

  return (
    <section id="contact" aria-labelledby="contact-h" className="sec">
      <div className="wrap grid12 gap-y-12">
        <div className="col-span-12 lg:col-span-6">
          <H id="contact-h" className="d">{book.title}</H>
          <p className="body mt-6 text-muted">{book.text}</p>
          <ol className="call">{book.points.map(([b, t]) => <li key={b}><b>{b}</b> {t}</li>)}</ol>
        </div>
        <form noValidate className="col-span-12 lg:col-span-5 lg:col-start-8" onSubmit={next}>
          <div role="img" aria-label={`Step ${step} of 3`} className="steps">
            {[1, 2, 3].map((n) => <i key={n} className={n <= step ? "on" : ""} />)}
          </div>

          <div ref={panel} key={step} className="step-panel" aria-live="polite">
            {step === 1 && (
              <div>
                <label className="fld"><span>Your name</span>
                  <input className="input" name="name" autoComplete="name" required value={v.name} onChange={set("name")} aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} />
                  {errors.name && <em id="err-name" className="fld-err">{errors.name}</em>}
                </label>
                <label className="fld"><span>Work email</span>
                  <input className="input" name="email" type="email" autoComplete="email" required value={v.email} onChange={set("email")} aria-invalid={!!errors.email} aria-describedby={errors.email ? "err-email" : undefined} />
                  {errors.email && <em id="err-email" className="fld-err">{errors.email}</em>}
                </label>
                <label className="fld"><span>Company</span><input className="input" name="company" autoComplete="organization" value={v.company} onChange={set("company")} /></label>
                <label className="sr-only" aria-hidden>Leave this empty<input tabIndex={-1} autoComplete="off" name="hp" value={v.hp} onChange={set("hp")} /></label>
              </div>
            )}
            {step === 2 && (
              <div>
                <fieldset className="mb-6">
                  <legend className="mb-2 ">Team size</legend>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map((s) => <label key={s}><input type="radio" name="size" value={s} checked={v.size === s} onChange={set("size")} className="sr-only" /><span className="chip">{s}</span></label>)}
                  </div>
                </fieldset>
                <fieldset className="mb-6">
                  <legend className="mb-2 ">Deals open right now</legend>
                  <div className="flex flex-wrap gap-2">
                    {open.map((s) => <label key={s}><input type="radio" name="deals" value={s} checked={v.deals === s} onChange={set("deals")} className="sr-only" /><span className="chip">{s}</span></label>)}
                  </div>
                </fieldset>
                <label className="fld"><span>Which CRM do you use?</span><input className="input" name="crm" autoComplete="off" value={v.crm} onChange={set("crm")} /></label>
              </div>
            )}
            {step === 3 && tooSmall && (
              <div>
                <p data-focus tabIndex={-1} className="h3">Thank you. This system is built for bigger teams, so a call may not be the best use of your time.</p>
                <p className="body mt-4 text-muted">Hamza will read your answers and reply by email.</p>
              </div>
            )}
            {step === 3 && !tooSmall && (
              <div>
                <p data-focus tabIndex={-1} className="h3">Thank you. Pick a time that works for you.</p>
                <div className="cal-box" data-lenis-prevent>
                  <Cal calLink="clarityops.io/discovery" config={{ name: v.name, email: v.email, notes, theme: "light" }} style={{ width: "100%", height: "100%", overflow: "auto" }} />
                </div>
                <p className="fine mt-4">Calendar not showing? <a className="underline" href="https://cal.com/clarityops.io/discovery" target="_blank" rel="noopener noreferrer">Open it in a new tab</a>.</p>
              </div>
            )}
          </div>

          {step < 3 && (
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
              <button type="submit" className="btn btn-p"><span>{step === 1 ? "Next" : "Pick a time"}</span></button>
              {step > 1 && <button type="button" onClick={() => { moved.current = true; setStep(step - 1); }} className="min-h-11 cursor-pointer text-sm text-muted hover:text-text">Back</button>}
            </div>
          )}
          
        </form>
      </div>
    </section>
  );
}
