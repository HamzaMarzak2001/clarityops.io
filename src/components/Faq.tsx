/* Answers come from the agreed page copy. The same list feeds the search data in layout.tsx. */
export const faqs: [string, string][] = [
  ["Do we have to change our CRM?", "No. Keep it for your leads. Our system starts where the CRM stops, once a seller is interested. If you have no CRM, or one you want to leave, we talk about it on the call."],
  ["How much of our time does it take?", "In week one we go through your open deals together. After that we build, and your team joins the live training. We need your access and your list of open deals to start."],
  ["What does it cost?", "One fixed price for the setup, half to start and half when it is live. Then a flat monthly fee, and you can cancel any month. You hear both numbers on the first call."],
  ["What if the team does not use it?", "Each person gets their own list every morning, so there is no board to remember to open. We train everyone live and adjust the system with your team during the 30 days."],
  ["Does AI send messages or make decisions?", "No. The system prepares the follow-up from the facts of the deal, and a person on your team reads it and presses send. Prices, offers and legal documents stay with your team."],
  ["Who owns it?", "You do. It runs in your own accounts, mostly Notion and Make, and you pay those subscriptions directly. If we stop working together, everything stays with you."],
  ["Where are you based?", "Casablanca, Morocco. We hold calls in US hours."],
];

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-h" className="faq">
      <div className="wrap grid12 gap-y-10">
        <div className="col-span-12 lg:col-span-4">
                    <h2 id="faq-h" className="h3 !text-[clamp(1.75rem,2.8vw,2.5rem)]">Questions</h2>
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
