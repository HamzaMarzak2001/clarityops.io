/* Answers come from the agreed offer. The same list feeds the search data in layout.tsx. */
export const faqs: [string, string][] = [
  ["Do I have to change my CRM?", "No. Keep it. Our system sits next to it and starts where the CRM stops, once a seller is interested."],
  ["Will a robot talk to my sellers?", "No. A person on your team reads and sends every message. Nothing goes out without your OK."],
  ["Can’t I do this with ChatGPT?", "It helps when someone asks it. This checks every deal every working day, even when nobody asks, and we fix it when something breaks."],
  ["What do we have to do?", "One 90-minute call to go through your open deals, and one person on your team who can answer our questions within a day. We do the setup and train your team live."],
  ["What does it cost?", "One fixed price for the setup, paid in four parts: one to start, then one on day 7, day 14 and day 30, after you have seen each result. Then a flat monthly fee, and you can cancel any month. You also pay for your own software accounts, such as Notion and Make. You hear every number before you start."],
  ["Will I get more deals?", "We don’t promise that. We promise that the ones you already paid for don’t get forgotten."],
  ["Where are you based?", "Casablanca, Morocco. We hold calls in US hours."],
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-h" className="faq">
      <div className="wrap grid12 gap-y-10">
        <div className="col-span-12 lg:col-span-4">
          <h2 id="faq-h" className="h3">Questions owners ask</h2>
        </div>
        <div className="col-span-12 lg:col-span-7 lg:col-start-6">
          {faqs.map(([q, a]) => (
            <details key={q} className="faq-item">
              <summary><span>{q}</span><i aria-hidden /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
