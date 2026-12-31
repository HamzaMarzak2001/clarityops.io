const social = [["Instagram", "https://www.instagram.com/hamza.clarityops/"], ["YouTube", "https://www.youtube.com/@hamza.clarityops"], ["LinkedIn", "https://www.linkedin.com/in/hamza-marzak-347921231/"], ["Tools", "/tools"]];
export function End({ links = true }: { links?: boolean }) {
  return (
    <footer className="end inner">
      <p>© 2026 ClarityOps SARL</p>
      {links && <ul>{social.map(([l, h]) => <li key={h}><a href={h}>{l}</a></li>)}</ul>}
    </footer>
  );
}
