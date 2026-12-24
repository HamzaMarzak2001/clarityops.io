import { Rise } from "./Rise";

const lines = ["The title check is in someone's inbox.", "The same document gets ordered twice.", "Nobody is sure who called the seller last."];

export function Problem() {
  return (
    <section aria-labelledby="problem-h" className="sec pb-sec">
      <div className="wrap grid12 gap-y-12">
        <h2 id="problem-h" className="d col-span-12 lg:col-span-9">Your CRM holds the leads. Who is running the deals?</h2>
        <p className="body-l col-span-12 text-muted lg:col-span-5 lg:col-start-8">Once a seller is interested, the work leaves the CRM. It moves into inboxes, folders and people&apos;s heads.</p>
        <ul className="col-span-12">
          {lines.map((l) => <Rise key={l} className="pb-line">{l}</Rise>)}
        </ul>
        <p className="h3 col-span-12 lg:col-span-7 lg:col-start-6">So the owner keeps asking, and the team keeps looking.</p>
      </div>
    </section>
  );
}
