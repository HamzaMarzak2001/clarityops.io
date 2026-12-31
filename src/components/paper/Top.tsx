const links = [["What changes", "#what-changes"], ["How it works", "#how-it-works"], ["Questions", "#faq"]];

export function Top({ base = "" }: { base?: string }) {
  return (
    <header className="top">
      <a href={base || "#top"} aria-label={base ? "ClarityOps, home" : "ClarityOps, back to top"}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logos/favicon.svg" alt="" width={26} height={26} />ClarityOps
      </a>
      <nav aria-label="Primary">{links.map(([l, h]) => <a key={h} href={base + h}>{l}</a>)}</nav>
      {!base && <a href="#contact" className="pill">Book a call</a>}
    </header>
  );
}
