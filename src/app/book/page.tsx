import type { Metadata, Viewport } from "next";
import { Contact } from "@/components/Contact";
import { Lift } from "@/components/Lift";
import { Art } from "@/components/paper/Art";
import { Foot } from "@/components/paper/Foot";
import { Top } from "@/components/paper/Top";
import { geist } from "../paper";
import "../paper.css";

export const metadata: Metadata = { title: "Book the 5-Deal Test · ClarityOps", description: "A free 30-minute call on five of your real deals. You keep the results either way.", alternates: { canonical: "/book" } };
export const viewport: Viewport = { themeColor: "#eae1d5", colorScheme: "light" };

/* The shortest way from an ad to a call: the form, then the calendar. */
export default function Book() {
  return (
    <div className={`op ${geist.variable}`}>
      <Lift />
      <Top base="/" />
      <main className="book book-only"><Contact as="h1" /></main>
      <Art className="street" name="street" wide={[3600, 1800]} w={3600} h={830} sizes="(min-width: 900px) 100vw, 230vw" alt="" />
      <Foot links={false} />
    </div>
  );
}
