/* Structured data for search engines and AI assistants. Every string is copy already on the site; nothing here is new wording. */
const site = "https://clarityops.io";
const id = (name: string) => `${site}/#${name}`;

/* The four accounts Hamza approved for the footer, in the same order. */
const sameAs = ["https://www.instagram.com/hamza.clarityops/", "https://www.youtube.com/@hamza.clarityops", "https://x.com/hamza_arq", "https://www.linkedin.com/in/hamza-marzak-347921231/"];

/* What it does, worded as on the page. */
const services: [string, string][] = [
  ["Every deal on one board", "Each property by stage, with its contacts, notes and documents in one place."],
  ["Checklists for every stage", "Due diligence and escrow tasks appear on their own, each with an owner and a due date."],
  ["New deals set themselves up", "A new lead opens the deal, its Google Drive folder and its first tasks."],
  ["Property facts filled in", "Send in the property report and AI fills in the basic facts. Your team still decides the value and the offer."],
  ["One email each morning", "Everyone gets their own open tasks, so the day starts with a list."],
  ["Calls on the right deal", "Calls from your dialer are logged on the deal they belong to."],
];

/* The description comes from layout.tsx so the page meta and the schema always say the same thing. FAQPage is added only when the visible FAQ is passed in. */
export function buildSchema({ description, faqs = [] }: { description: string; faqs?: readonly (readonly [string, string])[] }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": id("organization"),
        name: "ClarityOps",
        legalName: "ClarityOps SARL",
        url: site,
        logo: { "@type": "ImageObject", url: `${site}/logos/clarityops-mark-512.png`, width: 512, height: 512 },
        description,
        slogan: "One place to run every deal.",
        founder: { "@id": id("hamza-marzak") },
        knowsAbout: ["Real estate investment operations", "Deal management", "Business process automation", "Notion", "Make"],
        sameAs,
      },
      {
        "@type": "ProfessionalService",
        "@id": id("studio"),
        name: "ClarityOps",
        url: site,
        image: `${site}/opengraph-image`,
        description,
        parentOrganization: { "@id": id("organization") },
        founder: { "@id": id("hamza-marzak") },
        areaServed: ["United States"],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Deal systems for real estate investment teams",
          itemListElement: services.map(([name, text]) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name, description: text, provider: { "@id": id("organization") } },
          })),
        },
      },
      {
        "@type": "Person",
        "@id": id("hamza-marzak"),
        name: "Hamza Marzak",
        jobTitle: "Founder",
        url: `${site}/#studio`,
        image: `${site}/studio/hamza-marzak.jpg`,
        worksFor: { "@id": id("organization") },
        sameAs,
      },
      {
        "@type": "WebSite",
        "@id": id("website"),
        name: "ClarityOps",
        url: site,
        inLanguage: "en",
        publisher: { "@id": id("organization") },
      },
      ...(faqs.length ? [{
        "@type": "FAQPage",
        "@id": id("faq"),
        url: site,
        isPartOf: { "@id": id("website") },
        about: { "@id": id("organization") },
        mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
      }] : []),
    ],
  };
}

/* JSON.stringify does not escape "<", so a stray tag in copy can't close the script early. */
export const toJsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
