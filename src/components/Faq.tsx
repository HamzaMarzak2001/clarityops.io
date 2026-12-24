/* Answers come from the agreed page copy. The same list feeds the search data in layout.tsx. */
export const faqs: [string, string][] = [
  ["Do we have to change our CRM?", "No. Keep it for your leads. Our system starts where the CRM stops, once a seller is interested. We look at how your CRM connects on the first call."],
  ["What if the team does not use it?", "Each person gets one email a day with their own tasks. We train everyone live, leave short videos, and adjust the system with your team for 30 days."],
  ["What does it run on?", "Notion and Make, in your own accounts. You pay those subscriptions directly."],
  ["Who owns it?", "You do. It stays in your accounts if we stop working together."],
  ["What does it cost?", "A fixed price for the build, then a flat monthly fee with a three-month minimum. You hear both numbers on the first call."],
  ["Does AI decide anything?", "No. It reads the property report and fills in facts. Comps, offers and legal documents stay with your team."],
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
