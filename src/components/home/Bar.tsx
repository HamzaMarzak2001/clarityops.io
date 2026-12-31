import { hero } from "@/content/home";

const links = [["What changes", "#what-changes"], ["How it works", "#how-it-works"], ["Questions", "#faq"]];
export function Bar({ base = "" }: { base?: string }) {
  return (
    <header className="bar">
      <a href={base || "#top"} className="bar-mark" aria-label="ClarityOps, back to top">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logos/favicon.svg" alt="" width={34} height={34} /><span>ClarityOps</span>
      </a>
      <nav aria-label="Primary">{links.map(([l, h]) => <a key={h} href={base + h}>{l}</a>)}</nav>
      {!base && <a href="#contact" className="bar-go">{hero.cta}</a>}
    </header>
  );
}
