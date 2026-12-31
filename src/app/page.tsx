import type { Viewport } from "next";
import { Geist } from "next/font/google";
import { House } from "@/components/house/House";
import { hero } from "@/content/home";
import "./opening.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", display: "swap" });
export const viewport: Viewport = { themeColor: "#eae1d5", colorScheme: "light" };

/* The opening screen only, for Hamza to judge. The rest of the page is on the branch clarityops-photo-home. */
export default function Home() {
  return (
    <div className={`op ${geist.variable}`}>
      <header>
        <a href="#top" aria-label="ClarityOps, back to top">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logos/favicon.svg" alt="" width={26} height={26} />ClarityOps
        </a>
        <a href="/book" className="pill">Book a call</a>
      </header>
      <main>
        <div className="say">
          <p className="who">{hero.who}</p>
          <h1><span>{hero.title[0]}</span> <b>{hero.title[1]}</b></h1>
          <p className="what">{hero.what}</p>
          <a href="/book" className="go">{hero.cta}</a>
          <small>Free 30-minute call.</small>
        </div>
        <House />
      </main>
    </div>
  );
}
