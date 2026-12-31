import type { Metadata } from "next";
import { Contact } from "@/components/Contact";
import { Lift } from "@/components/Lift";
import { Bar } from "@/components/walk/Bar";
import { Parade } from "@/components/walk/Parade";
import "../walk.css";

export const metadata: Metadata = { title: "Book the 5-Deal Test · ClarityOps", description: "A free 30-minute call on five of your real deals. You keep the results either way.", alternates: { canonical: "/book" } };

/* The shortest way from an ad to a call: the form, then the calendar. */
export default function Book() {
  return (
    <div className="wk">
      <Lift />
      <Bar base="/" />
      <main className="book book-only"><Contact as="h1" /></main>
      <footer className="end"><Parade /><div className="end-row"><p>© 2026 ClarityOps SARL</p></div></footer>
    </div>
  );
}
