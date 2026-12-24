export function OurPromise() {
  return (
    <section aria-labelledby="promise-h" className="pm">
      <div className="wrap grid12 gap-y-10">
        <h2 id="promise-h" className="pm-h col-span-12 lg:col-span-9">Live in 30 days, or we keep building at no extra cost.</h2>
        <p className="body-l col-span-12 lg:col-span-5 lg:col-start-8">The 30 days start when we have your access and your checklists. If we are late, your monthly fee starts only once the system is live.</p>
      </div>
    </section>
  );
}

const fit = ["You buy houses off-market in the US.", "You are 3 to 15 people.", "You already pay for leads and have several deals open."];
const not = ["You work alone.", "You are still looking for your first deals.", "You want someone to find leads, text or cold call for you."];

export function Fit() {
  return (
    <section aria-labelledby="fit-h" className="sec">
      <div className="wrap grid12 gap-y-12">
        <h2 id="fit-h" className="d col-span-12">Is this for your team?</h2>
        <div className="col-span-12 md:col-span-7"><h3 className="ft-k">A good fit</h3><ul className="ft-yes">{fit.map((t) => <li key={t}>{t}</li>)}</ul></div>
        <div className="col-span-12 md:col-span-4 md:col-start-9"><h3 className="ft-k">Not a fit yet</h3><ul className="ft-no">{not.map((t) => <li key={t}>{t}</li>)}</ul></div>
      </div>
    </section>
  );
}
