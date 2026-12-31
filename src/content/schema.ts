/* Structured data for search engines and AI assistants. Every string is copy already on the site; nothing here is new wording. */
const site = "https://clarityops.io";
const id = (name: string) => `${site}/#${name}`;

/* The four accounts Hamza approved for the footer, in the same order. */
const sameAs = ["https://www.instagram.com/hamza.clarityops/", "https://www.youtube.com/@hamza.clarityops", "https://x.com/hamza_arq", "https://www.linkedin.com/in/hamza-marzak-347921231/"];

/* What it does, worded as on the page. */
const services: [string, string][] = [
  ["Rescue Week", "By day 7, every open deal has a next step, a person and a date."],
  ["The not now list", "By day 14, up to 100 past sellers have a callback date, a person and a first message ready."],
  ["The 30-Day Deal System", "By day 30, the full system runs next to the CRM the team already uses, and the team is trained."],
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
        slogan: "No seller forgotten. No deal stuck.",
        founder: { "@id": id("hamza-marzak") },
        knowsAbout: ["Real estate investment operations", "Deal management", "Business process automation", "Notion", "Make"],
        sameAs,
      },
      {
        "@type": "ProfessionalService",
        "@id": id("studio"),
        name: "ClarityOps",
        url: site,
        image: `${site}/opengraph-image.png`,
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
