import Image from "next/image";
import { faqs } from "../Faq";

/* The printed parts of the sheet. All words come from the agreed page copy. */
export function Problem() {
  return (
    <section aria-labelledby="problem-h" className="sh-sec">
      <div className="sh-head">
        <h2 id="problem-h">Your CRM holds the leads. Who is running the deals?</h2>
        <p>Once a seller is interested, the work leaves the CRM. It moves into inboxes, folders and people&apos;s heads. So the owner keeps asking, and the team keeps looking.</p>
      </div>
      <ul className="sh-lost">
        {["The title check is in someone\u2019s inbox.", "The same document gets ordered twice.", "Nobody is sure who called the seller last."].map((l) => <li key={l}>{l}</li>)}
      </ul>
    </section>
  );
}

const jobs = [
  ["Every deal on one board", "Each property by stage, with its contacts, notes and documents in one place."],
  ["Checklists for every stage", "Due diligence and escrow tasks appear on their own, each with an owner and a due date."],
  ["New deals set themselves up", "A new lead opens the deal, its Google Drive folder and its first tasks."],
  ["Property facts filled in", "Send in the property report and AI fills in the basic facts. Your team still decides the value and the offer."],
  ["One email each morning", "Everyone gets their own open tasks, so the day starts with a list."],
  ["Calls on the right deal", "Calls from your dialer are logged on the deal they belong to."],
];

export function Does() {
  return (
    <section id="what-it-does" aria-labelledby="does-h" className="sh-sec">
      <div className="sh-head">
        <h2 id="does-h">The system does the setup. Your team does the deals.</h2>
        <p>Training your team and moving up to 600 records are included.</p>
      </div>
      <ul className="sh-jobs">{jobs.map(([t, b]) => <li key={t}><h3>{t}</h3><p>{b}</p></li>)}</ul>
    </section>
  );
}

const weeks = [
  { t: "Map", b: "One 90-minute call to write down your stages and checklists. You approve the map before we build.", from: 1, to: 7 },
  { t: "Board", b: "Your deals and checklists are live, and the team starts using them.", from: 8, to: 14 },
  { t: "Connect", b: "Your lead source, folders, property reports and dialer are joined up.", from: 15, to: 21 },
  { t: "Move in", b: "Your data comes across, the team is trained, and the system goes live.", from: 22, to: 30 },
];

export function How() {
  return (
    <section id="how-it-works" aria-labelledby="how-h" className="sh-sec">
      <div className="sh-head">
        <h2 id="how-h">Live in 30 days, in four steps.</h2>
        <p>You get a short written update every Friday.</p>
      </div>
      <ol className="sh-weeks">
        {weeks.map((w, i) => (
          <li key={w.t}>
            <p className="sh-days" aria-hidden>{Array.from({ length: w.to - w.from + 1 }, (_, k) => <span key={k}>{w.from + k}</span>)}</p>
            <h3>Week {i + 1}: {w.t}</h3>
            <p>{w.b}</p>
          </li>
        ))}
      </ol>
      <div className="sh-two">
        <div className="sh-pad is-black">
          <h3>Live in 30 days, or we keep building at no extra cost.</h3>
          <p>The 30 days start when we have your access and your checklists. If we are late, your monthly fee starts only once the system is live.</p>
        </div>
        <div className="sh-pad">
          <h3>We stay and look after it.</h3>
          <p>Tools change and connections break. Each month we watch the automations, fix what breaks, make up to three hours of changes, and review the system with you on a call.</p>
        </div>
      </div>
    </section>
  );
}

export function Builder() {
  return (
    <section id="studio" aria-labelledby="studio-h" className="sh-sec sh-who">
      <div className="sh-photo"><Image src="/studio/hamza-marzak.jpg" alt="Hamza Marzak in profile, in front of a lime halo." fill sizes="(min-width: 1024px) 42vw, 100vw" /></div>
      <div className="sh-pad">
        <h2 id="studio-h">Led by the founder, from first call to training.</h2>
        <p>I&apos;m Hamza Marzak, founder of ClarityOps. I built the first version of this system for an investment team in Los Angeles. They already paid for a CRM, but the work got lost after the lead came in.</p>
        <p>Today each person starts the morning with an email of their own open tasks. I lead every build myself.</p>
        <a href="/work/bourbon-holdings">See the case study</a>
      </div>
    </section>
  );
}

export function Questions() {
  return (
    <section id="faq" aria-labelledby="faq-h" className="sh-sec">
      <div className="sh-head"><h2 id="faq-h">Questions</h2></div>
      <dl className="sh-faq">{faqs.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
    </section>
  );
}

const links = [["Instagram", "https://www.instagram.com/hamza.clarityops/"], ["YouTube", "https://www.youtube.com/@hamza.clarityops"], ["X", "https://x.com/hamza_arq"], ["LinkedIn", "https://www.linkedin.com/in/hamza-marzak-347921231/"]];

export function Bottom() {
  return (
    <footer className="sh-end">
      <p>© 2026 ClarityOps SARL</p>
      <nav aria-label="Social">{links.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noopener noreferrer">{l}</a>)}</nav>
    </footer>
  );
}
